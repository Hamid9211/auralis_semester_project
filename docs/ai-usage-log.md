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
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Set up the React frontend that all members build on: Vite + React + TypeScript scaffold, Tailwind CSS, React Router, ESLint, Vitest with React Testing Library and coverage, the shared API client, `useFieldErrors`, shared UI components, the layout with navigation and health dot, and two CI jobs. |
| Prompt / activity summary | Asked for task A1 exactly as in the M3 plan, in nine fixed commits (scaffold, then test → feat pairs for API error parsing, field-error mapping and the health indicator, then the CI frontend job and the gitleaks secret scan), with the tests run and seen failing before each test commit. |
| AI-generated material adopted | `frontend/` scaffold and configuration (`vite.config.ts`, `eslint.config.js`, `package.json`, `package-lock.json`), `src/api/client.ts`, `src/lib/apiError.ts`, `fieldErrors.ts`, `health.ts`, `cn.ts`, `src/hooks/useFieldErrors.ts`, `src/components/` (Layout, HealthDot, Button, Card, Input, Select, Badge, Field), the four placeholder pages and empty per-module API files, the tests, `frontend/.env.example`, and the `frontend` and `secret-scan` jobs in `.github/workflows/ci.yml`; branch `feature/frontend-setup`, PR #23. |
| Modifications made | |
| Verification performed | Each test commit was run and seen failing before it was committed; before every other commit `npm run lint`, `npm test -- --run`, `npm run build` and the backend pytest passed (51 frontend tests; 328 backend tests). `npm ci` checked from the lockfile. Git history searched for secret patterns before the gitleaks job was added (no findings, no allowlist). CI green on GitHub (backend, frontend, gitleaks); PR reviewed and merged by another member. |

### Entry M3-2: Glucose and Trends pages, task A2 (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Build the Glucose page (logging form in at most 4 interactions, client checks, server field errors, readings list with delete and date filter) and the Trends page (period toggle, time in range and counts, Recharts chart with level colours and reference lines at 70 and 180, finding cards). |
| Prompt / activity summary | Asked for task A2 against the API contract, in ten commits (five test → feat pairs), with pure logic in `src/lib/`, an NFR-05 test that counts user interactions, and a chart test that really renders the SVG in jsdom. |
| AI-generated material adopted | `src/lib/glucose.ts`, `src/lib/trends.ts`, `src/api/glucose.ts`, `src/api/trends.ts`, `src/components/glucose/ReadingForm.tsx`, `ReadingsList.tsx`, `src/components/trends/TrendChart.tsx`, `src/pages/GlucosePage.tsx`, `TrendsPage.tsx`, `src/test/apiMock.ts`, the tests, and the `recharts` dependency; branch `feature/frontend-glucose-trends`, PR #24. |
| Modifications made | |
| Verification performed | Every test commit seen failing first; all gates passed before every other commit; 110 frontend tests, 95.29% statement coverage; date logic also run with TZ set to UTC, America/New_York and Asia/Karachi; both pages checked by hand against the running backend; PR reviewed and merged by another member. |

### Entry M3-3: RF-2, move /trends into its own router (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Refactor the low-cohesion `api/glucose.py` by moving `GET /trends` into `api/trends.py` (D-13), and record before/after evidence for SE423. |
| Prompt / activity summary | Asked to measure the file before the change, move the endpoint without changing URL, response, behaviour or tests, register the router additively in `main.py`, and measure again. |
| AI-generated material adopted | `backend/app/api/trends.py`, the edit to `api/glucose.py`, two added lines in `main.py` (commit `a08369a`, PR #25); the before/after notes used in `docs/m3/design-integrity.md` §3. |
| Modifications made | |
| Verification performed | Same 328 tests before and after, 100% statement coverage, Pylint 9.98 (app) and 10.00 (tests and both files); the OpenAPI definition of `/api/trends` compared before and after (only the tag changed); PR reviewed and merged by another member. |

### Entry M3-4: Basis paths and fault seeding, VA-05 (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | White-box analysis of `classify` and both trend detectors (CFGs, V(G) by hand and by tool, basis paths mapped to tests), fault seeding with six planted faults, and a test for the surviving fault. |
| Prompt / activity summary | Asked for the CFGs as node/edge lists, V(G) by hand and with `radon cc -s` with the difference explained, the uncovered paths shown before any test was written, six faults seeded one at a time and reverted, and tests only for uncovered paths or surviving faults. |
| AI-generated material adopted | The analysis and tables in `docs/m3/basis-paths-trends.md` and `docs/m3/fault-seeding.md`; the test `test_equal_sized_later_group_does_not_replace_the_first` (commit `d8140f8`, branch `test/basis-paths-trends`). |
| Modifications made | |
| Verification performed | V(G) checked three ways (hand, mccabe 0.7.0, radon 6.0.1 with its counting rules read from the radon source); test inputs traced through the code to confirm the paths; each fault run against the full suite and the file restored with `git checkout` (git status empty afterwards); F5 seeded again to show the new test fails with `(3, 4) == (1, 2)`; 329 tests pass on the real code. |

### Entry M3-5: .mailmap and the VA-07 checklist (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Unify each member's git identities for the SCM evidence and GQM, and prepare the timed fresh-install checklist for the paired team (NFR-08). |
| Prompt / activity summary | Asked to map every author identity in `git log --all` to one canonical name and email per person, and for a checklist that follows the README steps with times per step and the 15-minute target. |
| AI-generated material adopted | `.mailmap` (commit `6749f08`, branch `chore/mailmap`); `docs/m3/fresh-install-va07.md` (the session results are filled in by the tester and observer). |
| Modifications made | |
| Verification performed | `git shortlog -sne --all` before (6 identities) and after (exactly 3 people) and `git check-mailmap` on each old identity; checklist steps compared with `README.md` on `dev`. |

### Entry M3-6: GQM programme, data to date (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Define the goal, questions and metrics and collect the real data for defect containment (Q1), maintainability per baseline (Q2) and process (Q3). |
| Prompt / activity summary | Asked to check the CAPA counts against the M2 report, measure Pylint, radon, coverage and LOC in git worktrees of each baseline, measure the frontend on `dev`, and fetch PRs and reviews from the GitHub REST API without a token. |
| AI-generated material adopted | `docs/m3/gqm.md`: tables, measurement commands and the draft interpretations. |
| Modifications made | |
| Verification performed | Every number comes from a command run on 3 Dec 2026 (listed in the appendix); CAPA sources checked against Table XXIV of the SE431 M2 report; `m1-baseline` confirmed to hold only placeholders; worktrees removed afterwards. |

### Entry M3-7: SQAP sections 1 to 4 (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Write SQAP sections 1–4 following the IEEE 730-2014 outline of the SE431 M1 report (Table III), specific to Auralis. |
| Prompt / activity summary | Asked for purpose and scope, definitions, references, organisation and independence with the M3 leads, product risk (R1–R14 plus R15 and R16), tools with real versions, standards and conventions, and the M3 schedule, leaving sections 5–7 to Muhammad Hamid Quyyum. |
| AI-generated material adopted | `docs/m3/sqap.md` sections 1–4 and the headings of sections 5–7. |
| Modifications made | |
| Verification performed | Tool versions taken from `pip show` and `npm ls`; risks and statuses checked against SE431 M2 Table XXIII; CAPA ownership counts re-checked against Table XXIV and corrected in a follow-up commit; to be reviewed by Muhammad Hamid Quyyum in the pull request. |

### Entry M3-8: Design integrity, deviations and RF-2 evidence (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Bring the SE423 deviation table up to M3 (D-01 to D-13), locate the three patterns in the current code, and present the RF-2 before/after evidence. |
| Prompt / activity summary | Asked to take D-01 to D-11 from the SE423 M2 report, add D-12 and D-13, give each pattern's file:line on `dev`, and use the recorded RF-2 measurements. |
| AI-generated material adopted | `docs/m3/design-integrity.md`. |
| Modifications made | |
| Verification performed | File:line references checked with grep on `dev` at `b77452f`; layering rules checked by searching the imports of `services/`, `domain/` and `api/`; deviation texts compared with Table IV of the SE423 M2 report. |

### Entry M3-9: Demo script (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Plan the 8-minute final demo with each member showing their own module, timings, preparation steps and one likely Q&A question per member. |
| Prompt / activity summary | Asked for a timed script: Abubakar (Glucose, Trends, health dot, CI), Uzair (Meals), Hamid (Lab reports with the template fallback and a 409), with the parts for unmerged pages marked to confirm. |
| AI-generated material adopted | `docs/m3/demo-script.md`. |
| Modifications made | |
| Verification performed | Claims about existing code checked in the code (e.g. SHA-256 file hash and the UNIQUE constraint for 409); the parts for Meals and Lab reports are marked "to confirm when their pages are merged"; to be rehearsed with a stopwatch. |

### Entry M3-10: RF-1 schema refactoring, food-search timing test and static-analysis run SA-8 (responsible: Ahmad Uzair Shah)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), Claude Opus 5.5 |
| Purpose | RF-1 (CA-08): remove the R0801 duplicate fields between `FoodOut`/`TrendReportOut` and the domain dataclasses. VA-04: automate the NFR-02 food-search timing check. SA-8: run and triage the M3 static analysis (Pylint app and tests, ESLint). |
| Prompt / activity summary | Asked to record before/after Pylint, R0801 and line counts, refactor without changing any JSON response or test, write a TestClient timing test (20 searches, median < 300 ms, max < 1000 ms) on a file-backed seeded SQLite database, and run SA-8 on the RF-1 branch with every finding triaged and compared with SA-7. |
| AI-generated material adopted | `backend/app/api/schema_fields.py` and the `FoodOut`/`TrendReportOut` changes (commit `50799ac`); `backend/tests/test_food_search_performance.py` (commit `c8d92c3`); `docs/m3/static-analysis-sa8.md`. |
| Modifications made | |
| Verification performed | RF-1: 346 tests pass unedited, coverage 100%, `pylint app` 9.98 → 10.00 with 0 R0801; raw responses of 13 requests (including `tz_offset_minutes` 0/300/−480 and `/openapi.json`) captured before and after and compared with `fc /b`, no differences. Timing test run with `pytest -s` (median 2.56 ms, max 12.90 ms); full suite 347 passed. SA-8 numbers taken from the commands listed in the document; the extra `--enable=all` run was compared with `dev` in a temporary worktree. |


### Entry M3-11: CA-07 boundary tests, task B3 (responsible: Ahmad Uzair Shah)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Close CA-07 (risk R11): automate the three boundary cases left untested at M2. |
| Prompt / activity summary | Asked for task B3 as test-only commits: TC-RA-11 (a 255-character name ending in `.pdf` is accepted), TC-WB-01 (`create_db_engine` with a non-SQLite URL passes no SQLite `connect_args`, with `sqlalchemy.create_engine` monkeypatched) and TC-GL-02 (a non-numeric glucose value gives 422 on `value_mg_dl`). |
| AI-generated material adopted | Tests in `backend/tests/test_report_upload.py`, `test_session.py` and `test_glucose_api.py` (commits `e9e6ef5`, `bd0861e`, `7f02558`); branch `test/ca-07-boundaries`, PR #30. |
| Modifications made | |
| Verification performed | The tests check existing behaviour, so they passed when written; each commit is labelled test-only. They pass in the full suite at `97f2a9f` (347 passed, 100% coverage, both Pylint runs 10.00/10). PR approved and merged by Muhammad Abubakar under the `dev` ruleset (merge `e516abf`). |

### Entry M3-12: Meals page, task A3 (responsible: Ahmad Uzair Shah)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Build the M3 Meals page on the A1 setup: food autocomplete with a 200 ms debounce, portion stepper 0.5–3 in steps of 0.5, meal type, live total and Save, 7-day daily totals chart, and a meal impact list with a "High after meal" badge. |
| Prompt / activity summary | Asked for task A3 test-first, with pure logic in `src/lib/meals.ts` and typed endpoint functions in `src/api/meals.ts`, in four test → feat pairs (portion stepper, food search, live total and save, chart and impact list). |
| AI-generated material adopted | `frontend/src/lib/meals.ts`, `frontend/src/api/meals.ts`, `frontend/src/pages/MealsPage.tsx` and their tests (commits `7082913` to `f704027`); branch `feature/frontend-meals`, PR #31. |
| Modifications made | |
| Verification performed | Each test commit failed before its feat commit (re-run in the M3 audit: `7082913` 3 failed, `87f97f2` 13 failed, `f9d6911` 19 failed; the next feat commits pass). At `fe1d203` all 174 frontend tests pass (re-run in the audit). The audit found that `df547ee` changed three tests' input method inside the feat commit (AU-01). PR approved and merged by Muhammad Abubakar (merge `11639c7`). |

### Entry M3-13: DF-SYS-01, daily totals by the patient's local day (responsible: Ahmad Uzair Shah)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Fix DF-SYS-01, found in system testing on 4 Dec: `GET /api/meals/daily-totals` grouped meals by UTC day, so the Meals chart showed some meals on the wrong local day. |
| Prompt / activity summary | Asked for test → fix pairs on both sides: an optional `tz_offset_minutes` query parameter (−720..840, default 0, 422 on that field when out of range) used by `MealService.daily_totals`, and the frontend sending `-new Date().getTimezoneOffset()`. |
| AI-generated material adopted | `backend/tests/test_meal_local_day.py`, the changes to `api/meals.py` and `services/meal_service.py`, and the changes to `frontend/src/api/meals.ts` and its test (commits `ead7c1a`, `9bf6a9c`, `81c12bb`, `fe1d203`); branch `fix/meals-daily-totals-local-day`, PR #32. |
| Modifications made | |
| Verification performed | `ead7c1a`: 11 failed, 335 passed; `9bf6a9c`: 346 passed. `81c12bb`: 2 failed; `fe1d203`: 174 passed. `pylint app` 9.98/10 at `8049d73` (SA-8; the 2 × R0801 were removed later by RF-1). Meals page re-checked in the browser and the screenshot retaken. PR approved and merged by Muhammad Abubakar (merge `8049d73`). |

### Entry M3-14: Final risk register (responsible: Ahmad Uzair Shah)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Write the final risk register for M1 to M3 (`docs/m3/risk-register.md`) with an evaluation of whether each mitigation worked. |
| Prompt / activity summary | Asked to take R1–R14 from the SE431 M1 and M2 reports, add R15 (frontend–API contract drift) and R16 (demo-day failure), give P, I, priority, mitigation, owner, M1/M2/M3 status, M3 evidence and residual risk, and mark items that depend on Hamid's unmerged work as pending. Every number to come from the repository, GitHub or the PDFs. |
| AI-generated material adopted | `docs/m3/risk-register.md`. |
| Modifications made | |
| Verification performed | M1 and M2 ratings checked against the text extracted from the two PDFs (Table V and Table XXIII). Commit counts from `git shortlog`; PR bases from the GitHub API; test names checked with `grep` and run in the suite (347 passed at `97f2a9f`); fault-seeding figures from `fault-seeding.md`. |

### Entry M3-15: Process audit and CAPA closure (responsible: Ahmad Uzair Shah)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Audit the M3 process against `docs/m3/sqap.md` and the guidelines, and record the status of every CAPA item (`docs/m3/audit-capa.md`). |
| Prompt / activity summary | Asked to sample at least 3 test → feat pairs per member, check non-author approvals on every M3 PR with the GitHub REST API (no token, at most 60 requests), check the CI gates, the AI log and the records in `docs/`, raise nonconformities AU-n (including `df547ee` and any PR without a non-author approval), and list CA-01 to CA-20, DF-VA07-n, DF-SYS-01, DF-VA06-n and AU-n with status. |
| AI-generated material adopted | `docs/m3/audit-capa.md`. |
| Modifications made | |
| Verification performed | 9 sampled test commits re-run in a temporary git worktree (Vitest or pytest) and seen failing, and their next commits seen passing. The three original `87f97f2` tests re-run against `df547ee` (3 timeouts), which confirmed AU-01. 16 GitHub API requests (the last refused with 403); approvals, bases and times copied from the responses. Every CAPA hash checked with `git log -1`. |

### Entry M3-16: Final architecture document (responsible: Ahmad Uzair Shah)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Write the final SE423 architecture record (`docs/m3/architecture.md`): component and class diagrams of `dev`, the dependency rule, where the three patterns live, and the changes since M2. |
| Prompt / activity summary | Asked for Mermaid diagrams (frontend pages → `api/*.ts` → REST routers → services → domain ← infrastructure, and the backend classes including `api/trends.py` and `api/schema_fields.py`), pattern locations as file:line, and a changes-since-M2 list with RF-3, RF-4 and D-12 marked pending Hamid's PR. |
| AI-generated material adopted | `docs/m3/architecture.md`. |
| Modifications made | |
| Verification performed | Class, method and line numbers taken from `grep -n` on `97f2a9f`; the dependency-rule checks re-run with `grep` (only the four `DEFAULT_PATIENT_ID` imports, D-08); constructor dependencies checked in the source. |
