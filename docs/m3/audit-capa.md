# Process audit and CAPA closure (Milestone 3)

Auditor: Ahmad Uzair Shah. Reviewer: Muhammad Hamid Quyyum (SQAP §4.1). Audit carried out on 4 Dec 2026.
Updated by Muhammad Hamid Quyyum on 6 Dec 2026 with data only; every finding about Hamid's own work is marked 'to be verified by the auditor (Uzair) in the PR review' to keep the audit independent. Reviewed by Ahmad Uzair Shah in the PR.

## 1. Scope, criteria and independence

**Object.** The M3 development process on `dev` from `m2-baseline` to FINAL (`9515162`, merge of PR #47, 6 Dec 2026), and the pull requests #22 to #47 (the last merged PR). PR #22 (merged 22 Nov, after the `m2-baseline` tag) is included because its commits are in the M3 window. The audit of 4 Dec covered `m2-baseline` to `97f2a9f` (#22–#34); the 6 Dec update adds the data for #35–#47.

**Criteria.**
- `docs/m3/sqap.md` §4.1 (independence) and §4.4 (testing, pull requests, branches, commit messages, AI use).
- Joint Project Guidelines: test-first with visible red-green history (§M3 SE423), CAPA items closed or kept open with a reason (§M3 SE431, "Final audit & CAPA closure"), the AI Usage Log fields (§9).

**Independence.** The auditor owns 5 of the 20 CAPA items (CA-02, CA-03, CA-04, CA-07, CA-08) and 15 are owned by others. The auditor does not verify his own items: for those five, and for the findings below that concern his own commits (AU-01, AU-03), the "Verified by" field is left for Muhammad Abubakar (SQAP §4.1).

**Limits.** At `97f2a9f` (4 Dec) Muhammad Hamid Quyyum had no M3 commits on `dev`. His M3 work arrived on 4–5 Dec: PRs #36 to #42 (code), #43 (records), #45 (close-out) and #47 (DF-SYS-02 to 04), with 40 commits without merges since `m2-baseline` (`git shortlog -sne --no-merges m2-baseline..9515162`). The data for his work was added on 6 Dec by Hamid himself. Every item about his own work is therefore marked "to be verified by the auditor (Uzair) in the PR review".

## 2. Method

| Check | Data and method |
|---|---|
| C1 Test-first order | `git log --no-merges m2-baseline..origin/dev`. Sample of test → feat/fix pairs per member. Each sampled commit checked out in a temporary git worktree; `npx vitest run` (frontend) or `pytest -q` (backend) run at the test commit and at the commit after it. Plus a scan of every M3 commit for `test:` commits that change production files and `feat:`/`fix:`/`refactor:` commits that change test files |
| C2 Non-author approval | 6 Dec update: GitHub REST API with the repository owner's token (read-only GET; the unauthenticated limit of the shared IP was used up), `/pulls`, `/pulls/{n}`, `/pulls/{n}/reviews`, `/pulls/{n}/comments`, `/issues/{n}/comments` for #22–#47 (101 requests); `/rulesets` and `/rules/branches/dev` read without a token on 6 Dec. 4 Dec audit: GitHub REST API without a token, with `Invoke-RestMethod`: `GET /repos/Hamid9211/auralis_semester_project/pulls?state=all&per_page=100` (1 request) and `GET /pulls/{n}/reviews` for #22–#34 (13 requests). Plus `GET /rate_limit` (not counted by GitHub) and `GET /rules/branches/dev`, which was refused with 403 because the unauthenticated hourly limit of the network was used up. 16 requests in total, under the limit of 60. Merger taken from the author of the merge commit |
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
| Muhammad Hamid Quyyum | `3e0a7c6` test(reports): full queue → 503 (CA-10) | collection error: `QueueFullError` does not exist | `350ca3c` fix(reports) | 354 passed; to be verified by the auditor (Uzair) in the PR review |
| Muhammad Hamid Quyyum | `dcdb508` test(reports): another patient's report (CA-13) | 13 failed, 339 passed | `b00d9ed` fix(reports) | 352 passed; to be verified by the auditor (Uzair) in the PR review |
| Muhammad Hamid Quyyum | `c3d3fca` test(reports): three more layouts (R3) | 2 failed, 349 passed | `a01d6ed` fix(reports) | 351 passed; to be verified by the auditor (Uzair) in the PR review |
| Muhammad Hamid Quyyum | `09fa6cf` test(reports): cut-off LLM answer (DF-SYS-03) | 3 failed, 383 passed | `3031d95` fix(reports) | 386 passed; to be verified by the auditor (Uzair) in the PR review |
| Muhammad Hamid Quyyum | `d474a27` test(reports-ui): upload checks | 6 failed, 174 passed (2 test files fail) | `e0a4f87` feat(reports-ui) | 194 passed; to be verified by the auditor (Uzair) in the PR review |

Hamid's pairs were re-run on 6 Dec by Hamid in a temporary `git worktree` outside the repository: `pytest -q` for the backend, and `npx vitest run` with the repository's `node_modules` linked in for the frontend.

Other observations:
- **Scan of all 59 M3 commits (4 Dec), repeated on 6 Dec for all 105 commits without merges in `m2-baseline..9515162`:** one `feat:` commit changes a test file (`df547ee`, AU-01). No `test:` commit contains production code. No `feat:`/`fix:`/`refactor:` commit by Hamid changes a test file (to be verified by the auditor (Uzair) in the PR review).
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
| #35 | Ahmaduzairshah12 | dev | Hamid9211 | 4 Dec 00:22:06 → 17:06:05 (16 h 43 min) | `c2dc95e` | Hamid |
| #36 | Hamid9211 | dev | Mahotta | 4 Dec 20:10:14 → 20:34:34 (24 min) | `19b7299` | Uzair |
| #37 | Hamid9211 | dev | Mahotta | 4 Dec 20:10:18 → 20:35:52 (25 min) | `dfeb0b5` | **Hamid (author)** |
| #38 | Hamid9211 | dev | Mahotta | 4 Dec 20:10:22 → 20:36:16 (25 min) | `16bbc3a` | **Hamid (author)** |
| #39 | Hamid9211 | dev | Mahotta | 4 Dec 20:10:27 → 20:36:42 (26 min) | `8b9fb0b` | **Hamid (author)** |
| #40 | Hamid9211 | dev | Ahmaduzairshah12 | 4 Dec 20:10:31 → 21:28:50 (1 h 18 min) | `65e799c` | Uzair |
| #41 | Hamid9211 | dev | Mahotta | 4 Dec 20:10:35 → 20:36:53 (26 min) | `1f96903` | **Hamid (author)** |
| #42 | Hamid9211 | dev | Mahotta | 4 Dec 20:10:39 → 20:35:20 (24 min) | `d6b3bc9` | **Hamid (author)** |
| #43 | Hamid9211 | dev | Ahmaduzairshah12 | 4 Dec 22:30:29 → 5 Dec 01:08:42 (2 h 38 min) | `98e39de` | Uzair |
| #44 | Hamid9211 | main (release) | Ahmaduzairshah12 | 5 Dec 23:25:43 → 23:27:13 (1 min 30 s) | `8842625` | Uzair |
| #45 | Hamid9211 | dev | Ahmaduzairshah12 | 5 Dec 23:36:03 → 23:39:18 (3 min 15 s) | `68bd90b` | Uzair |
| #47 | Hamid9211 | dev | Ahmaduzairshah12 | 6 Dec 00:52:58 → 00:56:58 (4 min; 13 commits) | `9515162` | Uzair |

6 Dec update (#35–#47): #46 was opened from the same branch as #47 and closed without merging, so it is not counted.

- **13 of 13 merged PRs (4 Dec), and 25 of 25 merged PRs from #22 to #47 (6 Dec), have an approval by a non-author before the merge.** No PR was merged without one, so there is no nonconformity of that kind. This confirms GQM M3.1 (100% since PR #16).
- All have base `dev` except the release PR #44 (`dev` → `main`), and all were merged with a merge commit (no squash, no rebase).
- Reviews by `copilot-pull-request-reviewer[bot]` on #22 are not counted.
- Process gaps: #23 was merged by its own author, and so were #37, #38, #39, #41 and #42, each after Mahotta's approval (AU-02, to be verified by the auditor (Uzair) in the PR review). The five reviews of Uzair's PRs took 65 s to 4 min 43 s; Hamid's PRs #36–#42 were approved 24 to 26 min after opening (#40 after 1 h 18 min), and #44, #45 and #47 within 4 min (AU-03).
- Review texts (6 Dec, all human reviews and comments): "Approved looking fine" (#22), "Looks fine add comment for better knowing" (#23), "Looks good" (#24), "looks good to me" (#35), "Ok" (#36, #37 conversation; #45), "Ok good" (#40), "Good" (#43), "Approved" (#44, #47). There were no inline comments and no requested changes.

### C3. CI gates (`ci.yml` at `97f2a9f`)

| Gate (SQAP §4.4 / CLAUDE.md §2.5) | `ci.yml` | Local run on this branch, 4 Dec |
|---|---|---|
| `pylint app --fail-under=8.0` | line 26 | 10.00/10 |
| `pylint --recursive=y tests --rcfile=tests/.pylintrc --fail-under=8.0` | line 29 (CA-04) | 10.00/10 |
| `pytest --cov=app --cov-fail-under=60` | line 32 (CA-18) | 4 Dec: 347 passed; 6 Dec on FINAL: 392 passed, 100% of 1342 statements and 140 branches |
| `npm ci`, `npm run lint`, `npm test -- --run`, `npm run build` | lines 55, 58, 61, 64 (`b190845`) | not changed by this branch |
| gitleaks secret scan (V-09) | lines 67–75 (`5a8d2d0`) | – |

Result: all gates are present; `ci.yml` is unchanged from `97f2a9f` to FINAL (`git diff --stat`). 6 Dec, read without a token: `/rules/branches/dev` requires the `backend` check only, 1 approval, and blocks deletion and force push (`non_fast_forward`); allowed merge methods are merge, squash and rebase. So the `frontend` and `gitleaks` jobs are **not required** checks. Observation AU-06.

### C4. AI log (`docs/ai-usage-log.md`)

| Member | M3 entries before this audit | Note |
|---|---|---|
| Muhammad Abubakar | M3-1 to M3-9 | complete for his merged work |
| Ahmad Uzair Shah | M3-10; M3-11 to M3-16 added with this audit | |
| Muhammad Hamid Quyyum | M3-17 to M3-29 (6 Dec) | added with PRs #43, #45 and #47; to be verified by the auditor (Uzair) in the PR review |

"Modifications made" was empty in every M3 entry at the audit (M3-1 to M3-16). Guidelines §9 requires this field. Observation AU-05. 6 Dec: Hamid's M3-17 to M3-28 were filled in PR #45; the remaining empty fields were drafted from the repository record on the final-docs branch, and each member confirms their own entries in that PR's review. AU-05 was closed on 6 Dec once the shortened M3 entries were confirmed (§4).

### C5. Records in `docs/`

| Record | Owner | At FINAL (`9515162`) + the final-docs branch |
|---|---|---|
| Basis paths, fault seeding, GQM, SQAP §1–4, design integrity, demo script, VA-07 | Abubakar | present (PR #28, #29) |
| SA-8 | Uzair | present (this branch) |
| Final risk register, audit and CAPA, `architecture.md` | Uzair | added on this branch |
| VA-06 usability | Uzair | present: `usability-va06.md` (written by Hamid from Uzair's notes, 6 Dec 2026) |
| SQAP §5–7 and integration | Hamid | present (`sqap.md` §5–7, PR #43; final status on the final-docs branch) |
| Test execution and coverage report, RTM v3 and SCM, GQM final column | Hamid | present: `test-execution.md`, `rtm-v3.md` (PR #43, updated on FINAL), GQM final column in `gqm.md` |

## 4. Nonconformities and observations

| ID | Type | Finding | Evidence | Severity | Owner | Corrective / preventive action | Status |
|---|---|---|---|---|---|---|---|
| AU-01 | Nonconformity (SQAP §4.4: tests and implementation in separate commits) | The `feat:` commit `df547ee` changed how three tests from `87f97f2` drive the input: `userEvent.type` → `fireEvent.change`, assertions unchanged ("searches only after 200 ms without typing", "does not search for empty or blank text", "does not search for more than 50 characters and says why") | `git show df547ee -- frontend/src/pages/MealsPage.test.tsx`. Re-run: the `87f97f2` version of the three tests against the `df547ee` implementation **times out** (3 × `TestTimeoutError` at 5000 ms), because `userEvent` waits on a timer that Vitest's fake timers do not advance. So those three tests could not have turned green unchanged; their red state at `87f97f2` came from the missing component, not only from the missing behaviour | Minor (assertions and behaviour unchanged; the other 10 tests of `87f97f2` were untouched) | Ahmad Uzair Shah | Corrective: no history rewrite (rulesets forbid it); recorded here and in the SE431 report. Preventive: a change to a test found while implementing goes in its own `test:` commit before the `feat:` commit, with the reason in the message; the reviewer checks that `feat:`/`fix:` commits change no test file (the scan in C1) | Open; to be verified by Abubakar |
| AU-02 | Nonconformity (CLAUDE.md §2.3: another member merges) | PR #23 was merged by its author | Merge commit `5228dc7` by Mahotta; PR author Mahotta; approval by Hamid9211 at 21:51:41, merge at 21:51:50 | Minor (it had a non-author approval, and the rulesets allow it) | Muhammad Abubakar; Muhammad Hamid Quyyum for the recurrences | Preventive: the reviewer merges. Not repeated in #24–#36. **Recurred** (6 Dec data): #37, #38, #39, #41 and #42 were merged by their author Hamid9211 after Mahotta's approval (C2). Note on the criterion: SQAP §4.4 as amended on 5 Dec says "one approval by a non-author (anyone may then merge)", while CLAUDE.md §2.3 says another member merges; the auditor decides which criterion applies | #23: closed, to be verified by Hamid. #37–#42: to be verified by the auditor (Uzair) in the PR review |
| AU-03 | Observation (review depth, SQAP §4.1) | All five of Uzair's PRs were approved within 5 minutes of being opened; #31 (8 commits, 1,390 lines added) in 65 s. 6 Dec data: Hamid's #36–#42 approved 24–26 min after opening (#40 1 h 18 min), #44, #45, #47 within 4 min (#47: 13 commits); no review in M3 requested changes, and the review texts are one to four words | C2 table | Minor | Muhammad Abubakar (reviewer), Ahmad Uzair Shah (author) | Preventive: open PRs earlier, before the merge is needed; the reviewer leaves at least one comment or a checklist note (test-first order, base branch, AI-log entry) | Open; to be verified by Hamid (Uzair's PRs); to be verified by the auditor (Uzair) in the PR review (Hamid's PRs) |
| AU-04 | Observation (schedule, R7) | No M3 commits or PRs by Hamid at `97f2a9f`; A4, B1, B2, B4, RF-3 and his records are not merged one day before G2 (Sat 5 Dec) | `git shortlog -sn --no-merges m2-baseline..origin/dev`: Abubakar 42, Uzair 17; C2 table | Major (several CAPA items and risks depend on it) | Muhammad Hamid Quyyum | Merge the open work before G2 or record what is deferred | 6 Dec data: Hamid's PRs #36–#42 were opened on 4 Dec 20:10 UTC and merged 21:15–21:35 UTC (5 Dec 02:35 PKT at the latest), and #43 (records) on 5 Dec 01:08 UTC, before G2 (5 Dec night). Nothing was deferred. DF-SYS-02 to 04 were fixed after the freeze (PR #47, 6 Dec). Proposed: closed; to be verified by the auditor (Uzair) in the PR review |
| AU-05 | Observation (Guidelines §9) | "Modifications made" is empty in all M3 AI-log entries | `docs/ai-usage-log.md`, M3-1 to M3-16. Closure: M3 entries shortened and confirmed: Abubakar M3-1 to M3-9 and M3-31 (commit `1f96732`); Uzair M3-10 to M3-16 and M3-30 in his review of this PR; Hamid's M3-17 to M3-29 shortened from his own entries of PR #45, meaning unchanged. | Minor | each member for their own entries | Fill in before the `m3-final` tag | **Closed** 6 Dec 2026. Before closure: Hamid's M3-17 to M3-28 filled (PR #45); the other empty fields drafted from repository evidence on the final-docs branch, each marked "confirmed by <member>" |
| AU-06 | Observation (SQAP §4.4 recommendation) | The `frontend` and `gitleaks` jobs are not required status checks (confirmed 6 Dec), and the rulesets allow squash and rebase although the team uses merge commits only | 6 Dec, without a token: `GET /rules/branches/dev` → required status checks `backend` only; `allowed_merge_methods` merge, squash, rebase; `/rulesets` shows "for dev" and "for main" active, last updated 22 Nov 2026. 4 Dec: request refused (403, rate limit) | Minor | Muhammad Hamid Quyyum (rulesets) | Add `frontend` and `gitleaks (V-09)` as required checks and restrict merge methods to "merge" (also `rtm-v3.md` §3.2) | Open: the settings are not changed; to be verified by the auditor (Uzair) in the PR review |
| AU-07 | Observation (VA-06 record) | The VA-06 usability walkthrough is not recorded yet, so NFR-05 has no validation record and DF-VA06-n is unknown | C5 | Minor | Ahmad Uzair Shah | Write `docs/m3/usability-va06.md` from the walkthrough notes | **Closed** 6 Dec 2026: `usability-va06.md` written from Uzair's notes; DF-VA06-1 to 3 raised. Corrected later on 6 Dec: NFR-05 is P (partly met: reading met, meal 6 interactions not met), DF-VA06-4 raised |

No PR was merged without a non-author approval in M3.

## 5. CAPA register (status at FINAL, `9515162`)

Sources: SE431 M2 report, Table XXIV (CA-01 to CA-19); `static-analysis-sa8.md` (CA-20); `fresh-install-va07.md` (DF-VA07-n); this document (AU-n). "Verified by" names a member other than the owner (SQAP §4.1).

### 5.1 CA-01 to CA-20

| ID | Source | Problem | Owner | M2 status | M3 status | Evidence | Verified by |
|---|---|---|---|---|---|---|---|
| CA-01 | SA F-01 | 28 false-positive E1136 errors | Hamid | Closed | Closed | `9c602db`; SA-8: 5 of 6 per-file suppressions still needed | Uzair (SA-8) |
| CA-02 | SA F-02 | Helper name hid a parameter | Uzair | Closed | Closed | `93f805f`, PR #18 | Abubakar (pending) |
| CA-03 | SA F-03 | Inconsistent returns | Uzair | Closed | Closed | `b646701`, PR #18 | Abubakar (pending) |
| CA-04 | SA F-04 | Tests never statically analysed | Uzair | Closed | Closed | `3214576`, PR #18; `ci.yml` line 29; 10.00/10 at `97f2a9f` | Abubakar (pending) |
| CA-05 | SCM, R8 | Commits concentrated in one account | Hamid | Open | **Open**: reviews part done (25 of 25 merged PRs #22–#47 with a non-author approval). Commit share measured on FINAL (6 Dec): without merges since `m2-baseline`, Abubakar 42, Hamid 40, Uzair 23, all from the members' own accounts; with merges 48 / 60 / 29 | C2; R8; `gqm.md` M3.3 | proposed: closed; to be verified by the auditor (Uzair) in the PR review |
| CA-06 | R9 | Reports stay pending after a restart | Hamid | Closed | Closed | `e27e65f`, `94b80f2`, PR #10; tests pass at `97f2a9f` | Abubakar (M2) |
| CA-07 | Test review | Three boundaries untested | Uzair | Open (M3) | **Closed** | `e9e6ef5` (TC-RA-11), `bd0861e` (TC-WB-01), `7f02558` (TC-GL-02); PR #30, merge `e516abf` | Abubakar (pending) |
| CA-08 | SA F-08 | 2 × R0801 duplicate schema fields | Uzair | Open (M3) | **Closed** | RF-1 `50799ac`, PR #33, merge `97f2a9f`; `pylint app` 10.00/10 with 0 R0801 (SA-8) | Abubakar (pending) |
| CA-09 | SCM, PR #5 | PR merged into `main` instead of `dev` | Hamid | Closed | Closed | `a44efde`; 0 wrong-base PRs in #22–#47 (C2; #44 into `main` is the intended release PR) | Uzair (this audit) |
| CA-10 | INS-01 D-01 (C8) | Upload queue unbounded (R13) | Hamid | Open (M3) | **Closed** | test `3e0a7c6` (failed first), fix `350ca3c`; PR #37, merge `dfeb0b5`; `MAX_QUEUED_REPORTS` (default 20), 503 `queue_full` | Abubakar (PR #37 approval) |
| CA-11 | INS-01 D-03 (C3) | Re-upload not atomic | Hamid | Closed | Closed | `82cbb36`, `7a82b5a`, PR #19 | Abubakar (M2) |
| CA-12 | INS-01 D-04 (C6) | File name written to the log | Hamid | Closed | Closed | `d4b2630`, `fe752bf`, PR #19 | Abubakar (M2) |
| CA-13 | INS-01 D-05 (C9) | No ownership check on a report (R14) | Hamid | Open (M3) | **Closed** | RF-4 `a7bc87b`; tests `dcdb508` (13 failed first), fix `b00d9ed`; PR #38, merge `16bbc3a` | Abubakar (PR #38 approval) |
| CA-14 | INS-01 D-07 (C5, C12) | Template fallback unguarded | Hamid | Closed | Closed | `911a2de`, `92eaee9`, PR #19 | Abubakar (M2) |
| CA-15 | INS-01 D-08 | Empty stem `.pdf` accepted | Hamid | Closed | Closed | `2ce03ff`, `2f35db1`, PR #19 | Abubakar (M2) |
| CA-16 | INS-01 D-09 (C11) | MiB/MB message | Hamid | Closed | Closed | `fda5b70`, `e26718c`, PR #19 | Abubakar (M2) |
| CA-17 | INS-01 D-11 (C10) | `thread-safety.md` not updated | Hamid | Closed | Closed | `9fb5398`, PR #19 | Abubakar (M2) |
| CA-18 | Report review, NFR-07 | CI did not enforce coverage | Abubakar | Closed | Closed | `7e81d06`, PR #22; `ci.yml` line 32 | Uzair (this audit) |
| CA-19 | SCM | Force push allowed; stale hashes | Hamid | Closed | Closed | `9af53a9`, PR #22; ruleset screenshot in SE431 M2 (Fig. 5). The `dev` ruleset was re-read on 6 Dec without a token: force push (`non_fast_forward`) and deletion are blocked (AU-06) | Abubakar (M2) |
| CA-20 | SA-8 F-09 | Dead `unsubscriptable-object` suppression in `models.py:8` (R10) | Hamid | – | **Closed** | `10ee27f`, PR #40, merge `65e799c`; `--enable=useless-suppression` gives I0021 before and no message after; CI Pylint 10.00/10 on Python 3.12 | Uzair (PR #40 approval) |

### 5.2 Defects from M3 validation and system testing

| ID | Source | Problem | Owner | Status | Evidence |
|---|---|---|---|---|---|
| DF-VA07-1 to DF-VA07-9 | VA-07 (`fresh-install-va07.md` §5) | README setup defects (2 major, 7 minor) | Abubakar | Closed | `7a673f2`, PR #29 (merge `26de004`); Run 2: about 11 minutes, no problems. Follow-up for Hamid's final README: remove the `git checkout dev` line once M3 is merged into `main` |
| DF-SYS-01 | System testing, 4 Dec | `GET /meals/daily-totals` grouped meals by UTC day, so in Pakistan (UTC+5) a meal eaten between local midnight and 05:00 was counted on the previous day, and "today" was the UTC date | Uzair | **Closed** | `ead7c1a` → `9bf6a9c` (backend, `tz_offset_minutes`), `81c12bb` → `fe1d203` (frontend); PR #32, merge `8049d73`. Verified by the new tests (`test_meal_local_day.py`: 11 tests failed at `ead7c1a`, all 346 pass at `9bf6a9c`; 2 frontend tests failed at `81c12bb` and pass at `fe1d203`) and by a retaken screenshot of the Meals page (held by Uzair, not in the repository). Verified by: Abubakar (pending) |
| DF-SYS-02 | System testing, 6 Dec | With a real Groq key the Lab reports page showed the LLM explanation with literal Markdown markers (`**HbA1c 6.8 %** – ...`): the adapter returned the model text unchanged and the prompt did not ask for plain text (severity low) | Hamid | **Closed** | Corrective action: `SYSTEM_PROMPT` asks for plain text without Markdown, and `to_plain_text` in `groq_adapter.py` strips emphasis, headings and bullets (test `5311d57` failed first, fix `1adbdfe`, branch `fix/df-sys-02-llm-markdown`). Verified by the 19 tests in `test_llm_plain_text.py` (382 pass, 100% coverage) and by the screenshots `FR-RA-03_llm_explanation_card_after_fix` and `FR-RA-03_llm_explanation_viewport_after_fix`, retaken after DF-SYS-03 (held by Hamid, not in the repository). Verified by: reviewer of the PR (pending) |
| DF-SYS-03 | DF-SYS-02 re-test, 6 Dec | With `openai/gpt-oss-120b` LLM explanations were cut off mid-sentence and stored as complete: reasoning tokens use the same `MAX_TOKENS = 400` budget (2 of 3 calls ended with `finish_reason` "length") and the adapter never checked `finish_reason` (severity medium) | Hamid | **Closed** | Corrective action: in `groq_adapter.py` a `finish_reason` of "length" raises `ExplanationError`, so the existing template fallback is used, and `MAX_TOKENS` is 1024 (test `09fa6cf` failed first, fix `3031d95`, branch `fix/df-sys-02-llm-markdown`). Verified by the 4 tests in `test_llm_cut_off.py` (386 pass, 100% coverage) and by the re-test with both gpt-oss models (reports 4 and 5 complete, `llm`). Verified by: reviewer of the PR (pending) |
| DF-SYS-04 | DF-SYS-03 re-test, 6 Dec | A fresh install with a valid Groq key never used the LLM: (1) the default `GROQ_MODEL` `llama-3.1-8b-instant` (`core/config.py`, `.env.example`) was shut down by Groq on 16 Aug 2026 (https://console.groq.com/docs/deprecations), so a fresh install with a valid key always used the template; (2) with the replacement `openai/gpt-oss-20b` at the default reasoning effort, hidden reasoning used up the 1024-token budget: 12 direct calls on 6 Dec, default effort 4 of 6 cut off (1003–1022 reasoning tokens), `reasoning_effort="low"` 6 of 6 complete (about 11 reasoning, 215 total tokens); the first re-test fell back to the template (severity low) | Hamid | **Closed** | Corrective action: tests `799bdea` (2 failed: default and `.env.example` still `llama-3.1-8b-instant`), fix `6b00cbf` (default `openai/gpt-oss-20b` in `core/config.py` and `.env.example`, comment pointing to the deprecations page); tests `db6f268` (2 failed: no `reasoning_effort` for gpt-oss), fix `245582d` (the adapter sends `reasoning_effort="low"` when the model starts with `openai/gpt-oss`; other models get no parameter) (branch `fix/df-sys-02-llm-markdown`). Verified by the 4 new tests (392 pass, 100% coverage) and by the re-test: 3 of 3 uploads `done`, `llm`, complete, all 4 values, no Markdown. Observation, not fixed: an empty `GROQ_MODEL=` line in `.env` is read as `""` instead of the default. Verified by: reviewer of the PR (pending) |
| DF-CI-01 | CI, 4 Dec | The unpinned `opentelemetry-api` 1.46.0 (installed through FastAPI) broke FastAPI's telemetry: every request returned 500, and 59 backend tests failed in CI | Hamid | **Closed** | CA-21: pin `opentelemetry-api<1.46` in `requirements.txt` (`aea81ba`, PR #36, merge `19b7299`); reproduced in a fresh Python 3.12 venv (59 failed with 1.46.0, 351 passed with 1.45.2); preventive: pin direct and critical transitive dependencies (`test-execution.md` §6). Verified by: Abubakar (PR #36 approval); to be verified by the auditor (Uzair) in the PR review |
| DF-R3-01 | R3 layout tests, 4 Dec | A Test / Result / Unit / Reference range table was not parsed: PyMuPDF returns each cell on its own line | Hamid | **Closed** | CA-22: the parser gap may end with one line break (test `c3d3fca` failed with 2 failures, fix `a01d6ed`; PR #41, merge `1f96903`). Verified by: Abubakar (PR #41 approval); to be verified by the auditor (Uzair) in the PR review |
| DF-API-01 | CA-13 test design, 4 Dec | An upload for a patient id without a patient row returns 409 "duplicate", because `SqlLabReportRepository.add` maps every `IntegrityError` (here the foreign key) to `DuplicateReportError` | Hamid | **Open** | CA-23: distinguish the UNIQUE violation from other integrity errors in `SqlLabReportRepository.add`. Justification for leaving it open: no effect while there is one patient (D-12: `current_patient_id` always returns patient 1, whose row exists); to be fixed when patients are added. to be verified by the auditor (Uzair) in the PR review |
| DF-VA06-1 | VA-06 (6 Dec) | The meal type was left on its default (Breakfast) for a lunch (T2) (severity low) | Ahmad Uzair Shah (Meals page) | Open, proposed for after M3 | `usability-va06.md` §4. Proposed: default the meal type from the time of day, and/or show the meal type next to Save |
| DF-VA06-2 | VA-06 (6 Dec) | Brown rice was chosen instead of white rice from the suggestions (T2) (severity low) | Ahmad Uzair Shah (Meals page) | Open, proposed for after M3 | `usability-va06.md` §4. Proposed: show the full food name more prominently in the suggestion list and the item list |
| DF-VA06-3 | VA-06 (6 Dec) | The + button steps the portion by 0.5; the participant expected 1 → 2 and named it the most confusing part (T2, final question) (severity low) | Ahmad Uzair Shah (Meals page) | Open, proposed for after M3 | `usability-va06.md` §4. Proposed: label the stepper "portions (½ steps)" or show "1½ portions" |
| DF-VA06-4 | VA-06 (6 Dec) | Logging a meal took 6 interactions, above the NFR-05 target of 4 (T2) (severity medium) | Ahmad Uzair Shah (Meals page) | Open, after M3 | `usability-va06.md` §4–5. Shorten the meal flow and re-run the task; NFR-05 stays P in `rtm-v3.md` until then |

### 5.3 Audit findings

AU-01 to AU-07 as in §4. Closed: AU-05, AU-07. Open: AU-01, AU-03, AU-06. AU-02 (recurrence #37–#42) and AU-04 (proposed closed): to be verified by the auditor (Uzair) in the PR review.

### 5.4 Summary

| | Closed | Open |
|---|---|---|
| CA-01 to CA-20 | 19 (CA-01–04, 06–20) | 1: CA-05 (measured on FINAL; proposed closed, to be verified by the auditor (Uzair) in the PR review) |
| CA-21 to CA-23 (DF-CI-01, DF-R3-01, DF-API-01) | 2 (CA-21, CA-22) | 1: CA-23 (DF-API-01; no effect with one patient, D-12) |
| DF-VA07-1 to -9 | 9 | 0 |
| DF-SYS-01 to DF-SYS-04 | 4 | 0 |
| DF-VA06-1 to -4 | 0 | 4 (usability improvements after M3; NFR-05 at P) |
| AU-01 to AU-07 | 2 (AU-05, AU-07) | 5 (AU-01, AU-02 recurrence, AU-03, AU-04 proposed closed, AU-06) |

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

**6 Dec update (data only, by Hamid; to be verified by the auditor (Uzair) in the PR review).** Hamid's work was merged on 4–5 Dec, before G2. His sampled pairs show red, then green (C1), and the 105-commit scan finds no new mixing of tests and code. All 25 merged PRs had a non-author approval and a merge commit. The new data shows one recurring gap and confirms another: the author merged his own approved PRs #37–#42 (AU-02), and the `frontend` and `gitleaks` jobs are not required checks (AU-06).

## 7. To update after Hamid's PRs merge (done 6 Dec, data only)

- C1: 5 of Hamid's pairs re-run; the commit scan repeated over 105 commits (§3 C1).
- C2: #35–#47 added (§3 C2).
- C4: his entries M3-17 to M3-29 listed (§3 C4); the "Modifications made" drafts are confirmed in the PR review (AU-05).
- C5: records present (§3 C5).
- CAPA: CA-10, CA-13 and CA-20 with commit, PR and merge hashes (§5.1); CA-05 with the FINAL commit counts; DF-CI-01, DF-R3-01 and DF-API-01 (CA-21 to CA-23) added (§5.2); AU-04 and AU-06 updated.
- Still for the auditor: verify every item marked "to be verified by the auditor (Uzair) in the PR review".
