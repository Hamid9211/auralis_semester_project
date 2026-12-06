# RTM v3 and SCM record (Milestone 3)

Owner: Muhammad Hamid Quyyum. Reviewer: Ahmad Uzair Shah (SQAP §4.1). Build: FINAL (`9515162`), to be tagged m3-submission: `dev` after PR #47, 6 Dec 2026, re-measured in `test-execution.md`. History: the freeze build `1f96903` (5 Dec, after PRs #36 to #42) was released as `m3-final`; DF-SYS-02 to DF-SYS-04 were fixed after it (PR #47).

Sources: RTM v1 (SE431 M1), RTM v2 (SE431 M2, §VIII); test results from `test-execution.md`; code paths at FINAL (`9515162`).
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
| FR-RA-04 | LLM or template explanation | Factory Method `ExplanationGeneratorFactory`; Adapter `GroqExplanationAdapter`; `TemplateExplanationGenerator` fallback | `infrastructure/explanation_factory.py`, `groq_adapter.py`, `template_explanation.py`; explanation tag in `ReportsPage.tsx` | TC-RA-32; `test_explanation_factory.py`, `test_groq_adapter.py`; VA-02 (fault runs and real-key LLM runs: 3 of 3 `llm` with the default model `openai/gpt-oss-20b` after DF-SYS-04); DF-SYS-02: `test_llm_plain_text.py`: `test_bold_value_from_the_system_test_becomes_plain_text`, `test_bold_and_italic_markers_are_removed`, `test_heading_markers_are_removed`, `test_bullet_markers_are_removed`, `test_plain_text_is_unchanged`, `test_explain_returns_the_explanation_without_markdown`, `test_system_prompt_asks_for_plain_text_without_markdown`, `test_markers_only_reply_is_still_an_error`; DF-SYS-03: `test_llm_cut_off.py`: `test_cut_off_answer_is_an_explanation_error`, `test_complete_answer_is_returned_as_plain_text`, `test_request_allows_1024_tokens_for_reasoning_models`, `test_cut_off_llm_answer_ends_done_with_the_template`; DF-SYS-04: `test_config.py`: `test_default_groq_model_is_one_groq_still_serves`, `test_env_example_uses_the_served_groq_model`; `test_llm_reasoning_effort.py`: `test_gpt_oss_models_are_asked_for_low_reasoning_effort`, `test_other_models_get_no_reasoning_effort_parameter` | §2, §5 | V |
| FR-RA-05 | List the patient's reports | `list_reports`, `get_report(patient_id, report_id)` (CA-13) | `GET /api/reports`, `GET /api/reports/{id}`; `current_patient_id` (RF-4) | CA-13 tests; `test_list_reports_shows_all_reports_newest_first`; `ReportsPage.test.tsx` | §2, §3 | V |

## 2. Non-functional requirements

| Req. | Requirement | Design element / control | Tests and validation | Evidence | St. |
|---|---|---|---|---|---|
| NFR-01 | Classification correctness | reference ranges; `classify` | TC-RA-20 to 23, TC-TA-01, TC-ML-04; VA-05 boundary suite | §2; `basis-paths-trends.md` §7 | V |
| NFR-02 | Time limits (food search < 300 ms; 5 MB report < 30 s) | async workers; indexed search | `test_food_search_performance.py`; VA-04 (3 runs) | §2, §5 | V |
| NFR-03 | Fault tolerance | template fallback; worker boundary; restart recovery (CA-06); fallback failure (CA-14) | TC-RA-31, 32; VA-02 (3 fault runs: invalid key, 1 s timeout, unreachable; real-key runs of 6 Dec: every missing or cut-off LLM answer ended in the template); DF-SYS-03 tests (`test_llm_cut_off.py`, incl. `test_cut_off_llm_answer_ends_done_with_the_template`) | §2, §5 | V |
| NFR-04 | No duplicate or lost status | one lock; UNIQUE constraint; bounded queue (CA-10) | TC-RA-33; VA-03 (3 runs); CA-10 tests | §2, §5 | V |
| NFR-05 | Quick logging; errors next to the field | per-field 422 errors; `useFieldErrors`; autofocus forms | `GlucosePage.test.tsx`, `MealsPage.test.tsx`, `FormFields.test.tsx`; VA-06 walkthrough | VA-06: glucose reading in 3 interactions (T1); error shown under the field and understood (T3); meal logging took 6 interactions (T2), above the target of 4: DF-VA06-4. P until the meal flow is shortened and re-validated (`usability-va06.md` §5); `GlucosePage.test.tsx` | P |
| NFR-06 | Input validation; no secrets | Pydantic schemas; upload checks (client and server); no file name in the log (CA-12); `.env` git-ignored; gitleaks | TC-RA-05 to 14; `test_queued_log_has_the_report_id_but_not_the_file_name`; gitleaks job (V-09) | §2; CI | V |
| NFR-07 | Coverage ≥ 60%, Pylint ≥ 8 | CI gates | backend 100% statements (1342) and branches (140), 392 tests; `pylint app` 10.00/10, tests 10.00/10; frontend 95.36% statements, 230 tests (FINAL) | §4 | V |
| NFR-08 | Set up from the README in < 15 min | README; `.env.example` | VA-07 Run 2: about 11 minutes, no problems (tester Zain Jamshed) | `fresh-install-va07.md` | V |

Status counts: **26 V, 1 P, 0 N** of 27 (19 FR, 8 NFR). Since RTM v2 (M2): FR-TA-05 and NFR-02 moved from N to V; NFR-06 and NFR-08 from P to V; NFR-05 stays P (VA-06: the meal task took 6 interactions against the target of 4, DF-VA06-4).

Correction: the RTM released with the first `m3-submission` tag (`32ae9a3`) marked NFR-05 as V for glucose logging only, which did not match the SQAP wording "a reading or meal" (`sqap.md` §1); corrected here.

## 3. SCM record

### 3.1 Branch strategy

- `main`: released baselines only, updated by a release PR from `dev`; tags `m1-baseline`, `m2-baseline`, `m3-final`, `m3-submission`.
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

Findings: (1) **merge-commit-only is a team convention, not enforced**: the rulesets and the repository settings still allow squash and rebase; in practice all 25 merged M3 PRs were merged with a merge commit (§3.6). (2) the `frontend` and `gitleaks` jobs run on every PR but are **not required checks** (confirms AU-06). Both are recorded in `audit-capa.md` with a recommended preventive action: restrict allowed merge methods to "merge" and add `frontend` and `gitleaks (V-09)` as required checks.

### 3.3 Milestone 3 pull requests

Source: GitHub REST API `/repos/Hamid9211/auralis_semester_project/pulls?state=all&per_page=100`, and for each merged PR `/pulls/{n}`, `/pulls/{n}/reviews`, `/pulls/{n}/comments` and `/issues/{n}/comments`, 6 Dec 2026 (101 requests). Deviation from the plan: fetched with the repository owner's token (read-only GET), because the unauthenticated limit of 60 per hour is shared by the network's public IP and was used up by others within seconds. Reviews by `copilot-pull-request-reviewer[bot]` are not counted (it reported insufficient quota on every PR). Times are UTC.

| PR | Branch → base | Author | Approved by | Merged by | Created | First approval | Merged | Merge commit |
|---|---|---|---|---|---|---|---|---|
| #22 | `fix/m2-report-consistency` → `dev` | Mahotta | Hamid9211 | Hamid9211 | 11-22 12:47 | 11-22 12:51 | 11-22 12:51 | `32e28b3` |
| #23 | `feature/frontend-setup` → `dev` | Mahotta | Hamid9211 | Mahotta | 12-01 21:28 | 12-01 21:51 | 12-01 21:51 | `5228dc7` |
| #24 | `feature/frontend-glucose-trends` → `dev` | Mahotta | Hamid9211 | Hamid9211 | 12-01 22:41 | 12-02 17:30 | 12-02 17:30 | `13c4bc4` |
| #25 | `refactor/trends-router` → `dev` | Mahotta | Hamid9211 | Hamid9211 | 12-01 22:42 | 12-02 17:31 | 12-02 17:31 | `b77452f` |
| #26 | `test/basis-paths-trends` → `dev` | Mahotta | Hamid9211 | Hamid9211 | 12-02 20:55 | 12-03 14:39 | 12-03 14:39 | `28325d0` |
| #27 | `chore/mailmap` → `dev` | Mahotta | Hamid9211 | Hamid9211 | 12-02 20:55 | 12-03 14:38 | 12-03 14:38 | `01d02d1` |
| #28 | `docs/m3-abubakar` → `dev` | Mahotta | Hamid9211 | Hamid9211 | 12-02 20:55 | 12-03 14:37 | 12-03 14:37 | `eaee273` |
| #29 | `docs/va07-fresh-install` → `dev` | Mahotta | Hamid9211 | Hamid9211 | 12-03 15:39 | 12-03 17:38 | 12-03 17:38 | `26de004` |
| #30 | `test/ca-07-boundaries` → `dev` | Ahmaduzairshah12 | Mahotta | Mahotta | 12-03 21:18 | 12-03 21:20 | 12-03 21:20 | `e516abf` |
| #31 | `feature/frontend-meals` → `dev` | Ahmaduzairshah12 | Mahotta | Mahotta | 12-03 21:18 | 12-03 21:20 | 12-03 21:20 | `11639c7` |
| #32 | `fix/meals-daily-totals-local-day` → `dev` | Ahmaduzairshah12 | Mahotta | Mahotta | 12-03 21:54 | 12-03 21:58 | 12-03 21:59 | `8049d73` |
| #33 | `refactor/schema-duplicates` → `dev` | Ahmaduzairshah12 | Mahotta | Mahotta | 12-03 22:35 | 12-03 22:39 | 12-03 22:40 | `97f2a9f` |
| #34 | `test/perf-food-search` → `dev` | Ahmaduzairshah12 | Mahotta | Mahotta | 12-03 22:37 | 12-03 22:39 | 12-03 22:39 | `dee6d20` |
| #35 | `docs/m3-uzair` → `dev` | Ahmaduzairshah12 | Hamid9211 | Hamid9211 | 12-04 00:22 | 12-04 17:06 | 12-04 17:06 | `c2dc95e` |
| #36 | `fix/ci-pin-opentelemetry` → `dev` | Hamid9211 | Mahotta | Ahmaduzairshah12 | 12-04 20:10 | 12-04 20:34 | 12-04 21:15 | `19b7299` |
| #37 | `fix/ca-10-bounded-queue` → `dev` | Hamid9211 | Mahotta | Hamid9211 | 12-04 20:10 | 12-04 20:35 | 12-04 21:35 | `dfeb0b5` |
| #38 | `fix/ca-13-report-ownership` → `dev` | Hamid9211 | Mahotta | Hamid9211 | 12-04 20:10 | 12-04 20:36 | 12-04 21:26 | `16bbc3a` |
| #39 | `refactor/report-upload-validator` → `dev` | Hamid9211 | Mahotta | Hamid9211 | 12-04 20:10 | 12-04 20:36 | 12-04 21:26 | `8b9fb0b` |
| #40 | `fix/ca-20-dead-suppression` → `dev` | Hamid9211 | Ahmaduzairshah12 | Ahmaduzairshah12 | 12-04 20:10 | 12-04 21:28 | 12-04 21:29 | `65e799c` |
| #41 | `test/lab-layouts` → `dev` | Hamid9211 | Mahotta | Hamid9211 | 12-04 20:10 | 12-04 20:36 | 12-04 21:35 | `1f96903` |
| #42 | `feature/frontend-reports` → `dev` | Hamid9211 | Mahotta | Hamid9211 | 12-04 20:10 | 12-04 20:35 | 12-04 21:24 | `d6b3bc9` |
| #43 | `docs/m3-hamid` → `dev` | Hamid9211 | Ahmaduzairshah12 | Ahmaduzairshah12 | 12-04 22:30 | 12-05 01:08 | 12-05 01:08 | `98e39de` |
| #44 | `dev` → `main` | Hamid9211 | Ahmaduzairshah12 | Ahmaduzairshah12 | 12-05 23:25 | 12-05 23:27 | 12-05 23:27 | `8842625` |
| #45 | `docs/m3-closeout` → `dev` | Hamid9211 | Ahmaduzairshah12 | Ahmaduzairshah12 | 12-05 23:36 | 12-05 23:39 | 12-05 23:39 | `68bd90b` |
| #46 | `fix/df-sys-02-llm-markdown` → `dev` | Hamid9211 | – | not merged (closed) | 12-06 00:35 | – | – | – |
| #47 | `fix/df-sys-02-llm-markdown` → `dev` | Hamid9211 | Ahmaduzairshah12 | Ahmaduzairshah12 | 12-06 00:52 | 12-06 00:56 | 12-06 01:01 | `9515162` |

Totals: 26 PRs opened from #22 to #47; 25 merged (#44 into `main` as the M3 release, the rest into `dev`) and 1 closed without merging (#46, opened from the same branch as #47). 25 of 25 merged PRs were approved by a non-author before the merge; 25 of 25 were merged with a merge commit. Merged by their author after a non-author approval: #23, #37, #38, #39, #41, #42. Merged PRs by author: Hamid9211 11, Mahotta 8, Ahmaduzairshah12 6.

Review comments (every human review body and conversation comment; there were no inline review comments and no requested changes): #22 Hamid9211: "Approved looking fine"; #22 Hamid9211 (conversation): "Approved"; #23 Hamid9211: "Looks fine add comment for better knowing"; #24 Hamid9211: "Looks good"; #35 Hamid9211: "looks good to me"; #36 Ahmaduzairshah12 (conversation): "Ok"; #37 Ahmaduzairshah12 (conversation): "Ok"; #40 Ahmaduzairshah12: "Ok good"; #43 Ahmaduzairshah12: "Good"; #43 Ahmaduzairshah12 (conversation): "Good"; #44 Ahmaduzairshah12: "Approved"; #45 Ahmaduzairshah12: "Ok"; #47 Ahmaduzairshah12: "Approved".

### 3.4 Baselines (tags)

| Tag | Commit | Date | Meaning |
|---|---|---|---|
| `m1-baseline` | `8e3a680` | 11 Oct 2026 | Milestone 1 baseline |
| `m2-baseline` | `de90c79` | 22 Nov 2026 | Milestone 2 baseline |
| `m3-final` | `8842625` (annotated tag `f4e1753`) | 6 Dec 2026 | Frozen build of 6 Dec: release merge of PR #44 into `main` (freeze code `1f96903` plus the docs PR #43), before PR #47 |
| `m3-submission` | set on the release merge of FINAL into `main` (after the docs PR) | 6 Dec 2026 | Submitted build: FINAL (`9515162`) plus the final documents |

### 3.5 Identities

`.mailmap` (PR #27) maps each member's addresses to one identity, so `git shortlog -sne` counts each member once:

```
$ git shortlog -sne 9515162
   122  Muhammad Hamid Quyyum <hamidquyyum0@gmail.com>
    70  Muhammad Abubakar <mahottaabubakar@gmail.com>
    46  Ahmad Uzair Shah <ahmaaduzaaair@gmail.com>
```
(Counts on the `dev` history up to FINAL. The `main` history also contains older merge commits that are not on `dev`, so `git shortlog -sne m3-final` gives different totals: 106, 73, 45.)

Finding (5 Dec): Uzair's GitHub no-reply address was not in `.mailmap`, so his web merges were counted under a second identity. Fixed in PR #45 (`docs/m3-closeout`); since then every member appears once.

Commits per member since `m2-baseline` on FINAL: without merges, Muhammad Abubakar 42, Muhammad Hamid Quyyum 40, Ahmad Uzair Shah 23 (`git shortlog -sne --no-merges m2-baseline..9515162`, 105 commits); with merge commits, Hamid 60, Abubakar 48, Uzair 29 (137 commits). At the freeze (`1f96903`) the no-merge counts were 42, 17 and 23.

### 3.6 Merge policy

PRs are approved by a member other than the author and then merged by any member with "Create a merge commit"; no squash, no rebase, no force push; history is never rewritten after the 21 Nov 2026 clean-up recorded in M2 (CA-19). Evidence: `git log --merges --first-parent m2-baseline..9515162` lists 24 PR merge commits (#22–#43, #45, #47) and every one has two parents; the release merge of #44 on `main` (`8842625`) has the parents `de90c79` and `98e39de`. So no PR was squashed or rebased.

**Who merges.** Team rule: a member other than the author approves; after that any member may merge. In M3 the merges were done by Hamid9211, Mahotta and Ahmaduzairshah12 (§3.3).
