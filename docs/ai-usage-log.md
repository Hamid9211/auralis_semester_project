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
| Modifications made | While building the Glucose form, the shared A1 component `ui/Input.tsx` was changed to pass a `ref` to the input for React 19 (commit `61f1c3a`, PR #24). The review comment on PR #23 ("Looks fine add comment for better knowing", Muhammad Hamid Quyyum) was not followed by a commit; the PR was merged 9 s after the approval. (drafted from the repository record on 6 Dec 2026; confirmed by Muhammad Abubakar) |
| Verification performed | Each test commit was run and seen failing before it was committed; before every other commit `npm run lint`, `npm test -- --run`, `npm run build` and the backend pytest passed (51 frontend tests; 328 backend tests). `npm ci` checked from the lockfile. Git history searched for secret patterns before the gitleaks job was added (no findings, no allowlist). CI green on GitHub (backend, frontend, gitleaks); PR reviewed and merged by another member. |

### Entry M3-2: Glucose and Trends pages, task A2 (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Build the Glucose page (logging form in at most 4 interactions, client checks, server field errors, readings list with delete and date filter) and the Trends page (period toggle, time in range and counts, Recharts chart with level colours and reference lines at 70 and 180, finding cards). |
| Prompt / activity summary | Asked for task A2 against the API contract, in ten commits (five test → feat pairs), with pure logic in `src/lib/`, an NFR-05 test that counts user interactions, and a chart test that really renders the SVG in jsdom. |
| AI-generated material adopted | `src/lib/glucose.ts`, `src/lib/trends.ts`, `src/api/glucose.ts`, `src/api/trends.ts`, `src/components/glucose/ReadingForm.tsx`, `ReadingsList.tsx`, `src/components/trends/TrendChart.tsx`, `src/pages/GlucosePage.tsx`, `TrendsPage.tsx`, `src/test/apiMock.ts`, the tests, and the `recharts` dependency; branch `feature/frontend-glucose-trends`, PR #24. |
| Modifications made | No changes found in the repository after generation; the output was reviewed and approved unchanged by Muhammad Hamid Quyyum in PR #24 ("Looks good"). (drafted from the repository record on 6 Dec 2026; confirmed by Muhammad Abubakar) |
| Verification performed | Every test commit seen failing first; all gates passed before every other commit; 110 frontend tests, 95.29% statement coverage; date logic also run with TZ set to UTC, America/New_York and Asia/Karachi; both pages checked by hand against the running backend; PR reviewed and merged by another member. |

### Entry M3-3: RF-2, move /trends into its own router (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Refactor the low-cohesion `api/glucose.py` by moving `GET /trends` into `api/trends.py` (D-13), and record before/after evidence for SE423. |
| Prompt / activity summary | Asked to measure the file before the change, move the endpoint without changing URL, response, behaviour or tests, register the router additively in `main.py`, and measure again. |
| AI-generated material adopted | `backend/app/api/trends.py`, the edit to `api/glucose.py`, two added lines in `main.py` (commit `a08369a`, PR #25); the before/after notes used in `docs/m3/design-integrity.md` §3. |
| Modifications made | No changes found in the repository after generation; the output was reviewed and approved unchanged by Muhammad Hamid Quyyum in PR #25. (drafted from the repository record on 6 Dec 2026; confirmed by Muhammad Abubakar) |
| Verification performed | Same 328 tests before and after, 100% statement coverage, Pylint 9.98 (app) and 10.00 (tests and both files); the OpenAPI definition of `/api/trends` compared before and after (only the tag changed); PR reviewed and merged by another member. |

### Entry M3-4: Basis paths and fault seeding, VA-05 (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | White-box analysis of `classify` and both trend detectors (CFGs, V(G) by hand and by tool, basis paths mapped to tests), fault seeding with six planted faults, and a test for the surviving fault. |
| Prompt / activity summary | Asked for the CFGs as node/edge lists, V(G) by hand and with `radon cc -s` with the difference explained, the uncovered paths shown before any test was written, six faults seeded one at a time and reverted, and tests only for uncovered paths or surviving faults. |
| AI-generated material adopted | The analysis and tables in `docs/m3/basis-paths-trends.md` and `docs/m3/fault-seeding.md`; the test `test_equal_sized_later_group_does_not_replace_the_first` (commit `d8140f8`, branch `test/basis-paths-trends`). |
| Modifications made | No changes found in the repository after generation; the test was approved by Muhammad Hamid Quyyum in PR #26 and the two records in PR #28. (drafted from the repository record on 6 Dec 2026; confirmed by Muhammad Abubakar) |
| Verification performed | V(G) checked three ways (hand, mccabe 0.7.0, radon 6.0.1 with its counting rules read from the radon source); test inputs traced through the code to confirm the paths; each fault run against the full suite and the file restored with `git checkout` (git status empty afterwards); F5 seeded again to show the new test fails with `(3, 4) == (1, 2)`; 329 tests pass on the real code. |

### Entry M3-5: .mailmap and the VA-07 checklist (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Unify each member's git identities for the SCM evidence and GQM, and prepare the timed fresh-install checklist for the paired team (NFR-08). |
| Prompt / activity summary | Asked to map every author identity in `git log --all` to one canonical name and email per person, and for a checklist that follows the README steps with times per step and the 15-minute target. |
| AI-generated material adopted | `.mailmap` (commit `6749f08`, branch `chore/mailmap`); `docs/m3/fresh-install-va07.md` (the session results are filled in by the tester and observer). |
| Modifications made | `.mailmap`: no change by Abubakar after `6749f08` (the missing no-reply line for Uzair was added later by Hamid, PR #45). VA-07 record: the first version (`fc19f8c`) named an AI agent (Claude Code) as tester; `2260701` added Zain Jamshed's reported runs; `479181d` recorded VA-07 as Zain's runs and kept the agent run as a pre-check note; `b8524fe` removed that note. An AI-log entry for the pre-check and README fix was added (`5a9c9cb`) and then deleted (`958ff97`). All in PR #29, approved by Muhammad Hamid Quyyum. (drafted from the repository record on 6 Dec 2026; confirmed by Muhammad Abubakar) |
| Verification performed | `git shortlog -sne --all` before (6 identities) and after (exactly 3 people) and `git check-mailmap` on each old identity; checklist steps compared with `README.md` on `dev`. |

### Entry M3-6: GQM programme, data to date (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Define the goal, questions and metrics and collect the real data for defect containment (Q1), maintainability per baseline (Q2) and process (Q3). |
| Prompt / activity summary | Asked to check the CAPA counts against the M2 report, measure Pylint, radon, coverage and LOC in git worktrees of each baseline, measure the frontend on `dev`, and fetch PRs and reviews from the GitHub REST API without a token. |
| AI-generated material adopted | `docs/m3/gqm.md`: tables, measurement commands and the draft interpretations. |
| Modifications made | No changes found in the repository after generation (`65536ec`); the output was reviewed and approved unchanged by Muhammad Hamid Quyyum in PR #28. (drafted from the repository record on 6 Dec 2026; confirmed by Muhammad Abubakar) |
| Verification performed | Every number comes from a command run on 3 Dec 2026 (listed in the appendix); CAPA sources checked against Table XXIV of the SE431 M2 report; `m1-baseline` confirmed to hold only placeholders; worktrees removed afterwards. |

### Entry M3-7: SQAP sections 1 to 4 (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Write SQAP sections 1–4 following the IEEE 730-2014 outline of the SE431 M1 report (Table III), specific to Auralis. |
| Prompt / activity summary | Asked for purpose and scope, definitions, references, organisation and independence with the M3 leads, product risk (R1–R14 plus R15 and R16), tools with real versions, standards and conventions, and the M3 schedule, leaving sections 5–7 to Muhammad Hamid Quyyum. |
| AI-generated material adopted | `docs/m3/sqap.md` sections 1–4 and the headings of sections 5–7. |
| Modifications made | Corrected the CAPA ownership counts in §4.1 to "5 of 19 (CA-02, CA-03, CA-04, CA-07, CA-08), against 13 owned by Muhammad Hamid Quyyum and 1 (CA-18) by Muhammad Abubakar" (commit `e7b0289`, after `b44667b`). Reviewed and approved by Muhammad Hamid Quyyum in PR #28. (drafted from the repository record on 6 Dec 2026; confirmed by Muhammad Abubakar) |
| Verification performed | Tool versions taken from `pip show` and `npm ls`; risks and statuses checked against SE431 M2 Table XXIII; CAPA ownership counts re-checked against Table XXIV and corrected in a follow-up commit; to be reviewed by Muhammad Hamid Quyyum in the pull request. |

### Entry M3-8: Design integrity, deviations and RF-2 evidence (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Bring the SE423 deviation table up to M3 (D-01 to D-13), locate the three patterns in the current code, and present the RF-2 before/after evidence. |
| Prompt / activity summary | Asked to take D-01 to D-11 from the SE423 M2 report, add D-12 and D-13, give each pattern's file:line on `dev`, and use the recorded RF-2 measurements. |
| AI-generated material adopted | `docs/m3/design-integrity.md`. |
| Modifications made | No changes found in the repository after generation (`71ebce4`); the output was reviewed and approved unchanged by Muhammad Hamid Quyyum in PR #28. (drafted from the repository record on 6 Dec 2026; confirmed by Muhammad Abubakar) |
| Verification performed | File:line references checked with grep on `dev` at `b77452f`; layering rules checked by searching the imports of `services/`, `domain/` and `api/`; deviation texts compared with Table IV of the SE423 M2 report. |

### Entry M3-9: Demo script (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Plan the 8-minute final demo with each member showing their own module, timings, preparation steps and one likely Q&A question per member. |
| Prompt / activity summary | Asked for a timed script: Abubakar (Glucose, Trends, health dot, CI), Uzair (Meals), Hamid (Lab reports with the template fallback and a 409), with the parts for unmerged pages marked to confirm. |
| AI-generated material adopted | `docs/m3/demo-script.md`. |
| Modifications made | No changes found in the repository after generation (`3728193`); the output was reviewed and approved unchanged by Muhammad Hamid Quyyum in PR #28. (drafted from the repository record on 6 Dec 2026; confirmed by Muhammad Abubakar) |
| Verification performed | Claims about existing code checked in the code (e.g. SHA-256 file hash and the UNIQUE constraint for 409); the parts for Meals and Lab reports are marked "to confirm when their pages are merged"; to be rehearsed with a stopwatch. |

### Entry M3-10: RF-1 schema refactoring, food-search timing test and static-analysis run SA-8 (responsible: Ahmad Uzair Shah)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), Claude Opus 5.5 |
| Purpose | RF-1 (CA-08): remove the R0801 duplicate fields between `FoodOut`/`TrendReportOut` and the domain dataclasses. VA-04: automate the NFR-02 food-search timing check. SA-8: run and triage the M3 static analysis (Pylint app and tests, ESLint). |
| Prompt / activity summary | Asked to record before/after Pylint, R0801 and line counts, refactor without changing any JSON response or test, write a TestClient timing test (20 searches, median < 300 ms, max < 1000 ms) on a file-backed seeded SQLite database, and run SA-8 on the RF-1 branch with every finding triaged and compared with SA-7. |
| AI-generated material adopted | `backend/app/api/schema_fields.py` and the `FoodOut`/`TrendReportOut` changes (commit `50799ac`); `backend/tests/test_food_search_performance.py` (commit `c8d92c3`); `docs/m3/static-analysis-sa8.md`. |
| Modifications made | No changes found in the repository after generation (`50799ac` in PR #33, `c8d92c3` in PR #34, `9f558d8` in PR #35); RF-1 and the timing test were approved unchanged by Muhammad Abubakar (PRs #33, #34), and SA-8 by Muhammad Hamid Quyyum in PR #35 ("looks good to me"). (drafted from the repository record on 6 Dec 2026; confirmed by Ahmad Uzair Shah) |
| Verification performed | RF-1: 346 tests pass unedited, coverage 100%, `pylint app` 9.98 → 10.00 with 0 R0801; raw responses of 13 requests (including `tz_offset_minutes` 0/300/−480 and `/openapi.json`) captured before and after and compared with `fc /b`, no differences. Timing test run with `pytest -s` (median 2.56 ms, max 12.90 ms); full suite 347 passed. SA-8 numbers taken from the commands listed in the document; the extra `--enable=all` run was compared with `dev` in a temporary worktree. |


### Entry M3-11: CA-07 boundary tests, task B3 (responsible: Ahmad Uzair Shah)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Close CA-07 (risk R11): automate the three boundary cases left untested at M2. |
| Prompt / activity summary | Asked for task B3 as test-only commits: TC-RA-11 (a 255-character name ending in `.pdf` is accepted), TC-WB-01 (`create_db_engine` with a non-SQLite URL passes no SQLite `connect_args`, with `sqlalchemy.create_engine` monkeypatched) and TC-GL-02 (a non-numeric glucose value gives 422 on `value_mg_dl`). |
| AI-generated material adopted | Tests in `backend/tests/test_report_upload.py`, `test_session.py` and `test_glucose_api.py` (commits `e9e6ef5`, `bd0861e`, `7f02558`); branch `test/ca-07-boundaries`, PR #30. |
| Modifications made | No changes found in the repository after generation (`e9e6ef5`, `bd0861e`, `7f02558`); the tests were reviewed and approved unchanged by Muhammad Abubakar in PR #30. (drafted from the repository record on 6 Dec 2026; confirmed by Ahmad Uzair Shah) |
| Verification performed | The tests check existing behaviour, so they passed when written; each commit is labelled test-only. They pass in the full suite at `97f2a9f` (347 passed, 100% coverage, both Pylint runs 10.00/10). PR approved and merged by Muhammad Abubakar under the `dev` ruleset (merge `e516abf`). |

### Entry M3-12: Meals page, task A3 (responsible: Ahmad Uzair Shah)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Build the M3 Meals page on the A1 setup: food autocomplete with a 200 ms debounce, portion stepper 0.5–3 in steps of 0.5, meal type, live total and Save, 7-day daily totals chart, and a meal impact list with a "High after meal" badge. |
| Prompt / activity summary | Asked for task A3 test-first, with pure logic in `src/lib/meals.ts` and typed endpoint functions in `src/api/meals.ts`, in four test → feat pairs (portion stepper, food search, live total and save, chart and impact list). |
| AI-generated material adopted | `frontend/src/lib/meals.ts`, `frontend/src/api/meals.ts`, `frontend/src/pages/MealsPage.tsx` and their tests (commits `7082913` to `f704027`); branch `feature/frontend-meals`, PR #31. |
| Modifications made | In the `feat:` commit `df547ee` the input of three tests from `87f97f2` was changed from `userEvent.type` to `fireEvent.change` (assertions unchanged), recorded as audit finding AU-01. `api/meals.ts` was changed later for DF-SYS-01 (`fe1d203`, PR #32, entry M3-13). Approved by Muhammad Abubakar in PR #31. (drafted from the repository record on 6 Dec 2026; confirmed by Ahmad Uzair Shah) |
| Verification performed | Each test commit failed before its feat commit (re-run in the M3 audit: `7082913` 3 failed, `87f97f2` 13 failed, `f9d6911` 19 failed; the next feat commits pass). At `fe1d203` all 174 frontend tests pass (re-run in the audit). The audit found that `df547ee` changed three tests' input method inside the feat commit (AU-01). PR approved and merged by Muhammad Abubakar (merge `11639c7`). |

### Entry M3-13: DF-SYS-01, daily totals by the patient's local day (responsible: Ahmad Uzair Shah)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Fix DF-SYS-01, found in system testing on 4 Dec: `GET /api/meals/daily-totals` grouped meals by UTC day, so the Meals chart showed some meals on the wrong local day. |
| Prompt / activity summary | Asked for test → fix pairs on both sides: an optional `tz_offset_minutes` query parameter (−720..840, default 0, 422 on that field when out of range) used by `MealService.daily_totals`, and the frontend sending `-new Date().getTimezoneOffset()`. |
| AI-generated material adopted | `backend/tests/test_meal_local_day.py`, the changes to `api/meals.py` and `services/meal_service.py`, and the changes to `frontend/src/api/meals.ts` and its test (commits `ead7c1a`, `9bf6a9c`, `81c12bb`, `fe1d203`); branch `fix/meals-daily-totals-local-day`, PR #32. |
| Modifications made | No changes found in the repository after generation (`ead7c1a`, `9bf6a9c`, `81c12bb`, `fe1d203`); the output was reviewed and approved unchanged by Muhammad Abubakar in PR #32. (drafted from the repository record on 6 Dec 2026; confirmed by Ahmad Uzair Shah) |
| Verification performed | `ead7c1a`: 11 failed, 335 passed; `9bf6a9c`: 346 passed. `81c12bb`: 2 failed; `fe1d203`: 174 passed. `pylint app` 9.98/10 at `8049d73` (SA-8; the 2 × R0801 were removed later by RF-1). Meals page re-checked in the browser and the screenshot retaken. PR approved and merged by Muhammad Abubakar (merge `8049d73`). |

### Entry M3-14: Final risk register (responsible: Ahmad Uzair Shah)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Write the final risk register for M1 to M3 (`docs/m3/risk-register.md`) with an evaluation of whether each mitigation worked. |
| Prompt / activity summary | Asked to take R1–R14 from the SE431 M1 and M2 reports, add R15 (frontend–API contract drift) and R16 (demo-day failure), give P, I, priority, mitigation, owner, M1/M2/M3 status, M3 evidence and residual risk, and mark items that depend on Hamid's unmerged work as pending. Every number to come from the repository, GitHub or the PDFs. |
| AI-generated material adopted | `docs/m3/risk-register.md`. |
| Modifications made | No change by Uzair found after generation (`a994b62`); approved by Muhammad Hamid Quyyum in PR #35 ("looks good to me"). The 6 Dec update to the final build was made by Hamid on `docs/m3-final-docs` (`e9e180d`). (drafted from the repository record on 6 Dec 2026; confirmed by Ahmad Uzair Shah) |
| Verification performed | M1 and M2 ratings checked against the text extracted from the two PDFs (Table V and Table XXIII). Commit counts from `git shortlog`; PR bases from the GitHub API; test names checked with `grep` and run in the suite (347 passed at `97f2a9f`); fault-seeding figures from `fault-seeding.md`. |

### Entry M3-15: Process audit and CAPA closure (responsible: Ahmad Uzair Shah)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Audit the M3 process against `docs/m3/sqap.md` and the guidelines, and record the status of every CAPA item (`docs/m3/audit-capa.md`). |
| Prompt / activity summary | Asked to sample at least 3 test → feat pairs per member, check non-author approvals on every M3 PR with the GitHub REST API (no token, at most 60 requests), check the CI gates, the AI log and the records in `docs/`, raise nonconformities AU-n (including `df547ee` and any PR without a non-author approval), and list CA-01 to CA-20, DF-VA07-n, DF-SYS-01, DF-VA06-n and AU-n with status. |
| AI-generated material adopted | `docs/m3/audit-capa.md`. |
| Modifications made | No change by Uzair found after generation (`0a6e841`); approved by Muhammad Hamid Quyyum in PR #35 ("looks good to me"). The 6 Dec data update was made by Hamid on `docs/m3-final-docs` (`65eb6a9`), with the items about Hamid's own work left for Uzair to verify. (drafted from the repository record on 6 Dec 2026; confirmed by Ahmad Uzair Shah) |
| Verification performed | 9 sampled test commits re-run in a temporary git worktree (Vitest or pytest) and seen failing, and their next commits seen passing. The three original `87f97f2` tests re-run against `df547ee` (3 timeouts), which confirmed AU-01. 16 GitHub API requests (the last refused with 403); approvals, bases and times copied from the responses. Every CAPA hash checked with `git log -1`. |

### Entry M3-16: Final architecture document (responsible: Ahmad Uzair Shah)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Write the final SE423 architecture record (`docs/m3/architecture.md`): component and class diagrams of `dev`, the dependency rule, where the three patterns live, and the changes since M2. |
| Prompt / activity summary | Asked for Mermaid diagrams (frontend pages → `api/*.ts` → REST routers → services → domain ← infrastructure, and the backend classes including `api/trends.py` and `api/schema_fields.py`), pattern locations as file:line, and a changes-since-M2 list with RF-3, RF-4 and D-12 marked pending Hamid's PR. |
| AI-generated material adopted | `docs/m3/architecture.md`. |
| Modifications made | No change by Uzair found after generation (`f75cb2a`); approved by Muhammad Hamid Quyyum in PR #35 ("looks good to me"). The 6 Dec update to the final build was made by Hamid on `docs/m3-final-docs` (`7a67e79`). (drafted from the repository record on 6 Dec 2026; confirmed by Ahmad Uzair Shah) |
| Verification performed | Class, method and line numbers taken from `grep -n` on `97f2a9f`; the dependency-rule checks re-run with `grep` (only the four `DEFAULT_PATIENT_ID` imports, D-08); constructor dependencies checked in the source. |

### Entry M3-17: CA-10, bounded upload queue (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Close CA-10 (INS-01 D-01, risk R13): limit the report upload queue and refuse uploads with 503 when it is full. |
| Prompt / activity summary | Asked for `MAX_QUEUED_REPORTS` in the frozen `Settings`, a `QueueFullError` mapped to 503 with code `queue_full`, and the room check, insert and queue put under the existing lock; test commit first, run and shown failing. |
| AI-generated material adopted | `tests/test_report_queue_limit.py`, config tests (`3e0a7c6`); `core/config.py`, `core/exceptions.py`, `api/error_handlers.py`, `services/report_service.py`, `main.py`, `.env.example` (`350ca3c`); PR #37. |
| Modifications made | None; adopted as generated after review. |
| Verification performed | Test commit failed (ImportError `QueueFullError`, 2 config tests); after the fix 354 tests passed, 100% statement and branch coverage, `pylint app` and tests 10.00/10; frontend lint, tests and build passed. |

### Entry M3-18: RF-4 and CA-13, patient id dependency and report ownership (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Remove deviation D-08 (API importing infrastructure) with RF-4, then close CA-13 (INS-01 D-05, risk R14) and complete D-12. |
| Prompt / activity summary | Asked to move `DEFAULT_PATIENT_ID` to `core`, add `current_patient_id()` and use it in every router (import and dependency lines only in the other members' routers), record before/after evidence, then add ownership tests and the check in `get_report`. |
| AI-generated material adopted | `core/patient.py`, `api/dependencies.py`, router changes (`a7bc87b`); ownership tests (`dcdb508`); `get_report(patient_id, report_id)` (`b00d9ed`); PR #38. |
| Modifications made | None; adopted as generated after review. |
| Verification performed | `grep` before: 4 `api/` modules imported `app.infrastructure`; after: none; 347 tests before and after with no test edited; Pylint 10.00/10 before and after. CA-13 tests failed (13 failed, 339 passed), then 352 passed with 100% coverage. |

### Entry M3-19: RF-3, UploadValidator (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | SE423 refactoring RF-3: move the upload checks out of `ReportService` into their own class. |
| Prompt / activity summary | Asked for an `UploadValidator` in `services/`, injected through the constructor with a default so no test changes, wired in `main.py`, with radon, line-count and Pylint measurements before and after. |
| AI-generated material adopted | `services/upload_validator.py`, changes to `services/report_service.py` and `main.py` (`78d40d3`); PR #39. |
| Modifications made | None; adopted as generated after review. |
| Verification performed | `radon cc -s`: `_validate` B (9) removed; `report_service.py` 230 → 207 lines, average A (2.28) → A (1.88); 347 tests before and after with no test edited; `pylint app` 10.00/10. |

### Entry M3-20: CA-20 and the CI dependency pin (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Close CA-20 (SA-8 F-09): remove the dead `unsubscriptable-object` suppression; investigate the CI failure found while checking it. |
| Prompt / activity summary | Asked to show `pylint app --enable=useless-suppression` before and after, push, and check CI on Python 3.12. The CI tests step failed; the cause was reproduced in a fresh Python 3.12 venv and fixed with a version pin. |
| AI-generated material adopted | `models.py` change (`10ee27f`, PR #40); `opentelemetry-api<1.46` in `requirements.txt` (`aea81ba`, PR #36). |
| Modifications made | None; adopted as generated after review. |
| Verification performed | I0021 at `models.py:8` before, no messages after; CI Pylint steps passed on Python 3.12 (no E1136). Fresh 3.12 venv: 59 tests failed with opentelemetry-api 1.46.0, 351 passed with 1.45.2; with the pin 347 passed. |

### Entry M3-21: Three more lab report layouts, risk R3 (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Reduce risk R3 (lab values misread from other layouts) with three more parser fixtures. |
| Prompt / activity summary | No anonymised real reports were available, so asked for three synthetic PDFs generated with PyMuPDF (table, inline "Name: value unit (range)", two-column with header and footer) and tests with the real expected values; fix any layout that fails. |
| AI-generated material adopted | `tests/fixtures/make_layout_samples.py`, three PDFs, `tests/test_lab_layouts.py` (`c3d3fca`); parser gap change in `services/lab_value_parser.py` (`a01d6ed`); PR #41. |
| Modifications made | None; adopted as generated after review. |
| Verification performed | Table layout failed (2 failed, 349 passed): PyMuPDF puts each cell on its own line; after the fix 351 passed, 100% coverage, Pylint 10.00/10; existing parser tests unchanged and passing. |

### Entry M3-22: Lab reports page, task A4 (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Build the Lab reports page: upload with client checks, list with status badges and polling, detail with values, explanation tag and error messages. |
| Prompt / activity summary | Asked for test → feat pairs in Vitest, pure logic in `src/lib/reports.ts`, reuse of the shared client, hooks and UI components, and real timers in the polling tests through an interval prop; then screenshots of every page state from a local build. |
| AI-generated material adopted | `pages/ReportsPage.tsx`, `api/reports.ts`, `lib/reports.ts` and their tests (`d474a27` to `a1cc8e2`); PR #42; screenshots in `project-files/m3-screenshots/`. |
| Modifications made | None; adopted as generated after review. |
| Verification performed | Each test commit failed first (6, 18 and 18 failing tests); after each feat commit lint, all frontend tests and the build passed (230 tests at the end); `ReportsPage.test.tsx` repeated 3 times to rule out timing flakiness; frontend coverage 95.36% statements. |

### Entry M3-23: Validation runs VA-02, VA-03 and VA-04 (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Run the validation activities VA-02 (LLM failure), VA-03 (100 concurrent uploads) and VA-04 (≈ 5 MiB report under 30 s). |
| Prompt / activity summary | Asked to run the API with an invalid key, a 1 s timeout and Groq unreachable, to repeat the concurrency tests 3 times, and to time 3 uploads of a valid PDF just under 5 MiB; record times and responses and stop all servers. |
| AI-generated material adopted | Measurement scripts (kept outside the repository) and the results in `docs/m3/test-execution.md` §5. |
| Modifications made | None; adopted as generated after review. |
| Verification performed | VA-02: 3 of 3 runs done with a template explanation and 4 values; VA-03: 3 of 3 runs pass; VA-04: 0.127 s, 0.229 s and 0.156 s against 30 s; server logs kept with the commands. |

### Entry M3-24: Test execution and coverage report (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Write `docs/m3/test-execution.md`: every designed test case mapped to its automated test and actual result on the M3 build, coverage, validation results and defects. |
| Prompt / activity summary | Asked for TC-ID → requirement → test → result tables generated from the JUnit XML of the final run (not typed by hand), real coverage output, and VA and defect status by reference. |
| AI-generated material adopted | `docs/m3/test-execution.md`. |
| Modifications made | VA-06: chose to mark it pending rather than wait for the record. |
| Verification performed | Every listed test resolved in the JUnit output (no "Missing" rows); totals compared with the pytest and Vitest summaries of B0. |

### Entry M3-25: RTM v3 and SCM record (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Write `docs/m3/rtm-v3.md`: every FR and NFR with design element, code, tests, evidence and status; the SCM record. |
| Prompt / activity summary | Asked to extend RTM v2 to M3, read the rulesets and merge settings from the GitHub API, and list the M3 PRs, tags, `.mailmap` and merge policy. |
| AI-generated material adopted | `docs/m3/rtm-v3.md`. |
| Modifications made | Merge policy corrected: a non-author approves, and anyone (including the author) may then merge; self-merges after a non-author approval are not nonconformities. PR table fetched with my token after the public API was rate-limited (recorded in the document). |
| Verification performed | Code paths and test names checked with `grep` and the collected test list; rulesets read from the API; PR table from the GitHub API (state=all), fetched with the owner's token because the unauthenticated limit was exhausted; 21 PRs, every review and merger listed. |

### Entry M3-26: GQM m3-final column (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Fill the `m3-final` column of `docs/m3/gqm.md` (Abubakar's file) from the final measurements, with one sentence of interpretation per question. |
| Prompt / activity summary | Asked to fill only the empty column from `final-measurements.md` and add the interpretations, without changing other columns. |
| AI-generated material adopted | `m3-final` column and interpretation sentences in `docs/m3/gqm.md`. |
| Modifications made | None; adopted as generated after review. |
| Verification performed | Each value compared with the command output in `final-measurements.md`; `git diff` shows only the column and the sentences changed. |

### Entry M3-27: SQAP sections 5 to 7 and integration (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Write SQAP §5–7 following the IEEE 730-2014 outline of SE431 M1 (Table III) and check §1–4 against the final state. |
| Prompt / activity summary | Asked for product and process assurance, waivers and deviations (INS-02, VA-07 tester, synthetic layouts), task repetition, non-conformance, and records, each pointing to a real artifact; §5.2.3 and §6.5 not applicable with the M1 reasons. |
| AI-generated material adopted | `docs/m3/sqap.md` §5–7 and the listed fixes in §1–4. |
| Modifications made | Same merge-policy correction as M3-25 in §4.4 and §6; VA-06 marked pending. |
| Verification performed | Clause list compared with SE431 M1 Table III; every referenced file and PR checked to exist; numbers taken from `final-measurements.md`. |

### Entry M3-28: Final README (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Final M3 status in `README.md`: module status table, the Meals and Lab reports pages; setup steps kept from VA-07. |
| Prompt / activity summary | Asked to update only the status table and page descriptions, keep the setup steps corrected in VA-07, and remove the `git checkout dev` line (VA-07 follow-up). |
| AI-generated material adopted | `README.md` changes. |
| Modifications made | Same merge-policy wording as M3-25. |
| Verification performed | Setup steps compared with `fresh-install-va07.md` Run 2; links and commands checked. |

### Entry M3-29: DF-SYS-02 to DF-SYS-04, plain-text and complete LLM explanations; M3 documents on the final build (responsible: Muhammad Hamid Quyyum)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Fix DF-SYS-02 (found in system testing on 6 Dec 2026 with a real Groq key): the LLM explanation was shown with literal Markdown markers; then DF-SYS-03, found in its re-test: with gpt-oss models the explanation was cut off at the token limit and stored as complete; then DF-SYS-04, found in that re-test: the default model `llama-3.1-8b-instant` was retired by Groq, and its replacement `openai/gpt-oss-20b` still ran out of tokens at the default reasoning effort. Then (team decision, 6 Dec) bring all M3 documents up to the final build FINAL (`9515162`), including the files owned by Ahmad Uzair Shah and Muhammad Abubakar. |
| Prompt / activity summary | Asked for a test-first fix in the Groq adapter only: the system prompt asks for plain text, and a pure `to_plain_text` function strips emphasis, headings and bullets while keeping numbers, ranges, en dashes and blank lines; then the defect records and a re-test screenshot. For DF-SYS-03, asked to diagnose the cut-off (finish_reason and reasoning tokens of direct calls), then test-first: reject `finish_reason` "length" with `ExplanationError` so the template fallback is used, raise `MAX_TOKENS` to 1024, re-test with both gpt-oss models and retake the screenshots. For DF-SYS-04, asked to change the default model test-first, re-test with the default (temp copy without `GROQ_MODEL`); when that fell back to the template, measured 12 direct calls and, after the developer chose option 1, asked for `reasoning_effort="low"` for gpt-oss models only, test-first, with 3 re-test uploads. Final documents: asked to measure FINAL (backend, frontend, radon, LOC, dependency rule, pattern file:line, commit counts, PR data from the GitHub API), then update each document with numbers only from those commands, cited files or the VA-06 notes, add an update line in every file owned by someone else, and mark the audit items about Hamid's own work for the auditor to verify. |
| AI-generated material adopted | `tests/test_llm_plain_text.py` (`5311d57`); `infrastructure/groq_adapter.py` (`1adbdfe`); DF-SYS-02 rows in `test-execution.md`, `audit-capa.md` and `rtm-v3.md` (`433af67`); `tests/test_llm_cut_off.py` (`09fa6cf`); `groq_adapter.py` change (`3031d95`); DF-SYS-03 rows (`c32714f`); config tests (`799bdea`), default model (`6b00cbf`); `tests/test_llm_reasoning_effort.py` (`db6f268`), adapter change (`245582d`); DF-SYS-04 rows. Branch `docs/m3-final-docs`: `test-execution.md` (`2e26413`), `rtm-v3.md` (`c332413`), `gqm.md` final column (`b609b30`), `sqap.md` (`30e3074`), `audit-capa.md` (`65eb6a9`), `risk-register.md` (`e9e180d`), `architecture.md` (`7a67e79`), `design-integrity.md` (`7188793`), `demo-script.md` (`6c2fc38`), `README.md` (`cee870a`); the §2 tables regenerated from the JUnit XML of FINAL with `tc_map.py` (kept outside the repository). |
| Modifications made | Recorded decisions by the developer: DF-SYS-04 fixed with option 1 (`reasoning_effort="low"` added to the same defect, `db6f268` → `245582d`) after the first re-test failed; the DF-SYS-02/03 tests listed under FR-RA-04 instead of FR-RA-03 in `rtm-v3.md` (`433af67`, `c32714f`); the PR table fetched with the owner's token after the shared-IP rate limit (`rtm-v3.md` §3.3); NFR-05 recorded as V for glucose logging only. PR #47 reviewed and approved by Ahmad Uzair Shah ("Approved"); the final-document commits are reviewed in the docs PR. (drafted from the repository record on 6 Dec 2026; confirmed by Muhammad Hamid Quyyum) |
| Verification performed | Test commit failed at collection (`to_plain_text` missing); after the fix 382 passed (363 + 19), 100% statement and branch coverage, `pylint app` and tests 10.00/10. Re-test with the real key: report `done`, `llm`, no Markdown markers; Playwright check of the "Generated by AI" tag and no `**` on the page. DF-SYS-03: direct calls showed 2 of 3 ending with `finish_reason` "length"; the test commit had 3 failing tests (1 passing); after the fix 386 passed, 100% coverage, Pylint 10.00/10; re-test with `openai/gpt-oss-20b` and `openai/gpt-oss-120b`: both reports `done`, `llm`, complete, all 4 values, no Markdown. DF-SYS-04: test commits failed first (2 and 2 failing); the first re-test with the new default fell back to the template (cut off); 12 direct calls: default effort 4 of 6 cut off, low effort 6 of 6 complete; after the fix 392 passed, 100% coverage, Pylint 10.00/10; re-test 3 of 3 `done`, `llm`, complete. Final documents: every number taken from commands run on FINAL on 6 Dec (`final-measurements.md`, kept outside the repository) or from the GitHub API; the 52 test-case rows generated from JUnit XML (52 Pass, no row missing); file:line references rechecked with `grep -n` on FINAL; 5 of Hamid's test → fix pairs re-run in a temporary worktree; pytest with coverage and both Pylint runs passed before every commit. |

### Entry M3-30: VA-06 usability walkthrough record (responsible: Ahmad Uzair Shah; prepared by Muhammad Hamid Quyyum from Uzair's notes)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), model Claude Opus 5.5 |
| Purpose | Write the VA-06 usability walkthrough record (NFR-05) from the observer's notes, and update the rows that depend on it. |
| Prompt / activity summary | Asked to write `docs/m3/usability-va06.md` only from Uzair's walkthrough notes of 6 Dec 2026 (participant P1, tasks T1–T3, counting rule, quotes, ease ratings, final question), to use the exact UI labels from the code where the notes paraphrase them, and to add nothing the notes do not say; findings DF-VA06-1 to 3. When the SQAP wording of NFR-05 ("reading or meal in ≤ 4 interactions") conflicted with the meal task's 6 interactions, the developer decided to record NFR-05 as V for glucose logging with the meal count as a stated deviation. |
| AI-generated material adopted | `docs/m3/usability-va06.md`; the VA-06 rows in `audit-capa.md` (AU-07 closed, DF-VA06-1 to 3), `test-execution.md`, `rtm-v3.md` (NFR-05 V, 27 V) and `sqap.md` §5–7 (commit `6bea940`, branch `docs/m3-final-docs`). |
| Modifications made | The content comes only from Uzair's walkthrough notes. One recorded decision changed the result: NFR-05 is V for glucose logging, with the meal task's 6 interactions stated as a deviation from the SQAP wording (`usability-va06.md` §5, commit `6bea940`; team decision of 6 Dec 2026). (drafted from the repository record on 6 Dec 2026; confirmed by Ahmad Uzair Shah) |
| Verification performed | Every UI label checked in the code on FINAL and cited with file:line (`ReadingForm.tsx:83`, `:120`, `:125`; `lib/glucose.ts:17`, `:91`; `Layout.tsx:6`, `:8`; `MealsPage.tsx:98`, `:205`, `:369`, `:373`; `lib/meals.ts:9-12`); the error text "Glucose must be between 20 and 600 mg/dL." matches `lib/glucose.ts:91`; the counts, times, ratings and quotes compared line by line with the notes. |

### Entry M3-31: NFR-05 correction to partly verified (responsible: Muhammad Abubakar)

| Field | Entry |
|---|---|
| Tool used | Claude (Anthropic), via Claude Code, model Claude Opus 5.5 (`claude-opus-5-5`) |
| Purpose | Correct NFR-05 from V to P in all M3 documents, add DF-VA06-4 and align the VA-06 screenshot times, because the VA-06 meal task took 6 interactions against the target of 4. |
| Prompt / activity summary | Asked to find every NFR-05 and RTM-count statement in `docs/` and make them consistent with the VA-06 record; to use only data already in the repository documents and in the developer's instructions; and not to edit existing AI-log entries. |
| AI-generated material adopted | Commit `9416ade`: `docs/m3/rtm-v3.md` (NFR-05 P, counts 26 V, 1 P, 0 N, correction note on `32ae9a3`), `docs/m3/usability-va06.md` (§5 partly met, DF-VA06-4, screenshot times), `docs/m3/sqap.md` (§5.1.2, §5.1.3 VA-06 result, §6.3 NFR-05 scope row, §6.7), `docs/m3/test-execution.md` (VA-06 row, DF-VA06-4, §7). Commit `c33a6bb`: `docs/m3/audit-capa.md` (AU-07 note, DF-VA06-4, §5.4 summary), `docs/m3/gqm.md` (M1.2, M1.1b VA-06 count 4 and total 20, interpretation). |
| Modifications made | To be confirmed by Muhammad Abubakar after review. |
| Verification performed | `git grep` shows no remaining "27 V" or NFR-05 = V outside historical log entries (the remaining mentions are the correction notes); RTM counts recomputed from its rows (27 rows: 26 V, 1 P, 0 N; 19 FR, 8 NFR); GQM M1.1b total recomputed from its rows (4 + 4 + 9 + 1 + 1 + 1 = 20); `git diff --stat dev...HEAD` touches `docs/` only. |
