# Design integrity at Milestone 3: deviations, patterns and RF-2

Owner: Muhammad Abubakar. Checked on `dev` at `b77452f` (3 Dec 2026). For the SE423 report.
Updated to the final build on 6 Dec 2026 by Muhammad Hamid Quyyum; reviewed by Muhammad Abubakar in the PR.

**Final build:** FINAL (`9515162`, `dev` after PR #47, to be tagged `m3-submission`). The pattern tables (§2) and the layering checks were rechecked on FINAL on 6 Dec 2026. §3 (RF-2 evidence) is unchanged.

## 1. Deviations from the M1 design

D-01 to D-11 are from SE423 M2, Table IV ("M1 Design versus M2 Implementation"); the "M3 status" column is new. Module boundaries, the three patterns and the four thread-safety rules are as planned in M1.

| ID | M1 plan | Implementation | Justification | Owner | M3 status |
|---|---|---|---|---|---|
| D-01 | Private `TrendService._classify` | Module function `classify()` in `domain/trends.py:23` | Needed in three places (TrendService and both detectors); as a domain function it is defined once with named constants (`LOW_BELOW_MG_DL` 70, `HIGH_ABOVE_MG_DL` 180), and the detectors do not depend on the service | Abubakar | Kept. `MealService.meal_impact` also uses it, so seeded fault F2 was caught by a meal test too (`fault-seeding.md`) |
| D-02 | Queue carries report IDs; `process(report_id)` | Queue carries a frozen `ReportJob(report_id, pdf_bytes)`; `process(job)` | Each worker gets its own immutable copy of the bytes, so worker threads share no mutable state (thread-safety rule 1); the bytes are not stored in the database | Hamid | Kept |
| D-03 | Settings read by the factory | `@dataclass(frozen=True) Settings.from_env` (`core/config.py`) | Configuration cannot change while workers run (`test_settings_are_immutable`) | Hamid | Kept |
| D-04 | `FoodRepository.search(prefix)` | `search(text, limit)`: name contains the text, wildcards escaped | "rice" should also find "Boiled rice"; the limit bounds the result size | Uzair | Kept |
| D-05 | `LabReportRepository`: `add`, `update_status`, `find_by_patient` | Added `get`, `find_by_hash`, `save_results`, `fail_unfinished`, `delete`, `replace_failed` | Duplicate check (NFR-04), results, restart recovery (CA-06) and atomic re-upload (CA-11) | Hamid | Kept |
| D-06 | `ReportService`: `upload`, `process`, `list_reports` | Added `get_report`, `recover_interrupted`, `next_job`, `job_done`, `wait_until_idle`, `mark_failed` | The queue stays private; workers and tests use these methods | Hamid | Kept |
| D-07 | Factory with `create()` | Added `create_fallback()` | Returns the template generator used when the primary one fails (NFR-03) | Hamid | Kept |
| D-08 | API depends only on services | `api/glucose.py:9`, `meals.py:9`, `reports.py:13` import `DEFAULT_PATIENT_ID` from `infrastructure.db.init_db` | Known exception while there is one patient | Hamid | **Resolved** by RF-4 (`a7bc87b`, PR #38, merge `16bbc3a`): the constant moved to `core/patient.py:8`, all four routers use `current_patient_id` (`api/dependencies.py:26`), and on FINAL `grep -n "app.infrastructure" app/api/*.py` finds nothing |
| D-09 | (not in M1) | `LabValueParser` (`services/lab_value_parser.py`) | Keeps regex parsing out of `ReportService` (SRP); 30 focused tests | Hamid | Kept |
| D-10 | 5 exception subclasses | Added `DuplicateReportError` (subclass of `InvalidFileError`) and `InvalidMealError` (subclass of `InvalidReadingError`) | 409 for duplicates and 422 for meals without changing the central error table | Hamid, Uzair | Kept; CA-10 added `QueueFullError` (`core/exceptions.py:66`, code `queue_full`) with one table entry (`api/error_handlers.py:32`, 503) (`350ca3c`, PR #37) |
| D-11 | Concrete classes injected with FastAPI `Depends` | Services built once in `create_app`, stored in `app.state`; routers get them through `Depends(get_*_service)` | `ReportService` owns the queue and lock, so there must be exactly one instance per application, created in the running event loop | Hamid | Kept |
| **D-12** | Patient ID from a logged-in user (M1: login at M3) | **No login UI.** The patient ID comes from one `current_patient_id` dependency, and `get_report(patient_id, report_id)` returns 404 for another patient's report | M3 decision: a single demo patient; login would add a large security surface without adding a graded module. Ownership is still checked, so the API is ready for several patients | Hamid | **Resolved**: RF-4 `a7bc87b`; CA-13 test `dcdb508` → fix `b00d9ed`; PR #38, merge `16bbc3a` |
| **D-13** | One router per module | `GET /trends` (M2) lived in `api/glucose.py` (M1) | — | Abubakar | **Done** by RF-2: moved to `api/trends.py` (commit `a08369a`, PR #25, merge `b77452f`); see §3 |

## 2. Pattern integrity

The three M1 patterns, where they are on FINAL (`9515162`) and how they were checked.

### Strategy: trend detectors (M2, FR-TA-03, FR-TA-04)

| Role | Code (file:line) |
|---|---|
| Strategy interface | `TrendDetector` (ABC), `backend/app/domain/trends.py:55`, `detect()` at `:59` |
| Concrete strategy 1 | `PostMealHighDetector`, `backend/app/services/trend_detectors.py:19`, `detect()` at `:25` |
| Concrete strategy 2 | `TimeOfDayLowDetector`, `backend/app/services/trend_detectors.py:37`, `detect()` at `:48` |
| Context | `TrendService`, `backend/app/services/trend_service.py:19`; stores the strategies at `:24` and runs every one in `_detect` at `:56–59` |
| Strategies chosen | composition root `backend/app/main.py:106–107` (`TrendService(glucose_service, [PostMealHighDetector(), TimeOfDayLowDetector()])`) |

Integrity: exactly two classes implement `TrendDetector`; `TrendService` depends only on the interface; adding a pattern means a new class and one change in `main.py` (Open/Closed). Each detector is tested on its own (`test_trend_detectors.py`, 14 tests with the Part A test) and through the service (`test_trend_service.py`).

### Factory Method: explanation generators (M4, FR-RA-04, NFR-03)

| Role | Code (file:line) |
|---|---|
| Product interface | `ExplanationGenerator` (ABC), `backend/app/domain/lab_reports.py:114`, `explain()` at `:123` |
| Creator | `ExplanationGeneratorFactory`, `backend/app/infrastructure/explanation_factory.py:17` |
| Factory methods | `create()` at `:23` (Groq adapter when an API key is set, else the template); `create_fallback()` at `:32` (always the template; D-07) |
| Concrete products | `GroqExplanationAdapter` (`infrastructure/groq_adapter.py:71`), `TemplateExplanationGenerator` (`infrastructure/template_explanation.py:11`) |
| Client | `ReportService` receives `generator` and `fallback` (`main.py:54`, `:58–59`) and calls the fallback when the primary fails (`services/report_service.py:167–176`, `_explain`) |

Integrity: `ReportService` never names a concrete generator; the choice depends only on `Settings.llm_enabled`. Fault-injection tests (VA-02) cover the fallback. On FINAL the fallback also covers a cut-off LLM answer, which the adapter turns into `ExplanationError` (DF-SYS-03, `test_cut_off_llm_answer_ends_done_with_the_template`), so the pattern did not have to change.

### Adapter: PDF text and LLM (M4)

| Target interface | Adapter (file:line) | Adaptee |
|---|---|---|
| `TextExtractor` (`domain/lab_reports.py:106`, `extract()` at `:110`) | `PyMuPDFTextExtractor` (`infrastructure/pymupdf_extractor.py:12`) | PyMuPDF: `pymupdf.open(stream=..., filetype="pdf")` at `:18` |
| `ExplanationGenerator` (`domain/lab_reports.py:114`) | `GroqExplanationAdapter` (`infrastructure/groq_adapter.py:71`, `from_settings` at `:81`, `explain` at `:93`) | Groq SDK: `groq.Groq(...)` at `:83` |

Integrity: the third-party libraries are imported only in these two infrastructure files (`groq_adapter.py:10`, `pymupdf_extractor.py:6`, rechecked on FINAL); services see only the domain interfaces. The DF-SYS-02 to 04 fixes (plain text, cut-off check, `reasoning_effort`) all stayed inside the Groq adapter.

### Layering checks rerun on FINAL (`9515162`, 6 Dec 2026; first run on `b77452f`)

| Check | Result |
|---|---|
| `services/` imports `app.infrastructure`, `app.api`, `fastapi` or `sqlalchemy` | none |
| `domain/` imports a framework or an outer layer | none |
| `HTTPException` raised in `services/` | none |
| `api/` imports `app.infrastructure` | **none** (at `b77452f`: 4 lines, all `DEFAULT_PATIENT_ID`, D-08; removed by RF-4) |
| Classes implementing the pattern interfaces | `PostMealHighDetector`, `TimeOfDayLowDetector`, `GroqExplanationAdapter`, `TemplateExplanationGenerator`, `PyMuPDFTextExtractor`, as designed |
| Concrete infrastructure classes instantiated outside `main.py` | only `TemplateExplanationGenerator()` inside the factory (`explanation_factory.py:29`, `:34`), which is the factory's job |

## 3. RF-2: move `GET /trends` into its own router

| Item | Value |
|---|---|
| Smell | Low cohesion: `api/glucose.py` held the endpoints of two modules (M1 readings and M2 trends) and depended on both `GlucoseService` and `TrendService` |
| Refactoring | Move Function / Extract Module (router split); closes D-13 |
| Branch, commit | `refactor/trends-router`, `a08369a` (from `dev` at `5228dc7`); PR #25, merge `b77452f` |
| Files | `backend/app/api/glucose.py` (−17 / +2), `backend/app/api/trends.py` (new, 25 lines), `backend/app/main.py` (+2, additive) |
| Tests changed | none |

| Metric | Before (`5228dc7`) | After (`a08369a`) |
|---|---|---|
| `api/glucose.py` lines (total / non-blank) | 64 / 48 | 49 / 37 |
| `api/trends.py` lines (total / non-blank) | – | 25 / 17 |
| Endpoints in `glucose.py` | 4 (3 × M1 + `GET /trends`) | 3 (all M1) |
| Services `glucose.py` depends on | 2 | 1 |
| `pylint app/api/glucose.py` | 10.00/10 | 10.00/10 |
| `pylint app/api/trends.py` | – | 10.00/10 |
| `pylint app` | 9.98/10 | 9.98/10 |
| `pylint` tests | 10.00/10 | 10.00/10 |
| `pytest` | 328 passed | 328 passed |
| Statement coverage | 100% | 100% (1294 statements) |
| `/api/trends` API tests | 4 passed | 4 passed |

Behaviour unchanged: the URL, the `days` query (default 7), the response model `TrendReportOut` and the service call are identical. The OpenAPI definition of `/api/trends` was dumped before and after and compared; the only difference is the documentation tag (`glucose` → `trends`), which gives the endpoint its own heading at `/docs`.

Before (`api/glucose.py` at `5228dc7`, trends parts):

```python
"""HTTP endpoints of modules M1 (glucose readings) and M2 (trends)."""
...
from app.api.glucose_schemas import ReadingIn, ReadingOut, TrendReportOut
from app.infrastructure.db.init_db import DEFAULT_PATIENT_ID
from app.services.glucose_service import GlucoseService
from app.services.trend_service import TrendService

router = APIRouter(tags=["glucose"])
...
def get_trend_service(request: Request) -> TrendService:
    """The TrendService created with the application."""
    return request.app.state.trend_service
...
@router.get("/trends")
def get_trends(
    service: Annotated[TrendService, Depends(get_trend_service)],
    days: Annotated[int, Query()] = 7,
) -> TrendReportOut:
    """Time in range, counts, findings and chart points for 7, 14 or 30 days (FR-TA)."""
    return TrendReportOut.from_domain(service.analyze(DEFAULT_PATIENT_ID, days))
```

After (`api/trends.py`, new):

```python
"""HTTP endpoint of module M2 (health trend analysis)."""

from typing import Annotated

from fastapi import APIRouter, Depends, Query, Request

from app.api.glucose_schemas import TrendReportOut
from app.infrastructure.db.init_db import DEFAULT_PATIENT_ID
from app.services.trend_service import TrendService

router = APIRouter(tags=["trends"])


def get_trend_service(request: Request) -> TrendService:
    """The TrendService created with the application."""
    return request.app.state.trend_service


@router.get("/trends")
def get_trends(
    service: Annotated[TrendService, Depends(get_trend_service)],
    days: Annotated[int, Query()] = 7,
) -> TrendReportOut:
    """Time in range, counts, findings and chart points for 7, 14 or 30 days (FR-TA)."""
    return TrendReportOut.from_domain(service.analyze(DEFAULT_PATIENT_ID, days))
```

`main.py` (additive): `from app.api.trends import router as trends_router` and `app.include_router(trends_router, prefix=API_PREFIX)`.

Left for later: `TrendReportOut` stays in `api/glucose_schemas.py` because RF-1 (Uzair) changes that file; the `DEFAULT_PATIENT_ID` import in `trends.py` goes with RF-4 (D-08).
