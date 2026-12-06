# RTM v3 and SCM record (Milestone 3)

Owner: Muhammad Hamid Quyyum. Reviewer: Ahmad Uzair Shah (SQAP §4.1). Build: `dev` at `1f96903` (frozen 5 Dec 2026, after PRs #36 to #42), measured in B0 (`test-execution.md`); tagged `m3-final` after the release merge.

Sources: RTM v1 (SE431 M1), RTM v2 (SE431 M2, §VIII); test results from `test-execution.md`; code paths at `1f96903`.
Status: **V** = implemented and verified by passing tests or a validation record on the M3 build; **P** = partly verified (reason given); **N** = not implemented (reason given).

## 1. Functional requirements

| Req. | Requirement | Design element | Code (`backend/app`, `frontend/src`) | Tests (backend `tests/`, frontend) | Evidence | St. |
|---|---|---|---|---|---|---|
| FR-GL-01 | Record a reading with context | M1 service + repository | `services/glucose_service.py` `log_reading`; `infrastructure/db/reading_repository.py`; `api/glucose.py` `POST /api/glucose`; `pages/GlucosePage.tsx` | TC-GL-04; `test_glucose_service.py`, `test_glucose_api.py`; `GlucosePage.test.tsx` | `test-execution.md` §2 | V |
| FR-GL-02 | Reject invalid value or date | domain rule + DB CHECK (defence in depth) | `glucose_service.py` (20–600 mg/dL, not in the future, UTC); `models.py` CHECK | TC-GL-01 to 03 (TC-GL-02 automated in M3, CA-07); `test_schema.py` | §2 | V |
| FR-GL-03 | List and filter readings | service query | `list_readings`; `GET /api/glucose`; `GlucosePage.tsx` date filter | `test_list_filters_by_inclusive_date_range`, `test_start_after_end_returns_422`; `GlucosePage.test.tsx` | §2 | V |
| FR-GL-04 | Delete a reading | service + repository | `delete_reading`; `DELETE /api/glucose/{id}` | TC-GL-05 | §2 | V |
| FR-TA-01 | Classify Low / In range / High | `classify` (domain) | `domain/trends.py` | TC-TA-01; basis paths C1–C3; fault seeding F1, F2 killed | §2; `basis-paths-trends.md`; `fault-seeding.md` | V |
| FR-TA-02 | Time in range | `TrendService` | `services/trend_service.py`; `GET /api/trends` | TC-TA-02 | §2 | V |
| FR-TA-03 | Post-meal high pattern | Strategy `PostMealHighDetector` | `services/trend_detectors.py` | TC-TA-03; basis paths P1–P2 | §2 | V |
| FR-TA-04 | Time-of-day low pattern | Strategy `TimeOfDayLowDetector` | `services/trend_detectors.py` | TC-TA-04; basis paths T1–T4 | §2 | V |
| FR-TA-05 | Chart with guidance | Trends page (Recharts) | `pages/TrendsPage.tsx`, `components/trends/TrendChart.tsx`, `lib/trends.ts` | `TrendsPage.test.tsx`, `lib/trends.test.ts` | §3 | V |
| FR-ML-01 | Food search | `MealService.search_foods`, `SqlFoodRepository` | `GET /api/foods`; `MealsPage.tsx` (200 ms debounce) | TC-ML-01; `MealsPage.test.tsx` | §2, §3 | V |
| FR-ML-02 | Log a meal, portions 0.5–3 | service rules + DB CHECK | `MealService.log_meal`; `POST /api/meals`; `lib/meals.ts` (`clampPortion`) | TC-ML-02, 03; `lib/meals.test.ts` | §2, §3 | V |
| FR-ML-03 | Meal totals | domain `Meal`, `MealItem` | `domain/meals.py` | TC-ML-04 | §2 | V |
| FR-ML-04 | Daily totals | `MealService.daily_totals` (local day, DF-SYS-01) | `GET /api/meals/daily-totals?tz_offset_minutes`; `api/meals.ts` `getDailyTotals` | `test_meal_local_day.py`; `frontend/src/api/meals.test.ts` | §2 (DF-SYS-01), §3 | V |
| FR-ML-05 | Link a meal to its after-meal reading | `MealService.meal_impact` (120 min) | `GET /api/meals/impact`; `MealsPage.tsx` | TC-ML-05 | §2 | V |
| FR-RA-01 | Upload a PDF ≤ 5 MiB | `UploadValidator` (RF-3), `ReportService.upload`; bounded queue (CA-10) | `services/upload_validator.py`; `services/report_service.py`; `POST /api/reports`; `pages/ReportsPage.tsx`, `lib/reports.ts` `validateUploadFile` | TC-RA-01 to 14; WB-VAL P1–P7; CA-10; `ReportsPage.test.tsx`, `lib/reports.test.ts` | §2, §3 | V |
| FR-RA-02 | Background processing and status | `ReportWorker` ×2, `asyncio.Queue` (bounded), one `asyncio.Lock` | `report_service.py`; `main.py` lifespan; polling in `ReportsPage.tsx` | TC-RA-30, 31; `test_report_processing.py`; polling tests in `ReportsPage.test.tsx` | §2, §3 | V |
| FR-RA-03 | Detect and classify 4 lab values | Adapter `PyMuPDFTextExtractor`; `LabValueParser` | `infrastructure/pymupdf_extractor.py`; `services/lab_value_parser.py` | TC-RA-20 to 25; WB-PARSE; R3 layouts (`test_lab_layouts.py`) | §2 | V |
| FR-RA-04 | LLM or template explanation | Factory Method `ExplanationGeneratorFactory`; Adapter `GroqExplanationAdapter`; `TemplateExplanationGenerator` fallback | `infrastructure/explanation_factory.py`, `groq_adapter.py`, `template_explanation.py`; explanation tag in `ReportsPage.tsx` | TC-RA-32; `test_explanation_factory.py`, `test_groq_adapter.py`; VA-02; DF-SYS-02: `test_llm_plain_text.py`: `test_bold_value_from_the_system_test_becomes_plain_text`, `test_bold_and_italic_markers_are_removed`, `test_heading_markers_are_removed`, `test_bullet_markers_are_removed`, `test_plain_text_is_unchanged`, `test_explain_returns_the_explanation_without_markdown`, `test_system_prompt_asks_for_plain_text_without_markdown`, `test_markers_only_reply_is_still_an_error`; DF-SYS-03: `test_llm_cut_off.py`: `test_cut_off_answer_is_an_explanation_error`, `test_complete_answer_is_returned_as_plain_text`, `test_request_allows_1024_tokens_for_reasoning_models`, `test_cut_off_llm_answer_ends_done_with_the_template`; DF-SYS-04: `test_config.py`: `test_default_groq_model_is_one_groq_still_serves`, `test_env_example_uses_the_served_groq_model`; `test_llm_reasoning_effort.py`: `test_gpt_oss_models_are_asked_for_low_reasoning_effort`, `test_other_models_get_no_reasoning_effort_parameter` | §2, §5 | V |
| FR-RA-05 | List the patient's reports | `list_reports`, `get_report(patient_id, report_id)` (CA-13) | `GET /api/reports`, `GET /api/reports/{id}`; `current_patient_id` (RF-4) | CA-13 tests; `test_list_reports_shows_all_reports_newest_first`; `ReportsPage.test.tsx` | §2, §3 | V |

## 2. Non-functional requirements

| Req. | Requirement | Design element / control | Tests and validation | Evidence | St. |
|---|---|---|---|---|---|
| NFR-01 | Classification correctness | reference ranges; `classify` | TC-RA-20 to 23, TC-TA-01, TC-ML-04; VA-05 boundary suite | §2; `basis-paths-trends.md` §7 | V |
| NFR-02 | Time limits (food search < 300 ms; 5 MB report < 30 s) | async workers; indexed search | `test_food_search_performance.py`; VA-04 (3 runs) | §2, §5 | V |
| NFR-03 | Fault tolerance | template fallback; worker boundary; restart recovery (CA-06); fallback failure (CA-14) | TC-RA-31, 32; VA-02 (3 runs: invalid key, 1 s timeout, unreachable) | §2, §5 | V |
| NFR-04 | No duplicate or lost status | one lock; UNIQUE constraint; bounded queue (CA-10) | TC-RA-33; VA-03 (3 runs); CA-10 tests | §2, §5 | V |
| NFR-05 | Quick logging; errors next to the field | per-field 422 errors; `useFieldErrors`; autofocus forms | `GlucosePage.test.tsx`, `MealsPage.test.tsx`, `FormFields.test.tsx`; VA-06 walkthrough | `usability-va06.md` (T1: 3 interactions; T3: error under the field, understood); `GlucosePage.test.tsx`. V covers glucose logging; the meal task took 6 interactions, recorded as a deviation (`usability-va06.md` §5) | V |
| NFR-06 | Input validation; no secrets | Pydantic schemas; upload checks (client and server); no file name in the log (CA-12); `.env` git-ignored; gitleaks | TC-RA-05 to 14; `test_queued_log_has_the_report_id_but_not_the_file_name`; gitleaks job (V-09) | §2; CI | V |
| NFR-07 | Coverage ≥ 60%, Pylint ≥ 8 | CI gates | backend 100% statements (1322) and branches (134); `pylint app` 10.00/10, tests 10.00/10; frontend 95.36% statements | §4 | V |
| NFR-08 | Set up from the README in < 15 min | README; `.env.example` | VA-07 Run 2: about 11 minutes, no problems (tester Zain Jamshed) | `fresh-install-va07.md` | V |

Status counts: **27 V, 0 P, 0 N** of 27 (19 FR, 8 NFR). NFR-05 moved from P to V on 6 Dec 2026 with the VA-06 record (`usability-va06.md`); its V covers glucose logging, and the meal task's 6 interactions are recorded there as a deviation from the SQAP wording. Compared with RTM v2 (M2): FR-TA-05 and NFR-02 moved from N to V, NFR-05, NFR-06 and NFR-08 from P to V.

## 3. SCM record

### 3.1 Branch strategy

- `main`: released baselines only, updated by a release PR from `dev`; tags `m1-baseline`, `m2-baseline`, `m3-final`.
- `dev`: integration branch; every change arrives by PR.
- Work branches from the latest `dev`: `feature/`, `fix/`, `refactor/`, `test/`, `docs/`, `chore/` (SQAP §4.4).

### 3.2 Rulesets as configured (read from the GitHub API on 5 Dec 2026)

| Setting | `dev` ("for dev") | `main` ("for main", default branch) |
|---|---|---|
| Enforcement | active, no bypass actors | active, no bypass actors |
| Deletion | blocked | blocked |
| Force push (non-fast-forward) | blocked | blocked |
| Pull request required | yes, 1 approval | yes, 1 approval |
| Required status checks | `backend` only | `backend` only |
| Allowed merge methods (ruleset) | merge, squash, rebase | merge, squash, rebase |
| Repository merge buttons | merge commit, squash and rebase all enabled | same |

Findings: (1) **merge-commit-only is a team convention, not enforced**: the rulesets and the repository settings still allow squash and rebase; in practice all 21 M3 PRs were merged with a merge commit (§3.6). (2) the `frontend` and `gitleaks` jobs run on every PR but are **not required checks** (confirms AU-06). Both are recorded in `audit-capa.md` with a recommended preventive action: restrict allowed merge methods to "merge" and add `frontend` and `gitleaks (V-09)` as required checks.

### 3.3 Milestone 3 pull requests

Source: GitHub REST API `/repos/Hamid9211/auralis_semester_project/pulls?state=all&per_page=100`, `/pulls/{n}/reviews` and `/pulls/{n}` for each merged PR, 5 Dec 2026 (43 requests). Deviation from the plan: fetched with the repository owner's token, because the unauthenticated limit (60 per hour, shared by the network) was exhausted. Reviews by `copilot-pull-request-reviewer[bot]` are not counted.

| PR | Branch → base | Author | Reviews (state) | Merged by | Merge commit |
|---|---|---|---|---|---|
| #22 | `fix/m2-report-consistency` → `dev` | Mahotta | Hamid9211 (approved) | Hamid9211 | `32e28b3` |
| #23 | `feature/frontend-setup` → `dev` | Mahotta | Hamid9211 (approved) | Mahotta | `5228dc7` |
| #24 | `feature/frontend-glucose-trends` → `dev` | Mahotta | Hamid9211 (approved) | Hamid9211 | `13c4bc4` |
| #25 | `refactor/trends-router` → `dev` | Mahotta | Hamid9211 (approved) | Hamid9211 | `b77452f` |
| #26 | `test/basis-paths-trends` → `dev` | Mahotta | Hamid9211 (approved) | Hamid9211 | `28325d0` |
| #27 | `chore/mailmap` → `dev` | Mahotta | Hamid9211 (approved) | Hamid9211 | `01d02d1` |
| #28 | `docs/m3-abubakar` → `dev` | Mahotta | Hamid9211 (approved) | Hamid9211 | `eaee273` |
| #29 | `docs/va07-fresh-install` → `dev` | Mahotta | Hamid9211 (approved) | Hamid9211 | `26de004` |
| #30 | `test/ca-07-boundaries` → `dev` | Ahmaduzairshah12 | Mahotta (approved) | Mahotta | `e516abf` |
| #31 | `feature/frontend-meals` → `dev` | Ahmaduzairshah12 | Mahotta (approved) | Mahotta | `11639c7` |
| #32 | `fix/meals-daily-totals-local-day` → `dev` | Ahmaduzairshah12 | Mahotta (approved) | Mahotta | `8049d73` |
| #33 | `refactor/schema-duplicates` → `dev` | Ahmaduzairshah12 | Mahotta (approved) | Mahotta | `97f2a9f` |
| #34 | `test/perf-food-search` → `dev` | Ahmaduzairshah12 | Mahotta (approved) | Mahotta | `dee6d20` |
| #35 | `docs/m3-uzair` → `dev` | Ahmaduzairshah12 | Hamid9211 (approved) | Hamid9211 | `c2dc95e` |
| #36 | `fix/ci-pin-opentelemetry` → `dev` | Hamid9211 | Mahotta (approved) | Ahmaduzairshah12 | `19b7299` |
| #37 | `fix/ca-10-bounded-queue` → `dev` | Hamid9211 | Mahotta (approved) | Hamid9211 | `dfeb0b5` |
| #38 | `fix/ca-13-report-ownership` → `dev` | Hamid9211 | Mahotta (approved) | Hamid9211 | `16bbc3a` |
| #39 | `refactor/report-upload-validator` → `dev` | Hamid9211 | Mahotta (approved) | Hamid9211 | `8b9fb0b` |
| #40 | `fix/ca-20-dead-suppression` → `dev` | Hamid9211 | Ahmaduzairshah12 (approved) | Ahmaduzairshah12 | `65e799c` |
| #41 | `test/lab-layouts` → `dev` | Hamid9211 | Mahotta (approved) | Hamid9211 | `1f96903` |
| #42 | `feature/frontend-reports` → `dev` | Hamid9211 | Mahotta (approved) | Hamid9211 | `d6b3bc9` |

Totals: 21 PRs in M3 (#22 to #42), all into `dev`, all merged; 21 of 21 approved by a non-author before merge; 21 of 21 merged with a merge commit. By author: Mahotta 8 (#22–#29), Ahmaduzairshah12 6 (#30–#35), Hamid9211 7 (#36–#42).

### 3.4 Baselines (tags)

| Tag | Commit | Date | Meaning |
|---|---|---|---|
| `m1-baseline` | `8e3a680` | 11 Oct 2026 | Milestone 1 baseline |
| `m2-baseline` | `de90c79` | 22 Nov 2026 | Milestone 2 baseline |
| `m3-final` | set on the release merge into `main` | 6 Dec 2026 | Milestone 3 final |

### 3.5 Identities

`.mailmap` (PR #27) maps each member's addresses to one identity, so `git shortlog -sne` counts each member once:

```
$ git shortlog -sne --all
    99  Muhammad Hamid Quyyum <hamidquyyum0@gmail.com>
    73  Muhammad Abubakar <mahottaabubakar@gmail.com>
    41  Ahmad Uzair Shah <ahmaaduzaaair@gmail.com>
     2  Ahmaduzairshah12 <151768891+Ahmaduzairshah12@users.noreply.github.com>
```
Finding: Uzair's GitHub no-reply address is not in `.mailmap`. Its 2 commits are the web merges of PRs #36 and #40, so the no-merge commit counts below are not affected; add the line `Ahmad Uzair Shah <ahmaaduzaaair@gmail.com> Ahmaduzairshah12 <151768891+Ahmaduzairshah12@users.noreply.github.com>` to `.mailmap` (owner: Abubakar). Fixed after `m3-final` on branch `docs/m3-closeout` (the line is now in `.mailmap`).

Commits per member since `m2-baseline` (no merges): Muhammad Abubakar 42, Ahmad Uzair Shah 23, Muhammad Hamid Quyyum 17 (`git shortlog -sne --no-merges m2-baseline..1f96903`); with merge commits: 48, 24 (+2 under the no-reply address), 37.

### 3.6 Merge policy

PRs are approved by a member other than the author and then merged by any member with "Create a merge commit"; no squash, no rebase, no force push; history is never rewritten after the 21 Nov 2026 clean-up recorded in M2 (CA-19). Evidence: `git log --merges --first-parent m2-baseline..1f96903` lists 21 PR merge commits and every one has two parents, so no PR was squashed or rebased.

**Who merges.** Team rule: a member other than the author approves; after that any member may merge. In M3 the merges were done by Hamid9211, Mahotta and Ahmaduzairshah12 (§3.3).
