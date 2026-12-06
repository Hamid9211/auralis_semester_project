"""A cut-off LLM answer is rejected so the template is used (DF-SYS-03).

Reasoning models (e.g. gpt-oss) spend hidden reasoning tokens from the same
max_tokens budget as the answer. When the budget runs out the API returns
finish_reason "length" and partial text, which was stored as if complete.
"""

import asyncio
from types import SimpleNamespace

import pytest
from report_fakes import FakeExtractor, FakeGenerator, InMemoryLabReportRepository, fake_pdf

from app.core.exceptions import ExplanationError
from app.domain.lab_reports import HBA1C, ReportStatus
from app.infrastructure.groq_adapter import GroqExplanationAdapter
from app.services.lab_value_parser import LabValueParser
from app.services.report_service import ReportService, ReportWorker

VALUES = [LabValueParser.classify(HBA1C, 6.8)]
CUT_OFF = "LDL cholesterol is the bad cholesterol. A value of 130 mg/dL exceeds the"
WAIT_SECONDS = 5


class FakeCompletions:
    """Stands in for client.chat.completions; replies with a set finish_reason."""

    def __init__(self, content, finish_reason):
        self.content = content
        self.finish_reason = finish_reason
        self.calls: list[dict] = []

    def create(self, **kwargs):
        self.calls.append(kwargs)
        choice = SimpleNamespace(message=SimpleNamespace(content=self.content),
                                 finish_reason=self.finish_reason)
        return SimpleNamespace(choices=[choice])


def _adapter(completions: FakeCompletions) -> GroqExplanationAdapter:
    client = SimpleNamespace(chat=SimpleNamespace(completions=completions))
    return GroqExplanationAdapter(client, "test-model")


def test_cut_off_answer_is_an_explanation_error():
    adapter = _adapter(FakeCompletions(CUT_OFF, "length"))
    with pytest.raises(ExplanationError, match="cut off"):
        adapter.explain(VALUES, "")


def test_complete_answer_is_returned_as_plain_text():
    adapter = _adapter(FakeCompletions("**HbA1c 6.8 %** is high. Talk to your doctor.", "stop"))
    assert adapter.explain(VALUES, "") == "HbA1c 6.8 % is high. Talk to your doctor."


def test_request_allows_1024_tokens_for_reasoning_models():
    completions = FakeCompletions("ok", "stop")
    _adapter(completions).explain(VALUES, "")
    assert completions.calls[0]["max_tokens"] == 1024


async def test_cut_off_llm_answer_ends_done_with_the_template():
    service = ReportService(repository=InMemoryLabReportRepository(), extractor=FakeExtractor(),
                            generator=_adapter(FakeCompletions(CUT_OFF, "length")),
                            fallback=FakeGenerator("template"), max_upload_bytes=1024 * 1024)
    worker = asyncio.create_task(ReportWorker(service, "w0").run())
    try:
        report = await service.upload(1, "lab.pdf", fake_pdf())
        await asyncio.wait_for(service.wait_until_idle(), timeout=WAIT_SECONDS)
        stored = service.get_report(1, report.id)
    finally:
        worker.cancel()
        await asyncio.gather(worker, return_exceptions=True)
    assert stored.status is ReportStatus.DONE
    assert stored.explanation_source == "template"
    assert CUT_OFF not in (stored.explanation or "")
