# Final risk register (Milestones 1 to 3)

Owner: Ahmad Uzair Shah. Reviewer: Muhammad Abubakar (SQAP §4.1). Updated on 4 Dec 2026 against `origin/dev` at `97f2a9f` (after PR #33).

## 1. Sources and scale

- **M1** ratings: SE431 M1 report, Table V (R1–R7).
- **M2** ratings and statuses: SE431 M2 report, Table XXIII (R1–R14).
- **M3** evidence: this repository, the GitHub pull requests and the documents in `docs/m3/`.

Probability (P) and impact (I) are rated 1 (low) to 3 (high). Priority = P × I: 7–9 High, 4–6 Medium, 1–3 Low (same scale as M1 and M2).

The P and I columns for R1–R14 are the latest ratings from the reports (M2). They are not re-rated in M3: what M3 changes is the status, the residual risk and the evidence that the mitigation worked. R15 and R16 are new and are rated here by the register owner, with the reason given in §4.

Items that depend on work by Muhammad Hamid Quyyum that is not yet merged are marked **open, pending Hamid's PR**. At `97f2a9f` he has no M3 commits on `dev` (`git shortlog -sn --no-merges m2-baseline..origin/dev`), so B1 (CA-10), B2 (RF-4, CA-13), B4, RF-3, A4 and CA-20 are still open.

## 2. Register

| ID | Risk | M1 P/I/Pr | M2 P/I/Pr | Mitigation | Owner | M1 status | M2 status | M3 status | M3 evidence | Residual risk | Mitigation worked? |
|---|---|---|---|---|---|---|---|---|---|---|---|
| R1 | Groq LLM unavailable or rate-limited (product) | 2/3/6 Med | 2/3/6 Med | Adapter isolates the vendor; template fallback; 15 s timeout, 1 retry; fault-injection tests | Hamid | Open | Mitigated | Mitigated in tests; live check **open, pending Hamid's PR** (B4, VA-02) | `test_report_processing.py::test_llm_failure_falls_back_to_template_and_keeps_values`, `test_fallback_failure_marks_report_failed_with_a_clear_message`; `test_groq_adapter.py::test_groq_errors_become_explanation_error`; all pass at `97f2a9f` (347 passed) | Low | **Yes, in tests**: every injected Groq error ends in a template explanation. Not yet shown with a real timeout or bad key (B4) |
| R2 | Race in background report processing (product) | 2/3/6 Med | 2/3/6 Med | Writes only on the event loop under one `asyncio.Lock`; immutable `ReportJob`; UNIQUE file hash; stress tests | Hamid | Open | Mitigated | Mitigated | `test_report_processing.py::test_100_concurrent_uploads_of_one_file_store_it_once` and `test_100_concurrent_uploads_are_each_processed_exactly_once` pass at `97f2a9f`; INS-01 C1–C3 (M2). VA-03 repeat on `m3-final`: Hamid | Low | **Yes**: 0 duplicates and 0 lost jobs in 100-upload runs, in CI on every push |
| R3 | Lab values misread from other PDF layouts (product) | 3/2/6 Med | 3/2/6 Med | Label variants, plausibility check, values shown to the user; more real layouts as fixtures | Hamid | Open | Open | **Open, pending Hamid's PR** (three more real layouts) | `backend/tests/fixtures/` holds `sample_lab_report.pdf` and `no_text.pdf` only, i.e. one real layout | Medium | **Not yet shown**: one layout only |
| R4 | Wrong glucose classification or pattern rule (product) | 1/3/3 Low | 1/3/3 Low | Named constants; boundary tests; basis paths; fault seeding | Abubakar | Open | Mitigated | Mitigated | `basis-paths-trends.md` (VA-05); `fault-seeding.md`: 5 of 6 seeded faults killed, 6 of 6 after test `d8140f8` (PR #26); 69/70/180/181 boundary tests pass | Low | **Yes**: the suite kills every seeded fault in `classify` and both detectors. Note (SQAP §4.2): neither detector validates `min_count ≥ 1`; `main.py:104` uses the defaults, so no effect on the delivered system |
| R5 | Nutrition table incomplete or inaccurate, wrong meal totals (product) | 2/2/4 Med | 2/2/4 Med | Published source (USDA FoodData Central) in `nutrition_seed.py`; unit tests on totals; only foods in the table | Uzair | Open | Mitigated | Mitigated | Seed and totals tests pass (`test_meal_repositories.py::test_seed_values_are_never_negative`, `test_meal_service.py`); live total on the Meals page tested in `f9d6911` → `7dbf0da` (PR #31) | Low | **Yes**: totals are tested at the service and in the UI. The source values themselves are not independently re-checked in M3 |
| R6 | Integration failures between modules owned by different members (project) | 3/2/6 Med | 3/3/9 High | Shared core schema and errors; CI on every push; one typed API client in the frontend | Abubakar | Open | Mitigated | Mitigated for Glucose, Trends and Meals; Lab reports page **open, pending Hamid's PR** (A4) | Frontend merged: PR #23 (setup), #24 (Glucose, Trends), #31 (Meals). CI `frontend` job (`b190845`) runs lint, tests and build. 174 frontend tests at `fe1d203`. One integration defect occurred and was caught: DF-SYS-01 (see R15) | Medium until A4 is merged, then Low | **Partly**: CI caught nothing wrong in the merged pages, but DF-SYS-01 passed CI and was caught only by system testing; R15 was added for it |
| R7 | Schedule slippage due to FYP and other courses (project) | 3/3/9 High | 3/3/9 High | Gates G1 (2 Dec), G2 (5 Dec), tag `m3-final` (6 Dec); scope fixed | Uzair | Open | Occurred | **Occurred, then recovered** for A1–A3, B3, RF-1, RF-2; Hamid's tasks **open, pending Hamid's PR** | M2: frontend moved from M2 to M3. M3: G1 met (PR #23 merged 1 Dec 21:51 UTC = 2 Dec 02:51 PKT). By 4 Dec, PRs #23–#34 merged. Not merged at `97f2a9f`: A4, B1, B2, B4, RF-3 | Medium (G2 is Sat 5 Dec) | **Partly**: the gates got the frontend done in M3 as planned; whether the whole scope makes G2 is not yet known |
| R8 | Contribution history concentrated in one member (project, new in M2) | – | 3/2/6 Med | CA-05: own-account commits; reviews by non-authors; `.mailmap` | Hamid | – | Open | Open: re-measure on `m3-final` | `git shortlog -sne --all` with `.mailmap` (PR #27), 4 Dec: Abubakar 73, Hamid 69, Uzair 37. On `origin/dev` without merges: 57 / 56 / 34. M3 window `m2-baseline..origin/dev` without merges: Abubakar 42, Uzair 17, Hamid 0. M3 PRs: Abubakar 7 (#23–#29), Uzair 5 (#30–#34), Hamid 0 | Medium | **Partly**: the all-time totals are now even between Abubakar and Hamid and Uzair went from 17 commits (GQM M3.3, 3 Dec) to 34 on `origin/dev`, but M3 work so far comes from two members. The `m3-final` column of `gqm.md` decides |
| R9 | Reports stay pending after a server restart (new in M2) | – | 2/2/4 Med | CA-06: mark unfinished reports failed at start-up; accept re-upload | Hamid | – | Closed | Closed | `94b80f2` (PR #10); `test_reports_api.py::test_unfinished_reports_are_marked_failed_at_startup` and `test_report_upload.py::test_recover_interrupted_*` pass at `97f2a9f` | Low (the patient must upload the file again) | **Yes**: regression tests in CI on every push |
| R10 | Suppressed Pylint checks hide real errors (new in M2) | – | 1/2/2 Low | Suppress per file only, with a reason; review suppressions at M3 | Uzair | – | Mitigated | Mitigated; follow-up CA-20 **open, pending Hamid's PR** | SA-8 suppression review (`static-analysis-sa8.md`, SA-8d): 7 inline suppressions in `app/`, 6 still needed, 1 dead (`models.py:8`, F-09) → raised as CA-20 | Low | **Yes**: the planned review ran and found the one dead suppression (F-09) |
| R11 | Untested boundaries remain (new in M2) | – | 2/1/2 Low | Automate TC-RA-11, TC-WB-01, TC-GL-02 (non-numeric) | Uzair | – | Open | **Closed** | CA-07: `e9e6ef5`, `bd0861e`, `7f02558`, PR #30 (merge `e516abf`); tests `test_report_upload.py` (255-character name), `test_session.py::test_non_sqlite_url_gets_no_sqlite_connect_args`, `test_glucose_api.py::test_non_numeric_value_returns_422_on_that_field` | Low | **Yes**: the three boundaries run in CI. They passed when written (existing behaviour; test-only commits) |
| R12 | Pull request merged into the wrong branch (new in M2) | – | 2/2/4 Med | Rulesets on `main` and `dev`; reviewer checks the base branch (CA-09) | Hamid | – | Mitigated | Mitigated | GitHub API, 4 Dec: PRs #22–#34 all have base `dev`; no recurrence since PR #5 | Low | **Yes**: 0 wrong-base merges in 13 PRs |
| R13 | Upload queue has no maximum size (new in M2) | – | 2/2/4 Med | CA-10: bounded `asyncio.Queue`, HTTP 503 when full | Hamid | – | Open | **Open, pending Hamid's PR** (B1) | – | Medium | Not yet |
| R14 | A report can be read by ID without an ownership check (new in M2) | – | 1/3/3 Low | CA-13: `current_patient_id` dependency (RF-4), ownership check in `get_report` | Hamid | – | Open | **Open, pending Hamid's PR** (B2) | – | Low with one patient (D-12); High once there are several | Not yet |
| R15 | Frontend–API contract drift (new in M3) | – | – | One typed client (`src/api/client.ts`) and typed per-module API files; page tests on the documented response shapes; frontend CI job; system test of all pages on the final build; a backend change that alters a response is checked against the frontend | Uzair | – | – | Occurred once (DF-SYS-01), corrected | DF-SYS-01, found in system testing on 4 Dec: `GET /meals/daily-totals` grouped meals by UTC day, so in Pakistan (UTC+5) a meal eaten between local midnight and 05:00 was counted on the previous day, and "today" was the UTC date. Fixed test-first: `ead7c1a` → `9bf6a9c` (backend, optional `tz_offset_minutes`), `81c12bb` → `fe1d203` (frontend sends it); PR #32, merge `8049d73`. RF-1 (PR #33) checked the other way: 13 raw responses and `/openapi.json` byte-identical before and after (AI log M3-10) | Medium until RF-4/B2 (which change the routers) are merged and the pages are re-checked on `m3-final` | **Yes, once**: the contract gap was found before the demo, and both sides now have a test for the new parameter. It also showed that CI alone did not catch it |
| R16 | Demo-day failure: no network or invalid Groq key (new in M3) | – | – | Template fallback (`ExplanationGeneratorFactory.create_fallback`, `explanation_factory.py:32`); demo from a local build with SQLite; rehearse with `GROQ_API_KEY` unset (`demo-script.md`) | Hamid | – | – | Open; B4 and the rehearsal **open, pending Hamid's PR** | Fallback covered by the R1 tests; `demo-script.md` lists the fallback steps | Low once B4 and the rehearsal are done | Not yet shown on the demo machine |

## 3. Summary at `97f2a9f`

| Status | Risks |
|---|---|
| Closed | R9, R11 |
| Mitigated (evidence that it worked) | R2, R4, R5, R10, R12; R1 in tests |
| Occurred, corrected | R15 (DF-SYS-01) |
| Occurred, recovered in part | R7 |
| Open | R3, R6 (A4 only), R8, R13, R14, R16 |

Open, pending Hamid's PR: R1 (live check B4), R3, R6 (A4), R7 (his tasks), R10 follow-up (CA-20), R13 (CA-10), R14 (CA-13), R16.

## 4. Ratings for the new risks

| ID | P | I | Pr. | Reason |
|---|---|---|---|---|
| R15 | 3 | 2 | 6 Medium | P = 3: it happened once in M3 (DF-SYS-01) and three members write pages against one API. I = 2: wrong or missing data on a page, but no data is lost or stored wrongly |
| R16 | 2 | 3 | 6 Medium | P = 2: the demo runs locally, but the LLM needs the network and a valid key. I = 3: a failed demo affects both course grades on the day |

## 5. Changes since M2

- R11 closed by CA-07 (PR #30).
- R10: the planned suppression review was done in SA-8; the dead suppression is CA-20.
- R6: the frontend joined; its residual risk is carried by R15.
- R7: occurred in M2 and was recovered in M3 for the frontend.
- R15 and R16 added.
