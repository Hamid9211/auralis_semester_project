# Final architecture (Milestone 3)

Owner: Ahmad Uzair Shah. Reviewer: Muhammad Abubakar (SQAP §4.1). It describes `origin/dev` at `97f2a9f` (4 Dec 2026, after RF-1, PR #33). Line numbers refer to that commit. Items marked **pending Hamid's PR** are not merged yet and must be updated after they are.

## 1. Components

```mermaid
flowchart LR
  subgraph FE["frontend/src (React 19, TypeScript, Vite)"]
    direction TB
    GP["pages/GlucosePage.tsx"]
    TP["pages/TrendsPage.tsx"]
    MP["pages/MealsPage.tsx"]
    RP["pages/ReportsPage.tsx<br/>(placeholder; A4 pending Hamid's PR)"]
    HD["components/HealthDot.tsx"]
    AG["api/glucose.ts"]
    AT["api/trends.ts"]
    AM["api/meals.ts"]
    AR["api/reports.ts<br/>(empty; A4 pending)"]
    AH["api/health.ts"]
    CL["api/client.ts<br/>typed fetch, throws ApiError"]
    LIB["lib/*.ts<br/>pure logic: apiError, fieldErrors,<br/>glucose, trends, meals, health"]
    GP --> AG
    TP --> AT
    MP --> AM
    RP -.-> AR
    HD --> AH
    AG & AT & AM & AR & AH --> CL
    GP & TP & MP --> LIB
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
  end

  subgraph SV["backend/app/services"]
    GS["GlucoseService"]
    TS["TrendService"]
    TD["PostMealHighDetector<br/>TimeOfDayLowDetector"]
    MS["MealService"]
    RS["ReportService + ReportWorker"]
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
    -_queue: asyncio.Queue
    +upload()
    +process(job)
    +list_reports()
    +get_report(report_id)
    +recover_interrupted()
    +next_job()
    +job_done()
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
  ReportWorker --> ReportService
  ExplanationGeneratorFactory ..> ExplanationGenerator : creates

  GlucoseRouter --> GlucoseService
  TrendsRouter --> TrendService
  MealsRouter --> MealService
  ReportsRouter --> ReportService
  FoodOut ..> SchemaFields : base built from Food
  TrendReportOut ..> SchemaFields : base built from TrendReport
```

## 3. The dependency rule

| Rule | Check at `97f2a9f` | Result |
|---|---|---|
| `domain/` imports no framework and no outer layer | `grep -nE "fastapi\|sqlalchemy\|pydantic\|app\.(infrastructure\|api\|services)" app/domain/*.py` | none |
| `services/` imports no `app.infrastructure`, `app.api`, `fastapi` or `sqlalchemy` | `grep` over `app/services/*.py` | none |
| Services never raise `HTTPException` | `grep -n HTTPException app/services/*.py` | none |
| `api/` imports no `app.infrastructure` | `grep -n app.infrastructure app/api/*.py` | **4 lines, all `DEFAULT_PATIENT_ID`** (deviation D-08): `glucose.py:9`, `meals.py:9`, `reports.py:13`, `trends.py:8`. To be removed by RF-4 (`current_patient_id` dependency, constant in `core`): **pending Hamid's PR** |
| Concrete classes chosen only in `main.py` | `main.py:53–58` (report service), `:101–107` (glucose, trend, meal services), `:117–121` (routers) | yes; the factory creates `TemplateExplanationGenerator()` itself (`explanation_factory.py:29`, `:34`), which is its job |
| Frontend pages call the API only through `api/*.ts` and `client.ts` | `grep "from '../api" src/pages/*.tsx` | yes: `GlucosePage.tsx:2`, `TrendsPage.tsx:2`, `MealsPage.tsx:13` |

## 4. Where the three patterns live

| Pattern | Role | File:line |
|---|---|---|
| **Strategy** (M2 trends) | Interface `TrendDetector`, `detect()` | `backend/app/domain/trends.py:55`, `:59` |
| | `PostMealHighDetector`, `detect()` | `backend/app/services/trend_detectors.py:19`, `:25` |
| | `TimeOfDayLowDetector`, `detect()` | `backend/app/services/trend_detectors.py:37`, `:48` |
| | Context `TrendService` (stores the strategies, runs each in `_detect`) | `backend/app/services/trend_service.py:19`, `:22`, `:56` |
| | Strategies chosen | `backend/app/main.py:103–104` |
| **Factory Method** (M4 explanations) | Product `ExplanationGenerator`, `explain()` | `backend/app/domain/lab_reports.py:114`, `:123` |
| | Creator `ExplanationGeneratorFactory`; `create()`; `create_fallback()` | `backend/app/infrastructure/explanation_factory.py:17`, `:23`, `:32` |
| | Products `GroqExplanationAdapter`, `TemplateExplanationGenerator` | `infrastructure/groq_adapter.py:43`, `infrastructure/template_explanation.py:11` |
| | Client: `ReportService` gets `generator` and `fallback` and uses the fallback on `ExplanationError` | `main.py:53`, `:57–58`; `services/report_service.py:152–161` || **Adapter** (M4 PDF and LLM) | Target `TextExtractor` → adapter `PyMuPDFTextExtractor` (adaptee PyMuPDF) | `domain/lab_reports.py:106`; `infrastructure/pymupdf_extractor.py:12`, `extract()` at `:15` |
| | Target `ExplanationGenerator` → adapter `GroqExplanationAdapter` (adaptee Groq SDK) | `domain/lab_reports.py:114`; `infrastructure/groq_adapter.py:43`, `from_settings()` at `:53` |

`design-integrity.md` §2 holds the integrity checks for each pattern.

## 5. Concurrency (M4, unchanged since M2)

An upload returns 202 with status `pending`. Two `ReportWorker` tasks (`main.py:85`, `services/report_service.py:194`) take jobs from an `asyncio.Queue`, run extraction in `asyncio.to_thread`, and do all writes under one `asyncio.Lock`. See `docs/m2/thread-safety.md`. At `97f2a9f` the queue is unbounded (`asyncio.Queue()` at `services/report_service.py:58`). B1 (CA-10, bounded queue with 503) changes this: **pending Hamid's PR**.

## 6. Changes since M2 (`m2-baseline` → `97f2a9f`)

| Change | What | Evidence |
|---|---|---|
| Frontend | React 19 + TypeScript + Vite, Tailwind, React Router, Recharts. Shared `api/client.ts` (throws `ApiError`), `useFieldErrors`, UI components, layout with navigation and health dot. CI job `frontend` (lint, test, build) and gitleaks scan | A1: PR #23 (Abubakar) |
| | Glucose page (≤ 4 interactions, field errors) and Trends page (chart with 70/180 reference lines, findings) | A2: PR #24 (Abubakar) |
| | Meals page: food autocomplete with 200 ms debounce, portion stepper 0.5–3, live total, 7-day carbs chart, meal impact list with "High after meal" | A3: PR #31 (Uzair) |
| | Lab reports page | A4: **pending Hamid's PR** (placeholder at `97f2a9f`) |
| RF-1 | `FoodOut` and `TrendReportOut` inherit a Pydantic base built from the `Food` and `TrendReport` dataclasses by `api/schema_fields.py` (`fields_model`, `field_values`); removes 2 × R0801 (CA-08). Responses unchanged | `50799ac`, PR #33, merge `97f2a9f`; `static-analysis-sa8.md` |
| RF-2 | `GET /trends` moved from `api/glucose.py` into its own router `api/trends.py` (closes D-13) | `a08369a`, PR #25, merge `b77452f`; `design-integrity.md` §3 |
| DF-SYS-01 | `GET /api/meals/daily-totals` takes `tz_offset_minutes` (−720..840, default 0; `api/meals.py:58`). `MealService.daily_totals` shifts today, the period start and each `eaten_at` by it (`services/meal_service.py:94–103`), so days are the patient's local days. `api/meals.ts` sends `-new Date().getTimezoneOffset()` | `9bf6a9c`, `fe1d203`, PR #32 |
| CA-07 tests | Boundary tests only; no production change | PR #30 |
| RF-3 | Extract `UploadValidator` from `ReportService` (230 lines at `97f2a9f`; `_validate` at `:170`) | **pending Hamid's PR** |
| RF-4 | `DEFAULT_PATIENT_ID` to `core`, one `current_patient_id` dependency in the routers; removes D-08 | **pending Hamid's PR** |
| D-12 | No login UI; ownership check in `get_report` (CA-13) | **pending Hamid's PR** |
