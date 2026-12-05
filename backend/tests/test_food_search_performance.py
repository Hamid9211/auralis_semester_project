"""Timing test of the food search (VA-04, NFR-02: suggestions in under 300 ms).

Runs on a file-backed SQLite database seeded by init_database at app start-up,
the same path the running app uses, through the FastAPI TestClient. Run with
`pytest -s tests/test_food_search_performance.py` to see the timings.
"""

import statistics
import time

import pytest

from app.core.config import Settings

SEARCH_RUNS = 20
MEDIAN_LIMIT_MS = 300.0
MAX_LIMIT_MS = 1000.0


@pytest.fixture(name="settings")
def fixture_file_settings(tmp_path) -> Settings:
    database = (tmp_path / "auralis_perf.db").as_posix()
    return Settings(database_url=f"sqlite:///{database}", groq_api_key=None)


def test_food_search_answers_in_under_300_ms(client):
    timings_ms = []
    for _ in range(SEARCH_RUNS):
        start = time.perf_counter()
        response = client.get("/api/foods", params={"q": "rice"})
        timings_ms.append((time.perf_counter() - start) * 1000)
        assert response.status_code == 200
        assert response.json(), "the seeded table must contain rice"

    median_ms, max_ms = statistics.median(timings_ms), max(timings_ms)
    print(f"\nGET /api/foods?q=rice x{SEARCH_RUNS}: "
          f"median {median_ms:.2f} ms, min {min(timings_ms):.2f} ms, max {max_ms:.2f} ms")
    print("timings (ms): " + ", ".join(f"{t:.2f}" for t in timings_ms))
    assert median_ms < MEDIAN_LIMIT_MS
    assert max_ms < MAX_LIMIT_MS
