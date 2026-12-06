# Final architecture (Milestone 3)

Owner: Ahmad Uzair Shah. Reviewer: Muhammad Abubakar (SQAP §4.1).
Updated to the final build on 6 Dec 2026 by Muhammad Hamid Quyyum; reviewed by Ahmad Uzair Shah in the PR.

It describes FINAL (`9515162`, `dev` after PR #47, 6 Dec 2026, to be tagged `m3-submission`). Line numbers refer to that commit and were rechecked on it. The first version (4 Dec) described `97f2a9f`; the items it marked "pending Hamid's PR" are now merged and described below.

## 1. Components

```mermaid
flowchart LR
  subgraph FE["frontend/src (React 19, TypeScript, Vite)"]
    direction TB
    GP["pages/GlucosePage.tsx"]
    TP["pages/TrendsPage.tsx"]
    MP["pages/MealsPage.tsx"]
    RP["pages/ReportsPage.tsx<br/>(A4: upload, list, polling, detail)"]
    HD["components/HealthDot.tsx"]
    AG["api/glucose.ts"]
    AT["api/trends.ts"]
    AM["api/meals.ts"]
    AR["api/reports.ts<br/>list, get, upload"]
    AH["api/health.ts"]
    CL["api/client.ts<br/>typed fetch, throws ApiError"]
    LIB["lib/*.ts<br/>pure logic: apiError, fieldErrors,<br/>glucose, trends, meals, health, reports"]
    GP --> AG
    TP --> AT
    MP --> AM
    RP --> AR
    HD --> AH
    AG & AT & AM & AR & AH --> CL
    GP & TP & MP & RP --> LIB
  end

  subgraph API["backend/app/api (FastAPI routers + Pydantic schemas)"]
    direction TB
    RH["health.py<br/>GET /api/health"]
    RG["glucose.py<br/>/api/glucose"]
    RT["trends.py<br/>GET /api/trends (RF-2)"]
    RM["meals.py<br/>/api/foods, /api/meals/*"]
    RR["reports.py<br/>/api/reports"]
    SC["*_schemas.py, schema_fields.py (RF-1)"]
    EH["error_handlers.py"]
    DEP["dependencies.py<br/>current_patient_id (RF-4)"]
  end

  subgraph CO["backend/app/core"]
    PAT["patient.py<br/>DEFAULT_PATIENT_ID"]
    CFG["config.py, exceptions.py, logging_config.py"]
  end

  subgraph SV["backend/app/services"]
    GS["GlucoseService"]
    TS["TrendService"]
    TD["PostMealHighDetector<br/>TimeOfDayLowDetector"]
    MS["MealService"]
    RS["ReportService + ReportWorker<br/>(bounded queue, CA-10)"]
    UV["UploadValidator (RF-3)"]
    LP["LabValueParser"]
  end

  subgraph DM["backend/app/domain (no framework imports)"]
    DI["dataclasses, enums,<br/>ABCs: ReadingRepository, TrendDetector,<br/>FoodRepository, MealRepository,<br/>LabReportRepository, TextExtractor,<br/>ExplanationGenerator"]
  end

  subgraph IN["backend/app/infrastructure"]
    DB["db/: Sql*Repository, models, session,<br/>init_db, nutrition_seed"]
    PX["PyMuPDFTextExtractor"]
    GQ["GroqExplanationAdapter"]
    TE["TemplateExplanationGenerator"]
    EF["ExplanationGeneratorFactory"]
  end

  MAIN["main.py<br/>composition root"]
  SQL[("SQLite")]
  GROQ(["Groq API"])

  CL -- "HTTP JSON, VITE_API_URL" --> API
  RG --> GS
  RT --> TS
  RM --> MS
  RR --> RS
  TS --> GS
  TS --> TD
  MS --> GS
  RS --> LP
  RS --> UV
  RG & RT & RM & RR --> DEP
  DEP --> PAT
  SV --> DM
  IN -. implements .-> DM
  DB --> SQL
  GQ --> GROQ
  MAIN --> API & SV & IN
```

Dependencies point inwards: `api → services → domain ← infrastructure`. `main.py` is the only module that chooses concrete classes.

## 2. Backend classes

```mermaid
classDiagram
  direction LR

  class ReadingRepository {
    <<interface>>
    +add()
    +get()
    +find_by_patient()
    +delete()
  }
  class FoodRepository {
    <<interface>>
    +search(text, limit)
    +get(food_id)
  }
  class MealRepository {
    <<interface>>
    +add()
    +find_by_patient()
  }
  class LabReportRepository {
    <<interface>>
    +add()
    +get()
    +find_by_hash()
    +find_by_patient()
    +update_status()
    +save_results()
    +fail_unfinished()
    +delete()
    +replace_failed()
  }
  class TrendDetector {
    <<interface>>
    +detect(readings) list~Finding~
  }
  class TextExtractor {
    <<interface>>
    +extract(pdf_bytes) str
  }
  class ExplanationGenerator {
    <<interface>>
    +explain(values, report_text) str
  }

  class GlucoseService {
    +log_reading()
    +list_readings()
    +delete_reading()
  }
  class TrendService {
    +analyze(patient_id, days) TrendReport
    +time_in_range(readings)$
  }
  class PostMealHighDetector {
    -min_count = 3
  }
  class TimeOfDayLowDetector {
    -min_count = 2
    -window_minutes = 180
  }
  class MealService {
    +search_foods(text)
    +log_meal()
    +list_meals()
    +daily_totals(patient_id, days, tz_offset_minutes)
    +meal_impact(patient_id, days)
  }
  class ReportService {
    -_queue: asyncio.Queue(maxsize)
    -_lock: asyncio.Lock
    +upload()
    +process(job)
    +list_reports()
    +get_report(patient_id, report_id)
    +recover_interrupted()
    +next_job()
    +job_done()
  }
  class UploadValidator {
    +validate(filename, data) str
  }
  class ReportWorker {
    +run()
  }
  class LabValueParser {
    +parse(text) list~LabValue~
  }

  class SqlReadingRepository
  class SqlFoodRepository
  class SqlMealRepository
  class SqlLabReportRepository
  class PyMuPDFTextExtractor
  class GroqExplanationAdapter {
    +from_settings(settings)$
    +explain(values, report_text) str
  }
  class TemplateExplanationGenerator
  class ExplanationGeneratorFactory {
    +create() ExplanationGenerator
    +create_fallback()$ ExplanationGenerator
  }

  class GlucoseRouter["api/glucose.py"]
  class TrendsRouter["api/trends.py"]
  class MealsRouter["api/meals.py"]
  class ReportsRouter["api/reports.py"]
  class Dependencies["api/dependencies.py"]
  Dependencies : +current_patient_id() int
  class SchemaFields["api/schema_fields.py"]
  SchemaFields : +fields_model(source, exclude)
  SchemaFields : +field_values(instance, model)
  class FoodOut
  class TrendReportOut

  ReadingRepository <|.. SqlReadingRepository
  FoodRepository <|.. SqlFoodRepository
  MealRepository <|.. SqlMealRepository
  LabReportRepository <|.. SqlLabReportRepository
  TrendDetector <|.. PostMealHighDetector
  TrendDetector <|.. TimeOfDayLowDetector
  TextExtractor <|.. PyMuPDFTextExtractor
  ExplanationGenerator <|.. GroqExplanationAdapter
  ExplanationGenerator <|.. TemplateExplanationGenerator

  GlucoseService --> ReadingRepository
  TrendService --> GlucoseService
  TrendService o-- TrendDetector : strategies
  MealService --> MealRepository
  MealService --> FoodRepository
  MealService --> GlucoseService
  ReportService --> LabReportRepository
  ReportService --> TextExtractor
  ReportService --> ExplanationGenerator : generator, fallback
  ReportService *-- LabValueParser
  ReportService --> UploadValidator : injected (RF-3)
  ReportWorker --> ReportService
  ExplanationGeneratorFactory ..> ExplanationGenerator : creates

  GlucoseRouter --> GlucoseService
  TrendsRouter --> TrendService
  MealsRouter --> MealService
  ReportsRouter --> ReportService
  GlucoseRouter ..> Dependencies
  TrendsRouter ..> Dependencies
  MealsRouter ..> Dependencies
  ReportsRouter ..> Dependencies
  FoodOut ..> SchemaFields : base built from Food
  TrendReportOut ..> SchemaFields : base built from TrendReport
```

## 3. The dependency rule

Rerun on FINAL (`9515162`), 6 Dec 2026, in `backend/`:

| Rule | Check | Result |
|---|---|---|
| `domain/` imports no framework and no outer layer | `grep -nE "fastapi\|sqlalchemy\|pydantic\|app\.(infrastructure\|api\|services)" app/domain/*.py` | none (exit 1) |
| `services/` imports no `app.infrastructure`, `app.api`, `fastapi` or `sqlalchemy` | `grep -nE "app\.infrastructure\|app\.api\|fastapi\|sqlalchemy" app/services/*.py` | none (exit 1) |
| Services never raise `HTTPException` | `grep -n HTTPException app/services/*.py` | none (exit 1) |
| `api/` imports no `app.infrastructure` | `grep -n "app.infrastructure" app/api/*.py` | **none** (exit 1). At `97f2a9f` there were 4 lines, all `DEFAULT_PATIENT_ID` (deviation D-08: `glucose.py:9`, `meals.py:9`, `reports.py:13`, `trends.py:8`). RF-4 (`a7bc87b`, PR #38) moved the constant to `core/patient.py:8` and added `current_patient_id` (`api/dependencies.py:26`), which all four routers use (`glucose.py:8`, `meals.py:8`, `reports.py:10`, `trends.py:7`) |
| Concrete classes chosen only in `main.py` | `main.py:54–63` (report service with factory, extractor and `UploadValidator`), `:104–111` (glucose, trend, meal services), `:120–124` (routers), `:88` (workers) | yes; the factory creates `TemplateExplanationGenerator()` itself (`explanation_factory.py:29`, `:34`), which is its job |
| Frontend pages call the API only through `api/*.ts` and `client.ts` | `grep "from '../api" src/pages/*.tsx` | yes: `GlucosePage.tsx:2`, `TrendsPage.tsx:2`, `MealsPage.tsx:13`, `ReportsPage.tsx:2` |

## 4. Where the three patterns live

| Pattern | Role | File:line |
|---|---|---|
| **Strategy** (M2 trends) | Interface `TrendDetector`, `detect()` | `backend/app/domain/trends.py:55`, `:59` |
| | `PostMealHighDetector`, `detect()` | `backend/app/services/trend_detectors.py:19`, `:25` |
| | `TimeOfDayLowDetector`, `detect()` | `backend/app/services/trend_detectors.py:37`, `:48` |
| | Context `TrendService` (stores the strategies, runs each in `_detect`) | `backend/app/services/trend_service.py:19`, `:22`, `:56` |
| | Strategies chosen | `backend/app/main.py:106–107` |
| **Factory Method** (M4 explanations) | Product `ExplanationGenerator`, `explain()` | `backend/app/domain/lab_reports.py:114`, `:123` |
| | Creator `ExplanationGeneratorFactory`; `create()`; `create_fallback()` | `backend/app/infrastructure/explanation_factory.py:17`, `:23`, `:32` |
| | Products `GroqExplanationAdapter`, `TemplateExplanationGenerator` | `infrastructure/groq_adapter.py:71`, `infrastructure/template_explanation.py:11` |
| | Client: `ReportService` gets `generator` and `fallback` and uses the fallback on `ExplanationError` | `main.py:54`, `:58–59`; `services/report_service.py:167–176` (`_explain`) |
| **Adapter** (M4 PDF and LLM) | Target `TextExtractor` → adapter `PyMuPDFTextExtractor` (adaptee PyMuPDF) | `domain/lab_reports.py:106`; `infrastructure/pymupdf_extractor.py:12`, `extract()` at `:15` |
| | Target `ExplanationGenerator` → adapter `GroqExplanationAdapter` (adaptee Groq SDK) | `domain/lab_reports.py:114`; `infrastructure/groq_adapter.py:71`, `from_settings()` at `:81`, `explain()` at `:93`. The adapter keeps every vendor detail inside: plain-text cleanup `to_plain_text` (`:44`, DF-SYS-02), the cut-off check (DF-SYS-03) and `reasoning_effort` for gpt-oss models (DF-SYS-04) |

`design-integrity.md` §2 holds the integrity checks for each pattern.

## 5. Concurrency (M4; bounded queue since CA-10)

An upload returns 202 with status `pending`. Two `ReportWorker` tasks (`main.py:45` `REPORT_WORKER_COUNT = 2`, created at `:88`; class at `services/report_service.py:184`) take jobs from an `asyncio.Queue`, run extraction and the explanation in `asyncio.to_thread` (`:144`, `:169`), and do all writes under one `asyncio.Lock` (`:68`). See `docs/m2/thread-safety.md`. CA-10 (PR #37) bounded the queue: `asyncio.Queue(maxsize=max_queued_reports)` at `:67` (setting `MAX_QUEUED_REPORTS`, default 20). The room check (`:79`), the insert and `put_nowait` (`:92`) all happen under the lock, so a full queue gives HTTP 503 `queue_full` and stores nothing. No write was moved into a thread.

## 6. Changes since M2 (`m2-baseline` → FINAL `9515162`)

| Change | What | Evidence |
|---|---|---|
| Frontend | React 19 + TypeScript + Vite, Tailwind, React Router, Recharts. Shared `api/client.ts` (throws `ApiError`), `useFieldErrors`, UI components, layout with navigation and health dot. CI job `frontend` (lint, test, build) and gitleaks scan | A1: PR #23 (Abubakar) |
| | Glucose page (≤ 4 interactions, field errors) and Trends page (chart with 70/180 reference lines, findings) | A2: PR #24 (Abubakar) |
| | Meals page: food autocomplete with 200 ms debounce, portion stepper 0.5–3, live total, 7-day carbs chart, meal impact list with "High after meal" | A3: PR #31 (Uzair) |
| | Lab reports page: PDF upload with client checks (`.pdf`, ≤ 5 MiB), list with status badges and 2 s polling, values table, explanation with "Generated by AI" or "Template" tag, 409/503 and failure messages | A4: PR #42 (Hamid), `d474a27` … `a1cc8e2`; `api/reports.ts`, `lib/reports.ts` |
| RF-1 | `FoodOut` and `TrendReportOut` inherit a Pydantic base built from the `Food` and `TrendReport` dataclasses by `api/schema_fields.py` (`fields_model`, `field_values`); removes 2 × R0801 (CA-08). Responses unchanged | `50799ac`, PR #33, merge `97f2a9f`; `static-analysis-sa8.md` |
| RF-2 | `GET /trends` moved from `api/glucose.py` into its own router `api/trends.py` (closes D-13) | `a08369a`, PR #25, merge `b77452f`; `design-integrity.md` §3 |
| DF-SYS-01 | `GET /api/meals/daily-totals` takes `tz_offset_minutes` (−720..840, default 0; `api/meals.py:61`). `MealService.daily_totals` (`services/meal_service.py:94`) shifts today, the period start and each `eaten_at` by it (`:103–109`), so days are the patient's local days. `api/meals.ts` sends `-new Date().getTimezoneOffset()` | `9bf6a9c`, `fe1d203`, PR #32 |
| CA-07 tests | Boundary tests only; no production change | PR #30 |
| RF-3 | `UploadValidator` extracted from `ReportService` and injected through the constructor with a default (`report_service.py:57`, `:63`); `services/upload_validator.py` (50 lines, class at `:14`); `report_service.py` now 220 lines on FINAL | `78d40d3`, PR #39, merge `8b9fb0b` |
| RF-4 | `DEFAULT_PATIENT_ID` to `core/patient.py:8`, one `current_patient_id` dependency (`api/dependencies.py:26`) in all four routers; removes D-08 | `a7bc87b`, PR #38, merge `16bbc3a` |
| D-12 | No login UI; ownership check in `get_report(patient_id, report_id)` (`report_service.py:113`, CA-13) | done: test `dcdb508` → fix `b00d9ed`, PR #38 |
| CA-10 | Bounded upload queue, 503 `queue_full` when full (§5) | test `3e0a7c6` → fix `350ca3c`, PR #37, merge `dfeb0b5` |
| DF-SYS-02 to 04 | Adapter changes only (`groq_adapter.py`): plain-text prompt and `to_plain_text`; `finish_reason` "length" → `ExplanationError` (template fallback) and `MAX_TOKENS = 1024`; `reasoning_effort="low"` for `openai/gpt-oss*`; default model `openai/gpt-oss-20b` (`core/config.py`, `.env.example`). The service, the frontend and the template generator are unchanged | PR #47, merge `9515162`; `test-execution.md` §6 |
