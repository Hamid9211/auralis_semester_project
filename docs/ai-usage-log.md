# AI Usage Log

Milestone 1 entries are in the appendices of the M1 reports. Milestone 2 entries follow.

## Milestone 2

### Entry M2-1: Core architecture (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Generate the core backend architecture: settings, exception hierarchy and central error handlers, SQLAlchemy schema, app factory, health endpoint, CI workflow, and their tests. |
| Prompt / activity summary | Asked for a Day 1 core architecture consistent with the M1 design (layered architecture, M1 exception hierarchy, M1 schema), committed test-first. |
| AI-generated material adopted | `backend/app/core/*`, `backend/app/api/error_handlers.py`, `dependencies.py`, `health.py`, `backend/app/infrastructure/db/*`, `backend/app/main.py`, the tests in `backend/tests/`, `.github/workflows/ci.yml`, `.pylintrc`, README. |
| Modifications made | AI helped with this task in general; the responsible member reviewed the output before adopting it. |
| Verification performed | Each failing test was run before its implementation and the full suite after it (red-green), with pytest locally; Pylint score checked against the NFR-07 threshold of 8.0; CI run on GitHub Actions after pushing; pull request reviewed by another member. |

### Entry M2-2: Medical Report Analyzer, module M4 (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Generate module M4 following the M1 design: domain model and interfaces, lab value parser, Factory Method (`ExplanationGeneratorFactory`), Adapters (`GroqExplanationAdapter`, `PyMuPDFTextExtractor`), template fallback, SQL repository, `ReportService` with the async queue and lock, `ReportWorker`, the reports API, their tests, and the thread-safety document. |
| Prompt / activity summary | Asked for M4 exactly as specified in the M1 class diagram, pattern table and thread-safety strategy, committed test-first. |
| AI-generated material adopted | `backend/app/domain/lab_reports.py`, `services/lab_value_parser.py`, `services/report_service.py`, `infrastructure/groq_adapter.py`, `pymupdf_extractor.py`, `template_explanation.py`, `explanation_factory.py`, `db/report_repository.py`, `api/reports.py`, `api/report_schemas.py`, changes to `main.py`, `core/exceptions.py` and `api/error_handlers.py`, the M4 tests and fixtures, `docs/m2/thread-safety.md`. |
| Modifications made | AI helped with this task in general; the responsible member reviewed the output before adopting it. |
| Verification performed | Each failing test was run before its implementation and the full suite after it (red-green); concurrency tests run 100 simultaneous uploads; Pylint and coverage checked locally and in CI; pull request reviewed by another member. |

### Entry M2-3: Glucose Logging (M1) and Health Trend Analysis (M2) (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Generate modules M1 and M2 following the M1 design: `GlucoseService` with `ReadingRepository`, `SqlReadingRepository`, `TrendService` with the `TrendDetector` Strategy (`PostMealHighDetector`, `TimeOfDayLowDetector`), the glucose and trends API, and their tests. |
| Prompt / activity summary | Asked for M1 and M2 exactly as in the M1 class diagram, RTM v1 (FR-GL-01 to FR-GL-04, FR-TA-01 to FR-TA-04) and the low-coupling rule (M2 reads glucose only through `GlucoseService`), committed test-first. |
| AI-generated material adopted | `backend/app/domain/glucose.py`, `domain/trends.py`, `services/glucose_service.py`, `services/trend_service.py`, `services/trend_detectors.py`, `infrastructure/db/reading_repository.py`, `api/glucose.py`, `api/glucose_schemas.py`, changes to `main.py` and `db/models.py`, and the M1/M2 tests. |
| Modifications made | AI helped with this task in general; the responsible member reviewed the output before adopting it. |
| Verification performed | Each failing test was run before its implementation and the full suite after it (red-green); boundary tests at 19/20/600/601, 69/70/180/181 and 179/180/181 minutes; Pylint and coverage checked; pull request reviewed by another member. |

### Entry M2-4: CA-06, reports interrupted by a restart (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5, in Claude Code |
| Purpose | Implement corrective action CA-06 from the SE431 report: reports left `pending` or `processing` by a server restart are marked `failed` at start-up, and a file whose earlier report failed can be uploaded again instead of getting 409. |
| Prompt / activity summary | Asked to continue the M2 handoff and implement CA-06 test-first, keeping the M4 thread-safety strategy (all writes under the service's `asyncio.Lock`). |
| AI-generated material adopted | `LabReportRepository.fail_unfinished` and `delete` (domain interface and `SqlLabReportRepository`), `ReportService.recover_interrupted` and the re-upload path in `ReportService.upload`, the start-up call in `main.py` lifespan, and the new tests in `test_report_repository.py`, `test_report_upload.py`, `test_reports_api.py` and `report_fakes.py`. |
| Modifications made | AI helped with this task in general; the responsible member reviewed the output before adopting it. |
| Verification performed | The new tests were run and seen failing (9 failures) before the implementation; afterwards the full suite passed (240 tests, 100% coverage) and Pylint scored 9.99. |

### Entry M2-5: Meal and Nutrition Logging, module M3 (responsible: Ahmad Uzair Shah)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Generate module M3 following the M1 design: meal domain model, `FoodRepository` and `MealRepository` (separate interfaces), `MealService` (search, log, daily totals, meal-glucose linking through `GlucoseService`), SQL repositories, the nutrition table seed, the meals API, and their tests. |
| Prompt / activity summary | Asked for M3 exactly as in the M1 class diagram and RTM v1 (FR-ML-01 to FR-ML-05), committed test-first. |
| AI-generated material adopted | `backend/app/domain/meals.py`, `services/meal_service.py`, `infrastructure/db/meal_repository.py`, `infrastructure/db/nutrition_seed.py`, `api/meals.py`, `api/meal_schemas.py`, changes to `main.py`, `db/models.py`, `db/init_db.py` and `core/exceptions.py`, and the M3 tests. |
| Modifications made | AI helped with this task in general; the responsible member reviewed the output before adopting it. |
| Verification performed | Each failing test was run before its implementation and the full suite after it (red-green); boundary tests on portion (0.4/0.5/3.0/3.1) and the link window (119/120/121 min); nutrition values checked against USDA FoodData Central; Pylint and coverage checked; pull request reviewed by another member. |

### Entry M2-6: Static analysis fixes CA-02 to CA-04 (responsible: Ahmad Uzair Shah)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic) |
| Purpose | Prepare the fixes for the Pylint findings of the M2 static analysis run and the static analysis report. |
| Prompt / activity summary | Asked for minimal, test-preserving fixes for W0621 and R1710 in the test suite, a test-specific Pylint configuration with a CI step, and a report of the runs and triage (SA-1 to SA-6, F-01 to F-07). |
| AI-generated material adopted | Renamed test helper (CA-02), explicit failure in `_wait_until_finished` (CA-03), `backend/tests/.pylintrc` and the CI lint step (CA-04), `docs/m2/static-analysis.md`. Commits 93f805f, b646701, 3214576, 32dff33; PR #18. |
| Modifications made | AI helped with this task in general; the responsible member reviewed the output before adopting it. |
| Verification performed | All 318 tests passed after each commit; Pylint app 9.98 (only R0801, deferred as CA-08) and tests 10.00; CI green on PR #18; reviewed by another member. |

### Entry M2-7: Fagan inspection INS-01 record and rework CA-11 to CA-17 (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic) |
| Purpose | LaTeX template for the INS-01 inspection record (plan, checklist C1–C12, preparation logs, defect log, CAPA table, automatic metrics), a list of candidate issues in report_service.py for preparation, wording help, and the test-first rework of the accepted defects. |
| Prompt / activity summary | Asked for an editable inspection record with real project data (version, line ranges, tests, CA numbering), candidate issues with line numbers, and test-then-fix commits for each accepted defect. |
| AI-generated material adopted | Inspection record template; rework commits on fix/ins-01-defects: CA-11 82cbb36/7a82b5a, CA-12 d4b2630/fe752bf, CA-14 911a2de/92eaee9, CA-15 2ce03ff/2f35db1, CA-16 fda5b70/e26718c, CA-17 9fb5398; PR #19, merge 668f137. |
| Not AI-generated | The inspection itself: times, preparation minutes, the issues raised, who raised them, dispositions, the decision and the signatures come from the team and the external inspector. |
| Modifications made | AI helped with this task in general; the responsible member reviewed the output before adopting it. |
| Verification performed | Each failing test was run before its fix; after merge 328 tests pass, 100% statement coverage (1287 statements), Pylint app 9.98 and tests 10.00; PR #19 reviewed by the moderator. |

## Milestone 3

### Entry M3-1: Frontend setup, task A1 (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Set up the shared React frontend, its lint and test tooling, the API client, shared components and the frontend CI jobs. |
| Prompt / activity summary | Asked to write the tests first, then the code, for task A1 as described in the M3 plan. |
| AI-generated material adopted | The frontend scaffold, API client, field-error helper, shared UI components, layout, tests and the two CI jobs. |
| Modifications made | Changed the shared Input component to pass a ref for React 19. (drafted from the repository record on 6 Dec 2026; confirmed by Muhammad Abubakar) |
| Verification performed | Tests seen failing then passing; lint, tests and build passed locally; CI green; PR #23 reviewed by another member. |

### Entry M3-2: Glucose and Trends pages, task A2 (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Build the Glucose page for quick logging with field errors, and the Trends page with time in range, chart and findings. |
| Prompt / activity summary | Asked to write the tests first, then the pages, for task A2 against the API contract. |
| AI-generated material adopted | The tests, the Glucose and Trends pages, their logic, components and API clients. |
| Modifications made | None; reviewed and adopted as generated. (drafted from the repository record on 6 Dec 2026; confirmed by Muhammad Abubakar) |
| Verification performed | Tests seen failing then passing; both pages checked by hand against the running backend; CI green; PR #24 reviewed by another member. |

### Entry M3-3: RF-2, move /trends into its own router (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Move `GET /trends` out of the glucose router into its own router (RF-2, deviation D-13) and record before/after evidence. |
| Prompt / activity summary | Asked to measure the file, move the endpoint without changing its behaviour or tests, and measure again. |
| AI-generated material adopted | The new trends router, the edits to the glucose router and `main.py`, and the before/after notes. |
| Modifications made | None; reviewed and adopted as generated. (drafted from the repository record on 6 Dec 2026; confirmed by Muhammad Abubakar) |
| Verification performed | The same tests passed before and after with no test edited; the API definition compared; PR #25 reviewed by another member. |

### Entry M3-4: Basis paths and fault seeding, VA-05 (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Basis-path analysis of `classify` and both trend detectors, and fault seeding with six planted faults (VA-05). |
| Prompt / activity summary | Asked for control-flow graphs, cyclomatic complexity, basis paths mapped to tests, and six seeded faults, each reverted. |
| AI-generated material adopted | The basis-path and fault-seeding records and one test for the fault that survived. |
| Modifications made | None; reviewed and adopted as generated. (drafted from the repository record on 6 Dec 2026; confirmed by Muhammad Abubakar) |
| Verification performed | Complexity checked by hand and with tools; every seeded fault reverted; the new test seen failing against its fault. |

### Entry M3-5: .mailmap and the VA-07 checklist (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Unify each member's git identities with `.mailmap` and prepare the VA-07 fresh-install checklist (NFR-08). |
| Prompt / activity summary | Asked to map every author identity to one name per person, and for a timed checklist that follows the README. |
| AI-generated material adopted | The `.mailmap` file and the VA-07 checklist record. |
| Modifications made | The VA-07 install was first pre-checked with AI help before the paired tester's runs, and the record was changed to report only Zain Jamshed's runs as VA-07. (drafted from the repository record on 6 Dec 2026; confirmed by Muhammad Abubakar) |
| Verification performed | Git author list checked before and after the `.mailmap`; checklist steps compared with the README; PR #29 reviewed by another member. |

### Entry M3-6: GQM programme, data to date (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Define the GQM goal, questions and metrics, and collect data to date on defects, maintainability and process. |
| Prompt / activity summary | Asked to measure each baseline with the project's tools and to fetch pull request data from the GitHub API. |
| AI-generated material adopted | The GQM tables, measurement commands and draft interpretations. |
| Modifications made | None; reviewed and adopted as generated. (drafted from the repository record on 6 Dec 2026; confirmed by Muhammad Abubakar) |
| Verification performed | Every number taken from a listed command; CAPA sources checked against the M2 report; PR #28 reviewed by another member. |

### Entry M3-7: SQAP sections 1 to 4 (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Write SQAP sections 1 to 4 following the IEEE 730-2014 outline used in the SE431 M1 report. |
| Prompt / activity summary | Asked for sections 1 to 4 specific to Auralis, leaving sections 5 to 7 to Muhammad Hamid Quyyum. |
| AI-generated material adopted | SQAP sections 1 to 4 and the headings of sections 5 to 7. |
| Modifications made | Corrected the CAPA ownership counts in §4.1 after re-checking them against the M2 report. (drafted from the repository record on 6 Dec 2026; confirmed by Muhammad Abubakar) |
| Verification performed | Tool versions and risks checked against the installed packages and the M2 report; PR #28 reviewed by another member. |

### Entry M3-8: Design integrity, deviations and RF-2 evidence (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Bring the SE423 deviation table up to D-13, locate the three patterns in the code, and present the RF-2 evidence. |
| Prompt / activity summary | Asked to take the deviations from the SE423 M2 report, add D-12 and D-13, and cite each pattern by file and line. |
| AI-generated material adopted | The design-integrity record. |
| Modifications made | None; reviewed and adopted as generated. (drafted from the repository record on 6 Dec 2026; confirmed by Muhammad Abubakar) |
| Verification performed | File and line references and the layering rules checked by searching the code; PR #28 reviewed by another member. |

### Entry M3-9: Demo script (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Plan the timed final demo in which each member shows their own module. |
| Prompt / activity summary | Asked for a timed script with one part per member and one likely question for each. |
| AI-generated material adopted | The demo script. |
| Modifications made | None; reviewed and adopted as generated. (drafted from the repository record on 6 Dec 2026; confirmed by Muhammad Abubakar) |
| Verification performed | Claims about the code checked in the source; PR #28 reviewed by another member. |

### Entry M3-10: RF-1 schema refactoring, food-search timing test and static-analysis run SA-8 (responsible: Ahmad Uzair Shah)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Remove duplicate schema fields (RF-1, CA-08), automate the food-search timing check (NFR-02), and run static analysis SA-8. |
| Prompt / activity summary | Asked to refactor without changing any response or test, write a timing test, and triage every SA-8 finding. |
| AI-generated material adopted | The shared schema fields and schema changes, the timing test and the SA-8 record. |
| Modifications made | None; reviewed and adopted as generated. (drafted from the repository record on 6 Dec 2026; confirmed by Ahmad Uzair Shah) |
| Verification performed | Tests unchanged and passing; API responses compared before and after; Pylint re-run; pull requests reviewed by another member. |

### Entry M3-11: CA-07 boundary tests, task B3 (responsible: Ahmad Uzair Shah)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Automate the three boundary cases left untested at M2 (CA-07, task B3). |
| Prompt / activity summary | Asked for test-only commits for TC-RA-11, TC-WB-01 and TC-GL-02. |
| AI-generated material adopted | The three boundary tests. |
| Modifications made | None; reviewed and adopted as generated. (drafted from the repository record on 6 Dec 2026; confirmed by Ahmad Uzair Shah) |
| Verification performed | The tests check existing behaviour, so they passed when written and are labelled test-only; CI green; PR #30 reviewed by another member. |

### Entry M3-12: Meals page, task A3 (responsible: Ahmad Uzair Shah)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Build the Meals page with food search, portion stepper, live totals, daily totals chart and meal impact list. |
| Prompt / activity summary | Asked to write the tests first, then the page, for task A3. |
| AI-generated material adopted | The tests, the Meals page and its API client. |
| Modifications made | Changed three earlier tests from typing to a change event (audit finding AU-01). (drafted from the repository record on 6 Dec 2026; confirmed by Ahmad Uzair Shah) |
| Verification performed | Tests seen failing then passing, re-checked in the M3 audit; CI green; PR #31 reviewed by another member. |

### Entry M3-13: DF-SYS-01, daily totals by the patient's local day (responsible: Ahmad Uzair Shah)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Fix DF-SYS-01: daily meal totals were grouped by UTC day instead of the patient's local day. |
| Prompt / activity summary | Asked for test-first fixes in the backend and the frontend, using the browser's time-zone offset. |
| AI-generated material adopted | The tests and the changes to the meals endpoint, the meal service and the frontend API client. |
| Modifications made | None; reviewed and adopted as generated. (drafted from the repository record on 6 Dec 2026; confirmed by Ahmad Uzair Shah) |
| Verification performed | Tests seen failing then passing; the Meals page re-checked in the browser; PR #32 reviewed by another member. |

### Entry M3-14: Final risk register (responsible: Ahmad Uzair Shah)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Write the final risk register for M1 to M3, with an evaluation of whether each mitigation worked. |
| Prompt / activity summary | Asked to carry R1 to R14 forward, add R15 and R16, and take every number from the repository or the reports. |
| AI-generated material adopted | The risk register. |
| Modifications made | None by Uzair; Muhammad Hamid Quyyum later updated it to the final build. (drafted from the repository record on 6 Dec 2026; confirmed by Ahmad Uzair Shah) |
| Verification performed | Ratings checked against the M1 and M2 reports, and counts against git and GitHub; PR #35 reviewed by another member. |

### Entry M3-15: Process audit and CAPA closure (responsible: Ahmad Uzair Shah)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Audit the M3 process against the SQAP and record the status of every CAPA item. |
| Prompt / activity summary | Asked to sample test-first pairs per member, check pull request approvals and CI gates, and raise findings AU-n. |
| AI-generated material adopted | The audit and CAPA record. |
| Modifications made | None by Uzair; Muhammad Hamid Quyyum later added the 6 Dec data, leaving items about his own work for Uzair to verify. (drafted from the repository record on 6 Dec 2026; confirmed by Ahmad Uzair Shah) |
| Verification performed | Sampled test commits re-run and seen failing then passing; approvals taken from the GitHub API; PR #35 reviewed by another member. |

### Entry M3-16: Final architecture document (responsible: Ahmad Uzair Shah)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Write the final SE423 architecture record with diagrams, the dependency rule and the locations of the three patterns. |
| Prompt / activity summary | Asked for Mermaid diagrams, pattern locations by file and line, and a list of the changes since M2. |
| AI-generated material adopted | The architecture document. |
| Modifications made | None by Uzair; Muhammad Hamid Quyyum later updated it to the final build. (drafted from the repository record on 6 Dec 2026; confirmed by Ahmad Uzair Shah) |
| Verification performed | Class names and line numbers checked in the source; the dependency rule re-checked; PR #35 reviewed by another member. |

### Entry M3-17: CA-10, bounded upload queue (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Close CA-10 by limiting the report upload queue and refusing uploads with 503 when it is full. |
| Prompt / activity summary | Asked to write the tests first, then the queue limit under the existing lock. |
| AI-generated material adopted | The queue-limit tests and the changes to settings, errors, error handling and the report service. |
| Modifications made | None; reviewed and adopted as generated. |
| Verification performed | Tests seen failing then passing; coverage and Pylint gates passed; PR #37 reviewed by another member. |

### Entry M3-18: RF-4 and CA-13, patient id dependency and report ownership (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Remove the API-to-infrastructure import (RF-4, D-08), then add the report ownership check (CA-13). |
| Prompt / activity summary | Asked for the refactoring first with no test changed, then failing ownership tests, then the fix. |
| AI-generated material adopted | The patient-id dependency, the router changes, the ownership tests and the ownership check. |
| Modifications made | None; reviewed and adopted as generated. |
| Verification performed | Tests unchanged across the refactoring; ownership tests seen failing then passing; PR #38 reviewed by another member. |

### Entry M3-19: RF-3, UploadValidator (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Move the upload checks out of `ReportService` into their own `UploadValidator` class (RF-3). |
| Prompt / activity summary | Asked for an injected validator with no test changes, and complexity measured before and after. |
| AI-generated material adopted | The `UploadValidator` class and the changes to the report service and `main.py`. |
| Modifications made | None; reviewed and adopted as generated. |
| Verification performed | The same tests passed before and after with no test edited; complexity re-measured; PR #39 reviewed by another member. |

### Entry M3-20: CA-20 and the CI dependency pin (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Remove a dead Pylint suppression (CA-20) and fix the CI failure found while checking it. |
| Prompt / activity summary | Asked to show the Pylint message before and after, and to reproduce and fix the CI failure. |
| AI-generated material adopted | The `models.py` change and a version pin for `opentelemetry-api`. |
| Modifications made | None; reviewed and adopted as generated. |
| Verification performed | The Pylint message is gone; the CI failure was reproduced in a fresh environment and fixed by the pin; PR #40 reviewed by another member. |

### Entry M3-21: Three more lab report layouts, risk R3 (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Reduce risk R3 with three more lab-report layouts as parser test fixtures. |
| Prompt / activity summary | As no anonymised real reports were available, asked for three synthetic layouts with tests, and a fix for any that failed. |
| AI-generated material adopted | The fixture generator, three PDFs, the layout tests and a small parser change. |
| Modifications made | None; reviewed and adopted as generated. |
| Verification performed | The table layout test failed, then passed after the parser fix; PR #41 reviewed by another member. |

### Entry M3-22: Lab reports page, task A4 (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Build the Lab reports page with upload checks, status polling, values table and explanation tag. |
| Prompt / activity summary | Asked to write the tests first, then the page, for task A4, and then screenshots of each page state. |
| AI-generated material adopted | The tests, the Lab reports page, its logic and API client, and the screenshots. |
| Modifications made | None; reviewed and adopted as generated. |
| Verification performed | Tests seen failing then passing; lint, tests and build passed; PR #42 reviewed by another member. |

### Entry M3-23: Validation runs VA-02, VA-03 and VA-04 (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Run the validation activities VA-02 (LLM failure), VA-03 (concurrent uploads) and VA-04 (large report time). |
| Prompt / activity summary | Asked to run each validation against the local API and record the results. |
| AI-generated material adopted | Measurement scripts, kept outside the repository, and the results in the test execution record. |
| Modifications made | None; reviewed and adopted as generated. |
| Verification performed | Every run met its criterion; server logs kept with the commands. |

### Entry M3-24: Test execution and coverage report (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Write the test execution record, mapping every designed test case to its automated test and result. |
| Prompt / activity summary | Asked for tables generated from the test runner's output rather than typed by hand. |
| AI-generated material adopted | The test execution record. |
| Modifications made | VA-06 was marked pending instead of waiting for its record. |
| Verification performed | Every listed test found in the runner output; totals compared with the test summaries. |

### Entry M3-25: RTM v3 and SCM record (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Write RTM v3, tracing every requirement to design, code, tests and status, and the SCM record. |
| Prompt / activity summary | Asked to extend RTM v2 to M3 and to read the rulesets, pull requests and tags from GitHub. |
| AI-generated material adopted | RTM v3 and the SCM record. |
| Modifications made | The merge policy was corrected to say a non-author approves and anyone may then merge, and the PR table was fetched with the owner's token. |
| Verification performed | Code paths and test names checked in the repository; rulesets and pull requests read from the GitHub API. |

### Entry M3-26: GQM m3-final column (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Fill the final column of the GQM record, with one sentence of interpretation per question. |
| Prompt / activity summary | Asked to fill only the empty column from the final measurements, without changing other columns. |
| AI-generated material adopted | The final column and the interpretation sentences. |
| Modifications made | None; reviewed and adopted as generated. |
| Verification performed | Each value compared with the command output; the diff showed only that column and those sentences changed. |

### Entry M3-27: SQAP sections 5 to 7 and integration (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Write SQAP sections 5 to 7 and check sections 1 to 4 against the final state. |
| Prompt / activity summary | Asked for each section to follow the IEEE 730-2014 outline and point to a real artifact. |
| AI-generated material adopted | SQAP sections 5 to 7 and small fixes in sections 1 to 4. |
| Modifications made | The same merge-policy correction as M3-25, and VA-06 marked pending. |
| Verification performed | Clause list compared with the M1 outline; every referenced file and pull request checked to exist. |

### Entry M3-28: Final README (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Update the README to the final M3 status of the modules and pages. |
| Prompt / activity summary | Asked to update the status table and page descriptions and keep the setup steps fixed in VA-07. |
| AI-generated material adopted | The README changes. |
| Modifications made | The same merge-policy wording as M3-25. |
| Verification performed | Setup steps compared with the VA-07 record; links and commands checked. |

### Entry M3-29: DF-SYS-02 to DF-SYS-04, plain-text and complete LLM explanations; M3 documents on the final build (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Fix DF-SYS-02 to DF-SYS-04 in the LLM explanation, then bring all M3 documents up to the final build. |
| Prompt / activity summary | Asked for test-first fixes in the Groq adapter, re-tests with a real key, then document updates from measured numbers only. |
| AI-generated material adopted | The new tests, the Groq adapter and default-model changes, and the updated M3 documents. |
| Modifications made | The developer chose to fix DF-SYS-04 by asking gpt-oss models for reasoning effort "low", and NFR-05 was recorded as V, later corrected to P (M3-31). (drafted from the repository record on 6 Dec 2026; confirmed by Muhammad Hamid Quyyum) |
| Verification performed | Tests seen failing then passing; each fix re-tested with a real Groq key; PR #47 reviewed by another member. |

### Entry M3-30: VA-06 usability walkthrough record (responsible: Ahmad Uzair Shah; prepared by Muhammad Hamid Quyyum from Uzair's notes)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 |
| Purpose | Write the VA-06 usability walkthrough record and update the documents that depend on it. |
| Prompt / activity summary | Asked to write the record only from Uzair's walkthrough notes, using the exact UI labels from the code. |
| AI-generated material adopted | The VA-06 record and the VA-06 rows in the audit, test execution, RTM and SQAP documents. |
| Modifications made | The content comes from Uzair's walkthrough notes; the decision to record NFR-05 as V was later corrected to P (see M3-31). (drafted from the repository record on 6 Dec 2026; confirmed by Ahmad Uzair Shah) |
| Verification performed | Every UI label checked in the code, and the counts, ratings and quotes compared with the notes. |

### Entry M3-31: NFR-05 correction to partly verified (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 (`claude-opus-5-5`) |
| Purpose | Correct NFR-05 from V to P in all M3 documents and add DF-VA06-4, because the VA-06 meal task took more than 4 interactions. |
| Prompt / activity summary | Asked to find every NFR-05 and RTM-count statement in the documents and make them consistent with the VA-06 record. |
| AI-generated material adopted | Corrections in the RTM, VA-06 record, SQAP, test execution, audit and GQM documents (PR #50). |
| Modifications made | None; reviewed and adopted as generated (confirmed by Muhammad Abubakar, 6 Dec 2026). |
| Verification performed | Search showed no remaining NFR-05 = V; RTM counts recomputed from its rows; the diff touched documents only. |
