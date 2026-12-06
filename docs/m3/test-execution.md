# Test execution and coverage report (Milestone 3)

Owner: Muhammad Hamid Quyyum. Reviewer: Muhammad Abubakar (SQAP §4.1).

**Build under test:** FINAL (`9515162`), to be tagged m3-submission: `dev` after PR #47 (6 Dec 2026). History: the freeze run on `1f96903` (5 Dec, G2; tagged `m3-final` on the release merge `8842625`) gave 363 backend and 230 frontend tests passing; DF-SYS-02 to DF-SYS-04 were then found in system testing and fixed (PR #47), and everything below was re-measured on FINAL.
**Environment:** Windows 11 Pro, Python 3.13.2 (`backend/.venv`), Node v23.10.0, npm 10.9.2. CI repeats the backend job on `ubuntu-latest` with Python 3.12.
**Commands:** `pytest --cov=app --cov-branch --junitxml=…` in `backend/`; `npm run coverage` and `npx vitest run --reporter=junit` in `frontend/`. The tables in §2 and §3 are generated from the two JUnit XML files of that run, not typed by hand: a row passes only if every listed test ran and passed, including every parametrised case.

## 1. Summary

| Suite | Tests | Passed | Failed | Skipped | Coverage |
|---|---|---|---|---|---|
| Backend (pytest) | 392 | 392 | 0 | 0 | 100% statements (1342 of 1342), 100% branches (140 of 140) |
| Frontend (Vitest) | 230 | 230 | 0 | 0 | 95.36% statements (658/690), 90.44% branches (388/429), 93.57% functions (233/249), 96.12% lines (596/620) |

Static analysis on the same build: `pylint app` 10.00/10, `pylint --recursive=y tests --rcfile=tests/.pylintrc` 10.00/10, `npm run lint` no findings, `npm run build` passes. `radon cc -a app`: average A (1.98) over 246 blocks.

Designed test cases (§2): 52 rows (49 designed and corrective-action rows, plus 3 DF-SYS regression rows), 52 Pass, 0 Fail, 0 not automated.

## 2. Designed test cases → automated tests (backend)

Test cases TC-GL, TC-TA, TC-ML, TC-RA and TC-WB come from the SE431 M2 test design (§V black-box, §VI white-box). WB-VAL, WB-PARSE and WB-STATUS are the M2 basis paths of `_validate` (now `UploadValidator` after RF-3), `LabValueParser.parse` and `status_for`. BP rows are the M3 basis paths of `basis-paths-trends.md`. "Cases run" counts every executed case of the listed tests (a parametrised test counts once per parameter set; TC-RA-20 to 23 share one parametrised test).


| TC-ID | Requirement | Automated test(s) (`backend/tests/`) | Cases run | Actual result |
|---|---|---|---|---|
| TC-GL-01 (19/20/21/599/600/601 mg/dL) | FR-GL-02 | `test_glucose_service.py::test_values_inside_the_range_are_accepted`<br>`test_glucose_service.py::test_values_outside_the_range_are_rejected`<br>`test_glucose_api.py::test_out_of_range_value_returns_422_on_that_field` | 12 | Pass |
| TC-GL-02 (CA-07) | FR-GL-02 | `test_glucose_api.py::test_non_numeric_value_returns_422_on_that_field`<br>`test_glucose_api.py::test_missing_value_returns_422` | 2 | Pass |
| TC-GL-03 | FR-GL-02 | `test_glucose_service.py::test_reading_dated_now_is_accepted`<br>`test_glucose_service.py::test_reading_in_the_future_is_rejected`<br>`test_glucose_api.py::test_future_reading_returns_422_invalid_reading` | 5 | Pass |
| TC-GL-04 | FR-GL-01 | `test_glucose_service.py::test_all_four_contexts_are_accepted`<br>`test_glucose_api.py::test_unknown_context_returns_422_on_that_field` | 5 | Pass |
| TC-GL-05 | FR-GL-04 | `test_glucose_service.py::test_delete_removes_the_reading`<br>`test_glucose_service.py::test_delete_unknown_reading_raises_not_found`<br>`test_glucose_api.py::test_delete_then_delete_again` | 3 | Pass |
| TC-TA-01 | FR-TA-01, NFR-01 | `test_glucose_classification.py::test_classification_boundaries` | 9 | Pass |
| TC-TA-02 | FR-TA-02 | `test_trend_service.py::test_allowed_periods`<br>`test_trend_service.py::test_other_periods_are_rejected`<br>`test_trend_service.py::test_no_readings_gives_no_percentage_instead_of_dividing_by_zero`<br>`test_trend_service.py::test_time_in_range_of_a_known_dataset`<br>`test_glucose_api.py::test_trends_period_must_be_7_14_or_30` | 11 | Pass |
| TC-TA-03 | FR-TA-03 | `test_trend_detectors.py::test_two_post_meal_highs_are_not_flagged`<br>`test_trend_detectors.py::test_three_post_meal_highs_are_flagged`<br>`test_trend_service.py::test_reading_exactly_7_days_old_is_inside_the_detection_window`<br>`test_trend_service.py::test_detectors_only_see_the_last_7_days_even_for_a_30_day_report` | 4 | Pass |
| TC-TA-04 | FR-TA-04 | `test_trend_detectors.py::test_one_low_is_not_flagged`<br>`test_trend_detectors.py::test_two_lows_179_minutes_apart_are_flagged`<br>`test_trend_detectors.py::test_two_lows_exactly_180_minutes_apart_are_flagged`<br>`test_trend_detectors.py::test_two_lows_181_minutes_apart_are_not_flagged` | 4 | Pass |
| TC-ML-01 | FR-ML-01 | `test_meal_service.py::test_empty_search_is_rejected`<br>`test_meal_service.py::test_search_finds_partial_matches_in_name_order`<br>`test_meal_service.py::test_search_without_match_gives_empty_list`<br>`test_meal_service.py::test_search_ignores_case_and_surrounding_spaces` | 6 | Pass |
| TC-ML-02 | FR-ML-02 | `test_meal_service.py::test_portions_inside_the_range_are_accepted`<br>`test_meal_service.py::test_portions_outside_the_range_are_rejected`<br>`test_meals_api.py::test_portion_outside_range_returns_422_on_that_field` | 11 | Pass |
| TC-ML-03 | FR-ML-02 | `test_meal_service.py::test_meal_without_foods_is_rejected`<br>`test_meal_service.py::test_unknown_food_is_rejected_and_nothing_is_stored`<br>`test_meals_api.py::test_meal_without_items_returns_422`<br>`test_meals_api.py::test_unknown_food_returns_422` | 4 | Pass |
| TC-ML-04 | FR-ML-03, NFR-01 | `test_meal_totals.py::test_meal_totals_are_the_sum_of_its_items`<br>`test_meal_totals.py::test_item_values_scale_with_portion`<br>`test_meal_totals.py::test_totals_are_rounded_once_not_per_item` | 6 | Pass |
| TC-ML-05 | FR-ML-05 | `test_meal_daily_and_impact.py::test_after_meal_reading_is_linked_up_to_120_minutes` | 4 | Pass |
| TC-RA-01 (smallest file) | FR-RA-01 | `test_report_upload.py::test_sizes_up_to_the_limit_are_accepted` | 3 | Pass |
| TC-RA-02 (5 MiB - 1) | FR-RA-01 | `test_report_upload.py::test_sizes_up_to_the_limit_are_accepted` | 3 | Pass |
| TC-RA-03 (exactly 5 MiB) | FR-RA-01 | `test_report_upload.py::test_sizes_up_to_the_limit_are_accepted` | 3 | Pass |
| TC-RA-04 | FR-RA-01 | `test_report_upload.py::test_one_byte_over_the_limit_is_rejected` | 1 | Pass |
| TC-RA-05 | FR-RA-01 | `test_report_upload.py::test_empty_file_is_rejected` | 1 | Pass |
| TC-RA-06 | FR-RA-01 | `test_report_upload.py::test_non_pdf_extensions_are_rejected` | 4 | Pass |
| TC-RA-07 | FR-RA-01 | `test_report_upload.py::test_uppercase_extension_is_accepted` | 1 | Pass |
| TC-RA-08 | NFR-06 | `test_report_upload.py::test_pdf_name_with_wrong_content_is_rejected` | 1 | Pass |
| TC-RA-09 | NFR-06 | `test_report_upload.py::test_missing_filename_is_rejected` | 3 | Pass |
| TC-RA-10 | NFR-06 | `test_report_upload.py::test_overlong_filename_is_rejected` | 1 | Pass |
| TC-RA-11 (CA-07) | NFR-06 | `test_report_upload.py::test_filename_of_exactly_the_maximum_length_is_accepted` | 1 | Pass |
| TC-RA-12 | FR-RA-01 | `test_reports_api.py::test_duplicate_upload_returns_409` | 1 | Pass |
| TC-RA-13 | NFR-06 | `test_reports_api.py::test_missing_file_field_returns_422_with_field_name` | 1 | Pass |
| TC-RA-14 (CA-15) | NFR-06 | `test_report_upload.py::test_name_with_nothing_before_the_extension_is_rejected`<br>`test_report_upload.py::test_one_character_name_is_accepted` | 4 | Pass |
| TC-RA-20 (HbA1c 3.9/4.0/5.6/5.7) | FR-RA-03, NFR-01 | `test_lab_value_parser.py::test_classification_at_range_boundaries` | 14 | Pass |
| TC-RA-21 (glucose 69/70/99/100) | FR-RA-03, NFR-01 | `test_lab_value_parser.py::test_classification_at_range_boundaries` | 14 | Pass |
| TC-RA-22 (LDL 99/100) | FR-RA-03, NFR-01 | `test_lab_value_parser.py::test_classification_at_range_boundaries` | 14 | Pass |
| TC-RA-23 (creatinine 0.5/0.6/1.3/1.4) | FR-RA-03, NFR-01 | `test_lab_value_parser.py::test_classification_at_range_boundaries` | 14 | Pass |
| TC-RA-24 | FR-RA-03 | `test_lab_value_parser.py::test_value_in_another_unit_is_ignored` | 1 | Pass |
| TC-RA-25 | FR-RA-03 | `test_lab_value_parser.py::test_detects_common_label_variants` | 8 | Pass |
| TC-RA-30 | FR-RA-02 | `test_report_processing.py::test_report_goes_pending_processing_done` | 1 | Pass |
| TC-RA-31 | FR-RA-02, NFR-03 | `test_report_processing.py::test_corrupt_pdf_is_marked_failed_with_reason` | 1 | Pass |
| TC-RA-32 | FR-RA-04, NFR-03 | `test_report_processing.py::test_llm_failure_falls_back_to_template_and_keeps_values` | 1 | Pass |
| TC-RA-33 | NFR-04 | `test_report_processing.py::test_100_concurrent_uploads_of_one_file_store_it_once` | 1 | Pass |
| TC-WB-01 (CA-07) | NFR-07 | `test_session.py::test_non_sqlite_url_gets_no_sqlite_connect_args`<br>`test_session.py::test_file_sqlite_url_gets_connect_args_but_no_static_pool` | 2 | Pass |
| WB-VAL P1-P7 (UploadValidator (RF-3)) | FR-RA-01, NFR-06 | `test_report_upload.py::test_uppercase_extension_is_accepted`<br>`test_report_upload.py::test_missing_filename_is_rejected`<br>`test_report_upload.py::test_overlong_filename_is_rejected`<br>`test_report_upload.py::test_non_pdf_extensions_are_rejected`<br>`test_report_upload.py::test_empty_file_is_rejected`<br>`test_report_upload.py::test_one_byte_over_the_limit_is_rejected`<br>`test_report_upload.py::test_pdf_name_with_wrong_content_is_rejected` | 12 | Pass |
| WB-PARSE P1-P4 | FR-RA-03 | `test_lab_value_parser.py::test_text_without_supported_values_gives_empty_list`<br>`test_lab_value_parser.py::test_label_case_does_not_matter`<br>`test_lab_value_parser.py::test_value_in_another_unit_is_ignored`<br>`test_lab_value_parser.py::test_first_plausible_value_is_used` | 4 | Pass |
| WB-STATUS P1-P3 | all (error mapping) | `test_error_handlers.py::test_domain_error_maps_to_status_and_body`<br>`test_error_handlers.py::test_subclass_inherits_parent_status`<br>`test_error_handlers.py::test_base_error_without_mapping_is_500` | 7 | Pass |
| BP C1-C3 (basis-paths-trends.md §2) | FR-TA-01 | `test_glucose_classification.py::test_classification_boundaries` | 9 | Pass |
| BP P1-P2 (§3) | FR-TA-03 | `test_trend_detectors.py::test_two_post_meal_highs_are_not_flagged`<br>`test_trend_detectors.py::test_three_post_meal_highs_are_flagged` | 2 | Pass |
| BP T1-T4 (§4) | FR-TA-04 | `test_trend_detectors.py::test_no_readings_gives_no_findings`<br>`test_trend_detectors.py::test_one_low_is_not_flagged`<br>`test_trend_detectors.py::test_two_lows_179_minutes_apart_are_flagged`<br>`test_trend_detectors.py::test_two_lows_181_minutes_apart_are_not_flagged` | 4 | Pass |
| DF-SYS-01 (regression) | FR-ML-04 | `test_meal_local_day.py::test_meal_after_local_midnight_counts_on_the_local_day`<br>`test_meal_local_day.py::test_today_is_the_local_date_for_a_positive_offset`<br>`test_meal_local_day.py::test_negative_offset_shifts_the_other_way`<br>`test_meal_local_day.py::test_api_passes_the_offset_to_the_service` | 4 | Pass |
| CA-10 | NFR-04, R13 | `test_report_queue_limit.py::test_upload_into_a_full_queue_raises_queue_full`<br>`test_report_queue_limit.py::test_refused_upload_stores_no_report`<br>`test_report_queue_limit.py::test_refused_reupload_keeps_the_failed_report`<br>`test_report_queue_limit.py::test_queue_full_error_is_an_auralis_error_mapped_to_503`<br>`test_report_queue_limit.py::test_full_queue_returns_503_and_stores_nothing`<br>`test_report_queue_limit.py::test_normal_upload_is_accepted_with_a_bounded_queue` | 6 | Pass |
| CA-13 | FR-RA-05, R14 | `test_report_upload.py::test_report_of_another_patient_is_not_found`<br>`test_report_upload.py::test_not_found_message_does_not_reveal_that_the_report_exists`<br>`test_reports_api.py::test_report_of_another_patient_returns_404`<br>`test_reports_api.py::test_list_shows_only_the_callers_reports` | 4 | Pass |
| R3 layouts (3 synthetic PDFs) | FR-RA-03, R3 | `test_lab_layouts.py::test_layout_gives_every_value_and_flag`<br>`test_lab_layouts.py::test_table_layout_does_not_read_the_reference_range_as_the_result` | 4 | Pass |
| DF-SYS-02 (regression) | FR-RA-04 | `test_llm_plain_text.py::test_bold_value_from_the_system_test_becomes_plain_text`<br>`test_llm_plain_text.py::test_bold_and_italic_markers_are_removed`<br>`test_llm_plain_text.py::test_heading_markers_are_removed`<br>`test_llm_plain_text.py::test_bullet_markers_are_removed`<br>`test_llm_plain_text.py::test_plain_text_is_unchanged`<br>`test_llm_plain_text.py::test_explain_returns_the_explanation_without_markdown`<br>`test_llm_plain_text.py::test_system_prompt_asks_for_plain_text_without_markdown`<br>`test_llm_plain_text.py::test_markers_only_reply_is_still_an_error` | 19 | Pass |
| DF-SYS-03 (regression) | FR-RA-04, NFR-03 | `test_llm_cut_off.py::test_cut_off_answer_is_an_explanation_error`<br>`test_llm_cut_off.py::test_complete_answer_is_returned_as_plain_text`<br>`test_llm_cut_off.py::test_request_allows_1024_tokens_for_reasoning_models`<br>`test_llm_cut_off.py::test_cut_off_llm_answer_ends_done_with_the_template` | 4 | Pass |
| DF-SYS-04 (regression) | FR-RA-04 | `test_config.py::test_default_groq_model_is_one_groq_still_serves`<br>`test_config.py::test_env_example_uses_the_served_groq_model`<br>`test_llm_reasoning_effort.py::test_gpt_oss_models_are_asked_for_low_reasoning_effort`<br>`test_llm_reasoning_effort.py::test_other_models_get_no_reasoning_effort_parameter` | 6 | Pass |

## 3. Frontend tests

Each member's page is tested with Vitest and React Testing Library against mocked API responses (risk R15). Requirement links are in `rtm-v3.md`.


| Test file (`frontend/`) | Tests | Passed | Actual result |
|---|---|---|---|
| `src/api/client.test.ts` | 11 | 11 | Pass |
| `src/api/meals.test.ts` | 2 | 2 | Pass |
| `src/components/HealthDot.test.tsx` | 6 | 6 | Pass |
| `src/components/ui/FormFields.test.tsx` | 3 | 3 | Pass |
| `src/hooks/useFieldErrors.test.ts` | 6 | 6 | Pass |
| `src/lib/apiError.test.ts` | 8 | 8 | Pass |
| `src/lib/fieldErrors.test.ts` | 7 | 7 | Pass |
| `src/lib/glucose.test.ts` | 27 | 27 | Pass |
| `src/lib/health.test.ts` | 10 | 10 | Pass |
| `src/lib/meals.test.ts` | 41 | 41 | Pass |
| `src/lib/reports.test.ts` | 34 | 34 | Pass |
| `src/lib/trends.test.ts` | 12 | 12 | Pass |
| `src/pages/GlucosePage.test.tsx` | 13 | 13 | Pass |
| `src/pages/MealsPage.test.tsx` | 21 | 21 | Pass |
| `src/pages/ReportsPage.test.tsx` | 22 | 22 | Pass |
| `src/pages/TrendsPage.test.tsx` | 7 | 7 | Pass |

## 4. Coverage

**Backend** (`pytest --cov=app --cov-branch`): every module at 100% statements and branches; total 1342 statements and 140 branches, 0 missed. The run prints 3 warnings: a `ResourceWarning` for unclosed SQLite connections in tests and a `StarletteDeprecationWarning` about `httpx` in the test client; neither affects a result.

**Frontend** (`npm run coverage`, v8):

| Scope | Statements | Branches | Functions | Lines |
|---|---|---|---|---|
| All files | 95.36% | 90.44% | 93.57% | 96.12% |
| `pages/ReportsPage.tsx` | 92.22% | 80.32% | 90% | 96.15% |
| `pages/MealsPage.tsx` | 93.37% | 91.02% | 93.93% | 93.02% |
| `pages/GlucosePage.tsx` | 92.85% | 84% | 92.3% | 97.29% |
| `pages/TrendsPage.tsx` | 95% | 86.36% | 100% | 100% |
| `components/trends/TrendChart.tsx` | 78.57% | 80% | 71.42% | 76.92% |

Not covered: `App.tsx`, `Layout.tsx` and `PagePlaceholder.tsx` (routing and layout shell, 0%; checked by the build and the manual walkthrough), and in `TrendChart.tsx` the empty-dot guard and the tooltip formatters (line 36, lines 91–92; jsdom has no layout, so Recharts never opens the tooltip). The 60% gate of NFR-07 applies to the backend; both suites are above it.

## 5. Validation activities

| ID | Requirement | What was done | Result | Record |
|---|---|---|---|---|
| VA-02 | NFR-03 | API with an invalid `GROQ_API_KEY`; with `LLM_TIMEOUT_SECONDS=1`; with Groq unreachable (dead HTTPS proxy). Upload `sample_lab_report.pdf`, poll to the end | Fault runs: 3 of 3 **done** with `explanation_source` "template" and 4 values: 0.921 s (401 Unauthorized), 0.597 s (401), 2.792 s (timeout after one retry). Real-key runs on 6 Dec (Groq, sample report, queued → done from the backend log): see the table below this one | this section; raw logs with the owner |
| VA-03 | NFR-04 | the two 100-concurrent-upload tests, 3 times | 3 of 3 runs pass; "processed exactly once" 0.04 s, 0.11 s, 0.07 s; "stored once" 0.01 s each | this section |
| VA-04 | NFR-02 | 3 valid PDFs of 5,238,784 bytes (99.92% of 5 MiB) containing the sample values, uploaded through the running API, timed until done | 0.127 s, 0.229 s, 0.156 s against the 30 s target: **pass**. LLM disabled (template); with a key the Groq call adds its latency, capped by `LLM_TIMEOUT_SECONDS` | this section |
| VA-05 | NFR-01 | basis paths and fault seeding of the trend code | see the records | `basis-paths-trends.md`, `fault-seeding.md` (Abubakar) |
| VA-06 | NFR-05 | usability walkthrough with one non-team participant (6 Dec 2026, observer Uzair) | T1 glucose reading: 3 interactions (target ≤ 4); T3 value 700: "Glucose must be between 20 and 600 mg/dL." shown under the field and understood; T2 meal: 6 interactions, above the target of 4 (DF-VA06-4); findings DF-VA06-1 to 4 | **NFR-05 partly met**: reading met, meal not met (`usability-va06.md` §5) |
| VA-07 | NFR-08 | fresh install from the README | Run 2: about 11 minutes, no problems | `fresh-install-va07.md` (Abubakar) |

VA-02 real-key runs (6 Dec 2026, a real Groq key, `sample_lab_report.pdf` with a new metadata title each time; time = queued → done in the backend log):

| Build (code) | Model | Report | Source | Time | Result |
|---|---|---|---|---|---|
| `dev` `68bd90b` | `openai/gpt-oss-20b` | 1 | template | – | Groq answered (HTTP 200) with empty text; the fallback produced the template (later explained by DF-SYS-03) |
| `dev` `68bd90b` | `openai/gpt-oss-120b` | 2 | **llm** | 1.44 s | complete, but with Markdown markers (DF-SYS-02) |
| DF-SYS-02 fix (`1adbdfe`) | `openai/gpt-oss-120b` | 3 | **llm** | 1.96 s | plain text, but cut off mid-sentence (DF-SYS-03) |
| DF-SYS-03 fix (`3031d95`) | `openai/gpt-oss-20b` | 4 | **llm** | 1.44 s | complete, all 4 values, plain text |
| DF-SYS-03 fix (`3031d95`) | `openai/gpt-oss-120b` | 5 | **llm** | 1.49 s | complete, all 4 values, plain text |
| DF-SYS-04 default model only (`6b00cbf`) | default `openai/gpt-oss-20b` | 1 (new DB) | template | – | answer cut off at 1024 tokens and rejected by the DF-SYS-03 guard (DF-SYS-04 part 2) |
| DF-SYS-04 fix (`245582d`, = FINAL code) | default `openai/gpt-oss-20b` | 1, 2, 3 (new DB) | **llm** 3 of 3 | 0.74 s, 0.58 s, 0.58 s | complete, all 4 values, plain text |

Every run ended `done` with 4 values. Whenever the LLM answer was missing or rejected, the template was used, as NFR-03 requires.

The VA-02 fault runs, VA-03 and VA-04 ran on 4 to 5 Dec 2026 on a local merge of `dev` with PRs #36 to #42 (the same code as `1f96903`; the backend code they exercise is unchanged on FINAL except `groq_adapter.py` and the default model), Windows 11, `uvicorn app.main:create_app --factory`, a new SQLite file per run. Screenshots of every Lab reports page state (upload, rejections, badges, values table, template explanation, 409, failed report, 503) are kept with the SE431 report evidence.

## 6. Defects found in Milestone 3

| ID | Found by | Problem | Owner | Status | Corrective action / evidence |
|---|---|---|---|---|---|
| DF-SYS-01 | system testing, 4 Dec | daily totals grouped by UTC day, not the patient's local day | Uzair | Closed | PR #32; regression tests in §2 (DF-SYS-01 row) |
| DF-SYS-02 | system testing, 6 Dec, with a real Groq key (screenshot `FR-RA-03_llm_explanation_card`) | severity low: the Lab reports page showed the LLM explanation with literal Markdown markers (`**HbA1c 6.8 %** – ...`). Cause: `GroqExplanationAdapter.explain` returned the model text unchanged and `SYSTEM_PROMPT` did not ask for plain text; the frontend correctly shows it as plain text | Hamid | Closed after re-test | test `5311d57` (collection failed: `to_plain_text` missing), fix `1adbdfe` (prompt asks for plain text; `to_plain_text` strips emphasis, headings and bullets); 19 new tests, `test_llm_plain_text.py`: `test_bold_value_from_the_system_test_becomes_plain_text`, `test_bold_and_italic_markers_are_removed`, `test_heading_markers_are_removed`, `test_bullet_markers_are_removed`, `test_plain_text_is_unchanged`, `test_explain_returns_the_explanation_without_markdown`, `test_system_prompt_asks_for_plain_text_without_markdown`, `test_markers_only_reply_is_still_an_error`; 382 passed, 100% coverage. Re-test 6 Dec: report 3 `done`, `llm`, no Markdown markers, but its text was cut off (DF-SYS-03). Re-test 6 Dec with the real key after DF-SYS-03: report 4 (`openai/gpt-oss-20b`) and report 5 (`openai/gpt-oss-120b`) both `done`, `llm`, complete (all 4 values, last sentence complete), no `**`, `__`, `#` or `- ` lines; after-fix evidence: screenshots `FR-RA-03_llm_explanation_card_after_fix` and `FR-RA-03_llm_explanation_viewport_after_fix` (report 4, retaken after DF-SYS-03) |
| DF-SYS-03 | DF-SYS-02 re-test, 6 Dec, with a real Groq key and `openai/gpt-oss-120b` | severity medium: LLM explanations were cut off mid-sentence ("A value of 130 mg/dL exceeds the") and stored as complete; one call returned no text and fell back to the template. Cause: gpt-oss models spend hidden reasoning tokens from the same `MAX_TOKENS = 400` budget as the answer (2 of 3 direct calls ended with `finish_reason` "length", 398 and 363 reasoning tokens), and `GroqExplanationAdapter.explain` never checked `finish_reason` | Hamid | Closed after re-test | test `09fa6cf` (3 failed, 1 passed: no error on "length", `max_tokens` 400, service stored `llm`), fix `3031d95` (`finish_reason` "length" raises `ExplanationError`, so the existing template fallback is used; `MAX_TOKENS = 1024`); 4 new tests, `test_llm_cut_off.py`: `test_cut_off_answer_is_an_explanation_error`, `test_complete_answer_is_returned_as_plain_text`, `test_request_allows_1024_tokens_for_reasoning_models`, `test_cut_off_llm_answer_ends_done_with_the_template`; 386 passed, 100% coverage. Re-test 6 Dec with the real key after DF-SYS-03: report 4 (`openai/gpt-oss-20b`) and report 5 (`openai/gpt-oss-120b`) both `done`, `llm`, complete (all 4 values, last sentence complete), no `**`, `__`, `#` or `- ` lines |
| DF-SYS-04 | DF-SYS-03 re-test, 6 Dec, with a real Groq key | severity low: with a fresh install the LLM explanation was never used. Cause: (1) the default `GROQ_MODEL` `llama-3.1-8b-instant` (`core/config.py`, `.env.example`) was shut down by Groq on 16 Aug 2026 (https://console.groq.com/docs/deprecations), so a fresh install with a valid key always used the template; (2) with the replacement `openai/gpt-oss-20b` at the default reasoning effort, hidden reasoning used up the 1024-token budget: 12 direct calls on 6 Dec, default effort 4 of 6 cut off (1003–1022 reasoning tokens), `reasoning_effort="low"` 6 of 6 complete (about 11 reasoning, 215 total tokens); the first re-test fell back to the template | Hamid | Closed after re-test | tests `799bdea` (2 failed: default and `.env.example` still `llama-3.1-8b-instant`), fix `6b00cbf` (default `openai/gpt-oss-20b` in `core/config.py` and `.env.example`, comment pointing to the deprecations page); tests `db6f268` (2 failed: no `reasoning_effort` for gpt-oss), fix `245582d` (the adapter sends `reasoning_effort="low"` when the model starts with `openai/gpt-oss`; other models get no parameter); 4 new tests, `test_config.py`: `test_default_groq_model_is_one_groq_still_serves`, `test_env_example_uses_the_served_groq_model`; `test_llm_reasoning_effort.py`: `test_gpt_oss_models_are_asked_for_low_reasoning_effort`, `test_other_models_get_no_reasoning_effort_parameter`; 392 passed, 100% coverage. Re-test 6 Dec with the default model (temp copy, `.env` with the key and no `GROQ_MODEL` line): 3 of 3 uploads `done`, `llm`, complete, all 4 values, no Markdown. Observation, not fixed: an empty `GROQ_MODEL=` line in `.env` is read as `""` instead of the default |
| DF-VA07-1 to 9 | VA-07 | README setup defects (2 major, 7 minor) | Abubakar | Closed | PR #29; Run 2 passed |
| DF-VA06-1 | VA-06, 6 Dec | severity low: the meal type was left on its default (Breakfast) for a lunch (T2) | Uzair | Open, proposed for after M3 | default the meal type from the time of day, and/or show it next to Save (`usability-va06.md` §4) |
| DF-VA06-2 | VA-06, 6 Dec | severity low: Brown rice chosen instead of white rice from the suggestions (T2) | Uzair | Open, proposed for after M3 | show the full food name more prominently in the suggestion and item lists |
| DF-VA06-3 | VA-06, 6 Dec | severity low: + steps the portion by 0.5; the participant expected 1 → 2 and named it the most confusing part | Uzair | Open, proposed for after M3 | label the stepper "portions (½ steps)" or show "1½ portions" |
| DF-VA06-4 | VA-06, 6 Dec | severity medium: logging a meal took 6 interactions, above the NFR-05 target of 4 (T2) | Uzair | Open, after M3 | shorten the meal flow and re-run the task (`usability-va06.md` §4) |
| DF-CI-01 | CI, 4 Dec | unpinned `opentelemetry-api` 1.46.0 (installed through FastAPI) broke FastAPI's telemetry: every request returned 500 and 59 backend tests failed in CI | Hamid | Closed | proposed **CA-21**: pin `opentelemetry-api<1.46` (PR #36); preventive: pin direct and critical transitive dependencies. Reproduced in a fresh Python 3.12 venv (59 failed with 1.46.0, 351 passed with 1.45.2) |
| DF-R3-01 | R3 layout tests | a Test / Result / Unit / Reference range table was not parsed: PyMuPDF returns each cell on its own line | Hamid | Closed | proposed **CA-22**: the parser gap may end with one line break (PR #41, test `c3d3fca` failed, fix `a01d6ed`) |
| DF-API-01 | CA-13 test design | an upload for a patient id without a patient row returns 409 "duplicate", because the repository maps every `IntegrityError` (here the foreign key) to `DuplicateReportError` | Hamid | Open (no effect while there is one patient, D-12) | proposed **CA-23**: distinguish the UNIQUE violation from other integrity errors in `SqlLabReportRepository.add` |

The CA numbers continue the register after CA-20; CA-21 to CA-23 were entered in `audit-capa.md` §5.2 on 6 Dec 2026 (DF-CI-01, DF-R3-01, DF-API-01). CA-10, CA-13 and CA-20 are closed by PRs #37, #38 and #40 (see `rtm-v3.md` §3.3).

## 7. Conclusion

On FINAL (`9515162`) every designed test case and regression row has an automated test that passes (52 of 52). All 392 backend and 230 frontend tests pass; backend coverage is 100% of statements (1342) and branches (140), and frontend coverage is 95.36% of statements. VA-02 (now including real-key LLM runs: 3 of 3 `llm` with the default model), VA-03, VA-04, VA-05 and VA-07 pass; VA-06 shows NFR-05 partly met (reading met, meal not met: 6 interactions, DF-VA06-4), so the RTM stands at 26 V, 1 P, 0 N. System testing found DF-SYS-01 to DF-SYS-04, all closed after re-test. Open: DF-API-01 (no effect while there is one patient, D-12) and the usability findings DF-VA06-1 to 4 (for after M3).
