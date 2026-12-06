# Process audit and CAPA closure (Milestone 3)

Auditor: Ahmad Uzair Shah. Reviewer: Muhammad Hamid Quyyum (SQAP §4.1). Audit carried out on 4 Dec 2026.
Updated to the final build on 6 Dec 2026 by Muhammad Hamid Quyyum; reviewed by Ahmad Uzair Shah in the PR.

## 1. Scope, criteria and independence

**Object.** The M3 development process on `origin/dev` from `m2-baseline` to `97f2a9f` (merge of PR #33), and the pull requests #22–#34. PR #22 (merged 22 Nov, after the `m2-baseline` tag) is included because its commits are in the M3 window.

**Criteria.**
- `docs/m3/sqap.md` §4.1 (independence) and §4.4 (testing, pull requests, branches, commit messages, AI use).
- Joint Project Guidelines: test-first with visible red-green history (§M3 SE423), CAPA items closed or kept open with a reason (§M3 SE431, "Final audit & CAPA closure"), the AI Usage Log fields (§9).

**Independence.** The auditor owns 5 of the 20 CAPA items (CA-02, CA-03, CA-04, CA-07, CA-08) and 15 are owned by others. The auditor does not verify his own items: for those five, and for the findings below that concern his own commits (AU-01, AU-03), the "Verified by" field is left for Muhammad Abubakar (SQAP §4.1).

**Limits.** Muhammad Hamid Quyyum has no M3 commits or pull requests on `dev` at `97f2a9f`. His M3 work (A4, B1, B2, B4, RF-3, RF-4, SQAP §5–7, RTM v3, test execution report) could not be audited yet; each check below that depends on it says **open, pending Hamid's PR**.

## 2. Method

| Check | Data and method |
|---|---|
| C1 Test-first order | `git log --no-merges m2-baseline..origin/dev`. Sample of test → feat/fix pairs per member. Each sampled commit checked out in a temporary git worktree; `npx vitest run` (frontend) or `pytest -q` (backend) run at the test commit and at the commit after it. Plus a scan of every M3 commit for `test:` commits that change production files and `feat:`/`fix:`/`refactor:` commits that change test files |
| C2 Non-author approval | GitHub REST API without a token, with `Invoke-RestMethod`: `GET /repos/Hamid9211/auralis_semester_project/pulls?state=all&per_page=100` (1 request) and `GET /pulls/{n}/reviews` for #22–#34 (13 requests). Plus `GET /rate_limit` (not counted by GitHub) and `GET /rules/branches/dev`, which was refused with 403 because the unauthenticated hourly limit of the network was used up. 16 requests in total, under the limit of 60. Merger taken from the author of the merge commit |
| C3 CI gates | `.github/workflows/ci.yml` at `97f2a9f`, compared with SQAP §4.4 and CLAUDE.md §2.5; gates also run locally |
| C4 AI log | `docs/ai-usage-log.md`: entries per member for M3 and the six fields of Guidelines §9 |
| C5 Records in `docs/` | Records named in SQAP §3 [10] and §4.5 compared with `docs/m3/` |

## 3. Results

### C1. Test-first order

| Member | Test commit | Result at test commit (red) | Next commit | Result (green) |
|---|---|---|---|---|
| Muhammad Abubakar | `063d936` test(frontend): parse ApiError | 2 test files fail: `./client`, `./apiError` do not exist | `61e97fa` feat: typed API client | 19 passed |
| Muhammad Abubakar | `8ad7b55` test(glucose-ui): reading form defaults | `src/lib/glucose.test.ts` fails: `./glucose` does not exist | `7d539cb` feat: reading form logic | 71 passed |
| Muhammad Abubakar | `9b09439` test(glucose-ui): ≤ 4 interactions (NFR-05) | 6 failed, 71 passed | `61f1c3a` feat: logging form | 77 passed |
| Muhammad Abubakar | `d646534` test(trends-ui): level colours, TIR | `src/lib/trends.test.ts` fails: `./trends` does not exist | `06ded58` feat: colour and summary helpers | 103 passed |
| Ahmad Uzair Shah | `7082913` test(meals-ui): portion stepper | 3 failed + `src/lib/meals.test.ts` fails to load | `3bddb6c` feat: portion stepper | 134 passed |
| Ahmad Uzair Shah | `87f97f2` test(meals-ui): food search 200 ms | 13 failed, 134 passed | `df547ee` feat: food autocomplete | 147 passed, **but see AU-01** |
| Ahmad Uzair Shah | `f9d6911` test(meals-ui): live total | 19 failed, 147 passed | `7dbf0da` feat: meal builder | 166 passed |
| Ahmad Uzair Shah | `ead7c1a` test(meals): local day (DF-SYS-01) | 11 failed, 335 passed | `9bf6a9c` fix(meals) | 346 passed |
| Ahmad Uzair Shah | `81c12bb` test(meals-ui): tz offset sent | 2 failed, 172 passed | `fe1d203` fix(meals-ui) | 174 passed |
| Muhammad Hamid Quyyum | – | no M3 commits | – | **open, pending Hamid's PR** |

Other observations:
- **Scan of all 59 M3 commits:** one `feat:` commit changes a test file (`df547ee`, AU-01). No `test:` commit contains production code.
- **Test-only commits are labelled as such** (SQAP §4.4): `d8140f8` (basis path), `e9e6ef5`, `bd0861e`, `7f02558` (CA-07) and `c8d92c3` (VA-04). They test existing behaviour, so they passed when written.
- **Refactorings** `a08369a` (RF-2) and `50799ac` (RF-1) are single `refactor:` commits that change no test file.

Result: conforms for the sample, except AU-01.

### C2. Non-author approval and merge

Times are UTC, from the API.

| PR | Author (login) | Base | Approved by | Opened → approved | Merge commit | Merged by |
|---|---|---|---|---|---|---|
| #22 | Mahotta | dev | Hamid9211 | 12:47:29 → 12:51:41 (4 min) | `32e28b3` | Hamid |
| #23 | Mahotta | dev | Hamid9211 | 21:28:20 → 21:51:41 (23 min) | `5228dc7` | **Abubakar (author)** |
| #24 | Mahotta | dev | Hamid9211 | 1 Dec 22:41:54 → 2 Dec 17:30:26 | `13c4bc4` | Hamid |
| #25 | Mahotta | dev | Hamid9211 | 1 Dec 22:42:42 → 2 Dec 17:31:10 | `b77452f` | Hamid |
| #26 | Mahotta | dev | Hamid9211 | 2 Dec 20:55:23 → 3 Dec 14:39:12 | `28325d0` | Hamid |
| #27 | Mahotta | dev | Hamid9211 | 2 Dec 20:55:32 → 3 Dec 14:38:34 | `01d02d1` | Hamid |
| #28 | Mahotta | dev | Hamid9211 | 2 Dec 20:55:46 → 3 Dec 14:37:39 | `eaee273` | Hamid |
| #29 | Mahotta | dev | Hamid9211 | 15:39:18 → 17:38:00 (2 h) | `26de004` | Hamid |
| #30 | Ahmaduzairshah12 | dev | Mahotta | 21:18:25 → 21:20:19 (1 min 54 s) | `e516abf` | Abubakar |
| #31 | Ahmaduzairshah12 | dev | Mahotta | 21:18:56 → 21:20:01 (**1 min 5 s**; 8 commits, 1,390 lines added) | `11639c7` | Abubakar |
| #32 | Ahmaduzairshah12 | dev | Mahotta | 21:54:12 → 21:58:55 (4 min 43 s) | `8049d73` | Abubakar |
| #33 | Ahmaduzairshah12 | dev | Mahotta | 22:35:42 → 22:39:59 (4 min 17 s) | `97f2a9f` | Abubakar |
| #34 | Ahmaduzairshah12 | dev | Mahotta | 22:37:07 → 22:39:33 (2 min 26 s) | `dee6d20` | Abubakar |

- **13 of 13 merged PRs have an approval by a non-author.** No PR was merged without one, so there is no nonconformity of that kind. This confirms GQM M3.1 (100% since PR #16).
- All 13 have base `dev` and were merged with a merge commit (no squash, no rebase).
- Reviews by `copilot-pull-request-reviewer[bot]` on #22 are not counted.
- Two process gaps: #23 was merged by its own author (AU-02), and the five reviews of Uzair's PRs took 65 s to 4 min 43 s (AU-03).

### C3. CI gates (`ci.yml` at `97f2a9f`)

| Gate (SQAP §4.4 / CLAUDE.md §2.5) | `ci.yml` | Local run on this branch, 4 Dec |
|---|---|---|
| `pylint app --fail-under=8.0` | line 26 | 10.00/10 |
| `pylint --recursive=y tests --rcfile=tests/.pylintrc --fail-under=8.0` | line 29 (CA-04) | 10.00/10 |
| `pytest --cov=app --cov-fail-under=60` | line 32 (CA-18) | 347 passed, 100% statements and branches |
| `npm ci`, `npm run lint`, `npm test -- --run`, `npm run build` | lines 55, 58, 61, 64 (`b190845`) | not changed by this branch |
| gitleaks secret scan (V-09) | lines 67–75 (`5a8d2d0`) | – |

Result: all gates are present. Not verified: whether the `frontend` and `gitleaks` jobs are **required** checks in the rulesets (the API request was refused; SQAP §4.4 recommends it). Observation AU-06.

### C4. AI log (`docs/ai-usage-log.md`)

| Member | M3 entries before this audit | Note |
|---|---|---|
| Muhammad Abubakar | M3-1 to M3-9 | complete for his merged work |
| Ahmad Uzair Shah | M3-10; M3-11 to M3-16 added with this audit | |
| Muhammad Hamid Quyyum | none | no M3 work merged yet; **open, pending Hamid's PR** |

"Modifications made" is empty in every M3 entry (M3-1 to M3-10 and the new ones). Guidelines §9 requires this field. Observation AU-05.

### C5. Records in `docs/`

| Record | Owner | At `97f2a9f` + this branch |
|---|---|---|
| Basis paths, fault seeding, GQM, SQAP §1–4, design integrity, demo script, VA-07 | Abubakar | present (PR #28, #29) |
| SA-8 | Uzair | present (this branch) |
| Final risk register, audit and CAPA, `architecture.md` | Uzair | added on this branch |
| VA-06 usability | Uzair | present: `usability-va06.md` (written by Hamid from Uzair's notes, 6 Dec 2026) |
| SQAP §5–7 and integration | Hamid | "To be completed" in `sqap.md`; **open, pending Hamid's PR** |
| Test execution and coverage report, RTM v3 and SCM, GQM `m3-final` column | Hamid | not present; **open, pending Hamid's PR** |

## 4. Nonconformities and observations

| ID | Type | Finding | Evidence | Severity | Owner | Corrective / preventive action | Status |
|---|---|---|---|---|---|---|---|
| AU-01 | Nonconformity (SQAP §4.4: tests and implementation in separate commits) | The `feat:` commit `df547ee` changed how three tests from `87f97f2` drive the input: `userEvent.type` → `fireEvent.change`, assertions unchanged ("searches only after 200 ms without typing", "does not search for empty or blank text", "does not search for more than 50 characters and says why") | `git show df547ee -- frontend/src/pages/MealsPage.test.tsx`. Re-run: the `87f97f2` version of the three tests against the `df547ee` implementation **times out** (3 × `TestTimeoutError` at 5000 ms), because `userEvent` waits on a timer that Vitest's fake timers do not advance. So those three tests could not have turned green unchanged; their red state at `87f97f2` came from the missing component, not only from the missing behaviour | Minor (assertions and behaviour unchanged; the other 10 tests of `87f97f2` were untouched) | Ahmad Uzair Shah | Corrective: no history rewrite (rulesets forbid it); recorded here and in the SE431 report. Preventive: a change to a test found while implementing goes in its own `test:` commit before the `feat:` commit, with the reason in the message; the reviewer checks that `feat:`/`fix:` commits change no test file (the scan in C1) | Open; to be verified by Abubakar |
| AU-02 | Nonconformity (CLAUDE.md §2.3: another member merges) | PR #23 was merged by its author | Merge commit `5228dc7` by Mahotta; PR author Mahotta; approval by Hamid9211 at 21:51:41, merge at 21:51:50 | Minor (it had a non-author approval, and the rulesets allow it) | Muhammad Abubakar | Preventive: the reviewer merges. Not repeated in #24–#34 | Closed (no recurrence in 11 later PRs); to be verified by Hamid |
| AU-03 | Observation (review depth, SQAP §4.1) | All five of Uzair's PRs were approved within 5 minutes of being opened; #31 (8 commits, 1,390 lines added) in 65 s | C2 table | Minor | Muhammad Abubakar (reviewer), Ahmad Uzair Shah (author) | Preventive: open PRs earlier, before the merge is needed; the reviewer leaves at least one comment or a checklist note (test-first order, base branch, AI-log entry) | Open; to be verified by Hamid |
| AU-04 | Observation (schedule, R7) | No M3 commits or PRs by Hamid at `97f2a9f`; A4, B1, B2, B4, RF-3 and his records are not merged one day before G2 (Sat 5 Dec) | `git shortlog -sn --no-merges m2-baseline..origin/dev`: Abubakar 42, Uzair 17; C2 table | Major (several CAPA items and risks depend on it) | Muhammad Hamid Quyyum | Merge the open work before G2 or record what is deferred | **Open, pending Hamid's PR** |
| AU-05 | Observation (Guidelines §9) | "Modifications made" is empty in all M3 AI-log entries | `docs/ai-usage-log.md`, M3-1 to M3-16 | Minor | each member for their own entries | Fill in before the `m3-final` tag | Open |
| AU-06 | Observation (SQAP §4.4 recommendation) | Could not confirm that the `frontend` and `gitleaks` jobs are required status checks | API request refused (403, rate limit) | Minor | Muhammad Hamid Quyyum (rulesets) | Check the ruleset settings and add a screenshot to the SCM evidence | **Open, pending Hamid's PR** (SCM record) |
| AU-07 | Observation (VA-06 record) | The VA-06 usability walkthrough is not recorded yet, so NFR-05 has no validation record and DF-VA06-n is unknown | C5 | Minor | Ahmad Uzair Shah | Write `docs/m3/usability-va06.md` from the walkthrough notes | **Closed** 6 Dec 2026: `usability-va06.md` written from Uzair's notes; NFR-05 V for glucose logging, meal count 6 recorded as a deviation; DF-VA06-1 to 3 raised |

No PR was merged without a non-author approval in M3.

## 5. CAPA register (status at `97f2a9f`)

Sources: SE431 M2 report, Table XXIV (CA-01 to CA-19); `static-analysis-sa8.md` (CA-20); `fresh-install-va07.md` (DF-VA07-n); this document (AU-n). "Verified by" names a member other than the owner (SQAP §4.1).

### 5.1 CA-01 to CA-20

| ID | Source | Problem | Owner | M2 status | M3 status | Evidence | Verified by |
|---|---|---|---|---|---|---|---|
| CA-01 | SA F-01 | 28 false-positive E1136 errors | Hamid | Closed | Closed | `9c602db`; SA-8: 5 of 6 per-file suppressions still needed | Uzair (SA-8) |
| CA-02 | SA F-02 | Helper name hid a parameter | Uzair | Closed | Closed | `93f805f`, PR #18 | Abubakar (pending) |
| CA-03 | SA F-03 | Inconsistent returns | Uzair | Closed | Closed | `b646701`, PR #18 | Abubakar (pending) |
| CA-04 | SA F-04 | Tests never statically analysed | Uzair | Closed | Closed | `3214576`, PR #18; `ci.yml` line 29; 10.00/10 at `97f2a9f` | Abubakar (pending) |
| CA-05 | SCM, R8 | Commits concentrated in one account | Hamid | Open | **Open**: reviews part done (13 of 13 PRs with a non-author approval); commit share to be measured on `m3-final` (M3 window so far: Abubakar 42, Uzair 17, Hamid 0) | C2; R8 | – |
| CA-06 | R9 | Reports stay pending after a restart | Hamid | Closed | Closed | `e27e65f`, `94b80f2`, PR #10; tests pass at `97f2a9f` | Abubakar (M2) |
| CA-07 | Test review | Three boundaries untested | Uzair | Open (M3) | **Closed** | `e9e6ef5` (TC-RA-11), `bd0861e` (TC-WB-01), `7f02558` (TC-GL-02); PR #30, merge `e516abf` | Abubakar (pending) |
| CA-08 | SA F-08 | 2 × R0801 duplicate schema fields | Uzair | Open (M3) | **Closed** | RF-1 `50799ac`, PR #33, merge `97f2a9f`; `pylint app` 10.00/10 with 0 R0801 (SA-8) | Abubakar (pending) |
| CA-09 | SCM, PR #5 | PR merged into `main` instead of `dev` | Hamid | Closed | Closed | `a44efde`; 0 wrong-base PRs in #22–#34 (C2) | Uzair (this audit) |
| CA-10 | INS-01 D-01 (C8) | Upload queue unbounded (R13) | Hamid | Open (M3) | **Closed** | test `3e0a7c6` (failed first), fix `350ca3c`; PR #37, merge `dfeb0b5`; `MAX_QUEUED_REPORTS` (default 20), 503 `queue_full` | Abubakar (PR #37 approval) |
| CA-11 | INS-01 D-03 (C3) | Re-upload not atomic | Hamid | Closed | Closed | `82cbb36`, `7a82b5a`, PR #19 | Abubakar (M2) |
| CA-12 | INS-01 D-04 (C6) | File name written to the log | Hamid | Closed | Closed | `d4b2630`, `fe752bf`, PR #19 | Abubakar (M2) |
| CA-13 | INS-01 D-05 (C9) | No ownership check on a report (R14) | Hamid | Open (M3) | **Closed** | RF-4 `a7bc87b`; tests `dcdb508` (13 failed first), fix `b00d9ed`; PR #38, merge `16bbc3a` | Abubakar (PR #38 approval) |
| CA-14 | INS-01 D-07 (C5, C12) | Template fallback unguarded | Hamid | Closed | Closed | `911a2de`, `92eaee9`, PR #19 | Abubakar (M2) |
| CA-15 | INS-01 D-08 | Empty stem `.pdf` accepted | Hamid | Closed | Closed | `2ce03ff`, `2f35db1`, PR #19 | Abubakar (M2) |
| CA-16 | INS-01 D-09 (C11) | MiB/MB message | Hamid | Closed | Closed | `fda5b70`, `e26718c`, PR #19 | Abubakar (M2) |
| CA-17 | INS-01 D-11 (C10) | `thread-safety.md` not updated | Hamid | Closed | Closed | `9fb5398`, PR #19 | Abubakar (M2) |
| CA-18 | Report review, NFR-07 | CI did not enforce coverage | Abubakar | Closed | Closed | `7e81d06`, PR #22; `ci.yml` line 32 | Uzair (this audit) |
| CA-19 | SCM | Force push allowed; stale hashes | Hamid | Closed | Closed | `9af53a9`, PR #22; ruleset screenshot in SE431 M2 (Fig. 5). The ruleset was not re-read in M3 (AU-06) | Abubakar (M2) |
| CA-20 | SA-8 F-09 | Dead `unsubscriptable-object` suppression in `models.py:8` (R10) | Hamid | – | **Closed** | `10ee27f`, PR #40, merge `65e799c`; `--enable=useless-suppression` gives I0021 before and no message after; CI Pylint 10.00/10 on Python 3.12 | Uzair (PR #40 approval) |

### 5.2 Defects from M3 validation and system testing

| ID | Source | Problem | Owner | Status | Evidence |
|---|---|---|---|---|---|
| DF-VA07-1 to DF-VA07-9 | VA-07 (`fresh-install-va07.md` §5) | README setup defects (2 major, 7 minor) | Abubakar | Closed | `7a673f2`, PR #29 (merge `26de004`); Run 2: about 11 minutes, no problems. Follow-up for Hamid's final README: remove the `git checkout dev` line once M3 is merged into `main` |
| DF-SYS-01 | System testing, 4 Dec | `GET /meals/daily-totals` grouped meals by UTC day, so in Pakistan (UTC+5) a meal eaten between local midnight and 05:00 was counted on the previous day, and "today" was the UTC date | Uzair | **Closed** | `ead7c1a` → `9bf6a9c` (backend, `tz_offset_minutes`), `81c12bb` → `fe1d203` (frontend); PR #32, merge `8049d73`. Verified by the new tests (`test_meal_local_day.py`: 11 tests failed at `ead7c1a`, all 346 pass at `9bf6a9c`; 2 frontend tests failed at `81c12bb` and pass at `fe1d203`) and by a retaken screenshot of the Meals page (held by Uzair, not in the repository). Verified by: Abubakar (pending) |
| DF-SYS-02 | System testing, 6 Dec | With a real Groq key the Lab reports page showed the LLM explanation with literal Markdown markers (`**HbA1c 6.8 %** – ...`): the adapter returned the model text unchanged and the prompt did not ask for plain text (severity low) | Hamid | **Closed** | Corrective action: `SYSTEM_PROMPT` asks for plain text without Markdown, and `to_plain_text` in `groq_adapter.py` strips emphasis, headings and bullets (test `5311d57` failed first, fix `1adbdfe`, branch `fix/df-sys-02-llm-markdown`). Verified by the 19 tests in `test_llm_plain_text.py` (382 pass, 100% coverage) and by the screenshots `FR-RA-03_llm_explanation_card_after_fix` and `FR-RA-03_llm_explanation_viewport_after_fix`, retaken after DF-SYS-03 (held by Hamid, not in the repository). Verified by: reviewer of the PR (pending) |
| DF-SYS-03 | DF-SYS-02 re-test, 6 Dec | With `openai/gpt-oss-120b` LLM explanations were cut off mid-sentence and stored as complete: reasoning tokens use the same `MAX_TOKENS = 400` budget (2 of 3 calls ended with `finish_reason` "length") and the adapter never checked `finish_reason` (severity medium) | Hamid | **Closed** | Corrective action: in `groq_adapter.py` a `finish_reason` of "length" raises `ExplanationError`, so the existing template fallback is used, and `MAX_TOKENS` is 1024 (test `09fa6cf` failed first, fix `3031d95`, branch `fix/df-sys-02-llm-markdown`). Verified by the 4 tests in `test_llm_cut_off.py` (386 pass, 100% coverage) and by the re-test with both gpt-oss models (reports 4 and 5 complete, `llm`). Verified by: reviewer of the PR (pending) |
| DF-SYS-04 | DF-SYS-03 re-test, 6 Dec | A fresh install with a valid Groq key never used the LLM: (1) the default `GROQ_MODEL` `llama-3.1-8b-instant` (`core/config.py`, `.env.example`) was shut down by Groq on 16 Aug 2026 (https://console.groq.com/docs/deprecations), so a fresh install with a valid key always used the template; (2) with the replacement `openai/gpt-oss-20b` at the default reasoning effort, hidden reasoning used up the 1024-token budget: 12 direct calls on 6 Dec, default effort 4 of 6 cut off (1003–1022 reasoning tokens), `reasoning_effort="low"` 6 of 6 complete (about 11 reasoning, 215 total tokens); the first re-test fell back to the template (severity low) | Hamid | **Closed** | Corrective action: tests `799bdea` (2 failed: default and `.env.example` still `llama-3.1-8b-instant`), fix `6b00cbf` (default `openai/gpt-oss-20b` in `core/config.py` and `.env.example`, comment pointing to the deprecations page); tests `db6f268` (2 failed: no `reasoning_effort` for gpt-oss), fix `245582d` (the adapter sends `reasoning_effort="low"` when the model starts with `openai/gpt-oss`; other models get no parameter) (branch `fix/df-sys-02-llm-markdown`). Verified by the 4 new tests (392 pass, 100% coverage) and by the re-test: 3 of 3 uploads `done`, `llm`, complete, all 4 values, no Markdown. Observation, not fixed: an empty `GROQ_MODEL=` line in `.env` is read as `""` instead of the default. Verified by: reviewer of the PR (pending) |
| DF-VA06-1 | VA-06 (6 Dec) | The meal type was left on its default (Breakfast) for a lunch (T2) (severity low) | Ahmad Uzair Shah (Meals page) | Open, proposed for after M3 | `usability-va06.md` §4. Proposed: default the meal type from the time of day, and/or show the meal type next to Save |
| DF-VA06-2 | VA-06 (6 Dec) | Brown rice was chosen instead of white rice from the suggestions (T2) (severity low) | Ahmad Uzair Shah (Meals page) | Open, proposed for after M3 | `usability-va06.md` §4. Proposed: show the full food name more prominently in the suggestion list and the item list |
| DF-VA06-3 | VA-06 (6 Dec) | The + button steps the portion by 0.5; the participant expected 1 → 2 and named it the most confusing part (T2, final question) (severity low) | Ahmad Uzair Shah (Meals page) | Open, proposed for after M3 | `usability-va06.md` §4. Proposed: label the stepper "portions (½ steps)" or show "1½ portions" |

### 5.3 Audit findings

AU-01 to AU-07 as in §4. Open: AU-01, AU-03, AU-04, AU-05, AU-06. Closed: AU-02, AU-07.

### 5.4 Summary

| | Closed | Open |
|---|---|---|
| CA-01 to CA-20 | 19 (CA-01–04, 06–20) | 1: CA-05 (re-measure on `m3-final`) |
| DF-VA07-1 to -9 | 9 | 0 |
| DF-SYS-01 to DF-SYS-04 | 4 | 0 |
| DF-VA06-1 to -3 | 0 | 3 (proposed improvements for after M3) |
| AU-01 to AU-07 | 2 | 5 |

## 6. Conclusion

The M3 process as merged so far follows the SQAP:
- red-green history is visible and reproducible for every sampled pair;
- every merged PR has an independent approval and a merge commit;
- the CI gates are present and pass.

The deviations are minor and are recorded:
- one test change inside a `feat:` commit (AU-01);
- one self-merge (AU-02);
- very short reviews (AU-03).

The main open risk to the final quality status is that Hamid's M3 work (CA-10, CA-13, CA-20, RF-3, RF-4, A4) and records are not merged one day before G2 (AU-04). This audit must be updated after those PRs merge; §7 lists what to change.

## 7. To update after Hamid's PRs merge

- C1: sample at least 3 of Hamid's test → feat/fix pairs, and re-run the commit scan.
- C2: add his PRs (author, approver, times, merger).
- C4: confirm his M3 AI-log entries.
- C5: confirm his records.
- CAPA: CA-10, CA-13, CA-20 with commit, PR and merge hashes; CA-05 with the `m3-final` commit counts; AU-04 and AU-06.
