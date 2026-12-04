"""CA-10 (INS-01 D-01, risk R13): the upload queue is bounded.

When the queue already holds MAX_QUEUED_REPORTS jobs, an upload is refused with
QueueFullError (HTTP 503, code "queue_full") and no report row is stored.
"""

import asyncio
import threading

import pytest
from fastapi.testclient import TestClient
from report_fakes import (
    SAMPLE_TEXT,
    FakeExtractor,
    FakeGenerator,
    InMemoryLabReportRepository,
    fake_pdf,
)

from app.api.error_handlers import status_for
from app.core.config import Settings
from app.core.exceptions import AuralisError, QueueFullError
from app.domain.lab_reports import ReportStatus
from app.main import create_app
from app.services.report_service import ReportService

PID = 1
RELEASE_SECONDS = 5


@pytest.fixture(name="repo")
def fixture_repo() -> InMemoryLabReportRepository:
    return InMemoryLabReportRepository()


@pytest.fixture(name="service")
def fixture_service(repo) -> ReportService:
    # No worker runs in these tests, so queued jobs stay in the queue (worker paused).
    return ReportService(repository=repo, extractor=FakeExtractor(), generator=FakeGenerator(),
                         fallback=FakeGenerator("template"), max_upload_bytes=1024 * 1024,
                         max_queued_reports=1)


# --- Service ----------------------------------------------------------------------------

async def test_upload_into_a_full_queue_raises_queue_full(service):
    await service.upload(PID, "a.pdf", fake_pdf("a"))
    with pytest.raises(QueueFullError):
        await service.upload(PID, "b.pdf", fake_pdf("b"))


async def test_refused_upload_stores_no_report(service, repo):
    first = await service.upload(PID, "a.pdf", fake_pdf("a"))
    with pytest.raises(QueueFullError):
        await service.upload(PID, "b.pdf", fake_pdf("b"))
    assert [r.id for r in repo.find_by_patient(PID)] == [first.id]


async def test_refused_reupload_keeps_the_failed_report(service, repo):
    failed = await service.upload(PID, "a.pdf", fake_pdf("a"))
    await asyncio.wait_for(service.next_job(), timeout=1)
    service.job_done()
    repo.update_status(failed.id, ReportStatus.FAILED, "broken")
    await service.upload(PID, "b.pdf", fake_pdf("b"))  # fills the queue

    with pytest.raises(QueueFullError):
        await service.upload(PID, "a-again.pdf", fake_pdf("a"))

    assert repo.get(failed.id).status is ReportStatus.FAILED


async def test_upload_works_again_once_a_job_is_taken(service):
    await service.upload(PID, "a.pdf", fake_pdf("a"))
    await asyncio.wait_for(service.next_job(), timeout=1)
    report = await service.upload(PID, "b.pdf", fake_pdf("b"))
    assert report.status is ReportStatus.PENDING


def test_queue_full_error_is_an_auralis_error_mapped_to_503():
    error = QueueFullError("busy")
    assert isinstance(error, AuralisError)
    assert error.code == "queue_full"
    assert status_for(error) == 503


# --- API ----------------------------------------------------------------------------------

class _BlockingExtractor(FakeExtractor):
    """Holds every worker inside extraction until the test releases it."""

    def __init__(self) -> None:
        super().__init__(SAMPLE_TEXT)
        self.release = threading.Event()

    def extract(self, pdf_bytes: bytes) -> str:
        self.release.wait(RELEASE_SECONDS)
        return super().extract(pdf_bytes)


def _upload(client: TestClient, tag: str):
    return client.post("/api/reports",
                       files={"file": (f"{tag}.pdf", fake_pdf(tag), "application/pdf")})


def test_full_queue_returns_503_and_stores_nothing():
    extractor = _BlockingExtractor()
    settings = Settings(database_url="sqlite://", groq_api_key=None, max_queued_reports=1)
    app = create_app(settings, text_extractor=extractor)
    with TestClient(app, raise_server_exceptions=False) as client:
        try:
            # Two workers can each hold one report and one more fits in the queue,
            # so the fourth upload at the latest finds the queue full.
            responses = [_upload(client, f"r{i}") for i in range(4)]
            codes = [r.status_code for r in responses]
            assert 503 in codes
            refused = responses[codes.index(503)]
            assert refused.json() == {"error": {
                "code": "queue_full",
                "message": "Too many reports are waiting to be processed. "
                           "Please try again in a minute."}}
            accepted = [r.json()["id"] for r in responses if r.status_code == 202]
            listed = [r["id"] for r in client.get("/api/reports").json()]
            assert sorted(listed) == sorted(accepted)
        finally:
            extractor.release.set()


def test_normal_upload_is_accepted_with_a_bounded_queue():
    settings = Settings(database_url="sqlite://", groq_api_key=None, max_queued_reports=1)
    with TestClient(create_app(settings), raise_server_exceptions=False) as client:
        response = _upload(client, "single")
    assert response.status_code == 202
    assert response.json()["status"] in ("pending", "processing", "done", "failed")
