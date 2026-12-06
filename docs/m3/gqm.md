# GQM measurement programme (data to 3 Dec 2026)

Owner: Muhammad Abubakar (data to date). The `m3-final` column is filled by Muhammad Hamid Quyyum on the `m3-final` tag.
Updated to the final build on 6 Dec 2026 by Muhammad Hamid Quyyum; reviewed by Muhammad Abubakar in the PR.

**Final column.** The column headed "final" is measured on FINAL (`9515162`, `dev` after PR #47, to be tagged m3-submission) on 6 Dec 2026, because DF-SYS-02 to DF-SYS-04 were fixed after the `m3-final` freeze. The values first entered for the freeze build `1f96903` were: 363 backend tests, 1322 statements and 134 branches at 100%, mean CC 1.94 (n = 172), 2797 / 1747 LOC in 45 files, 21 of 21 PRs (#22–#42) with a non-author approval, and commits without merges since `m2-baseline` of Abubakar 42, Uzair 23, Hamid 17. The frontend values did not change.

## Goal

| Element | Value |
|---|---|
| Purpose | Evaluate |
| Issue | defect containment and maintainability |
| Object | Auralis (backend, frontend and the development process) |
| Time frame | Milestone 1 to Milestone 3 |
| Viewpoint | the SQA team (Code Wizards) |

**G1:** Evaluate the defect containment and maintainability of Auralis from M1 to M3, from the viewpoint of the SQA team.

| Question | Metrics |
|---|---|
| Q1. Where are defects caught before they reach a baseline? | M1.1 CAPA items by source; M1.2 CAPA status; M1.3 fault-seeding detection rate |
| Q2. Is the code staying maintainable from baseline to baseline? | M2.1 Pylint score; M2.2 radon mean and max cyclomatic complexity; M2.3 test coverage; M2.4 Python LOC of `backend/app`; M2.5 frontend coverage and ESLint findings |
| Q3. Does the process give independent review and shared ownership? | M3.1 % of merged PRs approved by someone other than the author; M3.2 PRs per member; M3.3 commits per member |

Every value below was measured by a command run on 3 Dec 2026; the commands are in the appendix.

## Q1. Where are defects caught?

### M1.1 CAPA items by source (M2 CAPA register, SE431 M2 Table XXIV)

| Source | CAPA IDs | Count | Share |
|---|---|---|---|
| Fagan inspection INS-01 | CA-10, CA-11, CA-12, CA-13, CA-14, CA-15, CA-16, CA-17 | 8 | 42.1% |
| Static analysis (Pylint) | CA-01, CA-02, CA-03, CA-04, CA-08 | 5 | 26.3% |
| SCM (repository and PR history) | CA-05, CA-09, CA-19 | 3 | 15.8% |
| Test design review | CA-07 | 1 | 5.3% |
| Risk register | CA-06 | 1 | 5.3% |
| Report review | CA-18 | 1 | 5.3% |
| **Total** | | **19** | 100% |

Checked against the PDF: every ID CA-01 to CA-19 appears once, with the source given in the register's "Source" column (CA-05 is listed as "SCM, R8").

### M1.2 CAPA status

| Status | At M2 (register) | At M3 (to date) | final |
|---|---|---|---|
| Closed | 14 | to be updated by the audit (Ahmad Uzair Shah) | 19 of CA-01 to CA-20 (CA-10 PR #37, CA-13 PR #38, CA-20 PR #40); M3 defects closed: CA-21 (DF-CI-01), CA-22 (DF-R3-01), DF-SYS-01 to DF-SYS-04, DF-VA07-1 to 9 (`audit-capa.md`) |
| Open | 5 (CA-05, CA-07, CA-08, CA-10, CA-13) | to be updated by the audit | 1 of CA-01 to CA-20 (CA-05, re-measured in M3.3); M3: CA-23 (DF-API-01, no effect with one patient) and the usability findings DF-VA06-1 to 4 (open, for after M3; DF-VA06-4 keeps NFR-05 at P) |

The open items are planned M3 work: CA-07 (B3), CA-08 (RF-1), CA-10 (B1), CA-13 (B2); CA-05 is measured by Q3.

### M1.1b Defects found in M3, by source (final; `test-execution.md` §6, `usability-va06.md`)

| Source | Defects | Count |
|---|---|---|
| System testing of the running app | DF-SYS-01 (4 Dec), DF-SYS-02, DF-SYS-03, DF-SYS-04 (6 Dec, real Groq key) | 4 |
| Usability walkthrough VA-06 | DF-VA06-1, DF-VA06-2, DF-VA06-3, DF-VA06-4 | 4 |
| Fresh install VA-07 | DF-VA07-1 to 9 | 9 |
| CI on a clean environment | DF-CI-01 | 1 |
| New test fixtures (risk R3) | DF-R3-01 | 1 |
| Test design for a CAPA item (CA-13) | DF-API-01 | 1 |
| **Total** | | **20** |

### M1.3 Fault-seeding detection rate (`fault-seeding.md`)

| Suite | Seeded | Killed | Detection rate | final |
|---|---|---|---|---|
| `dev` at `b77452f` (328 tests) | 6 | 5 | 83.3% | not re-run (trend code unchanged since `d8140f8`) |
| with the Part A test (`d8140f8`, 329 tests) | 6 | 6 | 100% | not re-run |

### Interpretation (Q1)

Reviews of the code, not tests, found most recorded defects: the one Fagan inspection found 8 of 19 (42%), more than any other source, and static analysis another 5 (26%). Together, 68% of corrective actions came from static techniques applied before code reached a baseline. Process sources (SCM, report review) found 4, all about gates and history, not product behaviour. The test suite was strong but not complete: it killed 5 of 6 seeded faults; the survivor showed a missing tie case that the basis-path analysis had also flagged, and one added test closed it. Containment depends on the static checks continuing in M3; INS-02 is waived (SQAP 6.3), so M3 relies on Pylint, ESLint, reviews and the seeding result.

**final:** the inspection's two deferred items (CA-10, CA-13) and SA-8's F-09 (CA-20) were closed by test-first fixes in M3, leaving 1 of 20 CAPA items open (CA-05, a process measure). In M3 the dynamic, user-facing techniques found most new defects: system testing found 4 (DF-SYS-01 to 04), the VA-07 install 9 and the VA-06 walkthrough 4 (17 of the 20), against 2 found by CI and new fixtures and 1 by test design (DF-API-01). Three of the four system-test defects (DF-SYS-02 to 04) appeared only with a real LLM key, which no automated test used, so running the real system before release was what contained them.

## Q2. Is the code staying maintainable?

`m1-baseline` (`8e3a680`) holds only placeholder files (`backend/app/.gitkeep`, `backend/tests/.gitkeep`, `requirements.txt`): M1 was the proposal, so there is **no code at M1** and it is not measured.

| Metric | m1-baseline (`8e3a680`) | m2-baseline (`de90c79`) | dev (`b77452f`, 3 Dec) | final (`9515162`) |
|---|---|---|---|---|
| M2.1 Pylint `app` | no code at M1 | 9.98/10 | 9.98/10 | 10.00/10 |
| M2.1 Pylint `tests` (tests/.pylintrc) | no code at M1 | 10.00/10 | 10.00/10 | 10.00/10 |
| M2.2 radon mean CC, functions and methods | no code at M1 | 1.93 (n = 166) | 1.93 (n = 166) | 1.95 (n = 173) |
| M2.2 radon max CC | no code at M1 | 9 (B), `ReportService._validate` and `TimeOfDayLowDetector.detect` | 9 (B), same two | 9 (B), `TimeOfDayLowDetector.detect` and `GroqExplanationAdapter.explain` (`_validate` split by RF-3; `explain` grew with the DF-SYS-03/04 checks) |
| M2.2 functions with CC > 10 | no code at M1 | 0 | 0 | 0 |
| M2.3 backend tests | no code at M1 | 328 passed | 328 passed | 392 passed |
| M2.3 statement coverage (`pytest --cov=app`) | no code at M1 | 100% (1287 statements) | 100% (1294 statements) | 100% (1342 statements) |
| M2.3 branch coverage (`--cov-branch`) | no code at M1 | 99% (132 branches, 3 partial) | 99% (132 branches, 3 partial) | 100% (140 branches, 0 partial) |
| M2.4 Python LOC, `backend/app` (radon raw LOC / SLOC) | no code at M1 | 2666 / 1689 (41 files) | 2678 / 1696 (42 files) | 2831 / 1770 (45 files) |
| M2.5 frontend statement coverage (`npm run coverage`) | no code at M1 | no frontend at M2 | 95.29% (branches 90.87%), 110 tests | 95.36% (branches 90.44%), 230 tests |
| M2.5 ESLint errors / warnings | no code at M1 | no frontend at M2 | 0 / 0 (48 files) | 0 / 0 (55 files) |

### Interpretation (Q2)

The backend's maintainability indicators did not move between `m2-baseline` and `dev`: Pylint 9.98, mean CC 1.93, no function above 10, 100% statement coverage. The 12-line growth is RF-2 (`api/trends.py`, one new file). The Pylint deduction is still the two R0801 duplicate-code messages (CA-08), which RF-1 targets. The two most complex functions (CC 9) are both covered by basis-path tests (`_validate` in M2, the detector in M3), and RF-3 is planned to split `_validate`. The frontend joined at 95% coverage with no lint findings, so the M3 additions did not lower the quality level. These figures are for code size and structure; they do not measure readability, which the reviews cover.

**final:** maintainability held while the code grew by 153 LOC and 64 tests since `dev` of 3 Dec: Pylint rose to 10.00 (R0801 removed by RF-1), coverage reached 100% of statements and branches, mean CC is 1.95 with no function above 10. RF-3 removed one CC-9 function, but the DF-SYS-03/04 fixes brought `GroqExplanationAdapter.explain` to CC 9, so there are again two functions at 9; both are covered by dedicated tests.

## Q3. Does the process give independent review and shared ownership?

Data from the GitHub REST API (`/repos/Hamid9211/auralis_semester_project/pulls?state=all&per_page=100`, and `/pulls/{n}/reviews` for each merged PR), fetched 3 Dec 2026 without a token. 25 PRs: 23 merged, 2 closed without merge (#2, #9), 0 open. Reviews by `copilot-pull-request-reviewer[bot]` are not counted.

### M3.1 Merged PRs approved by someone other than the author

| PRs | Merged | Approved by a non-author | % |
|---|---|---|---|
| #1–#15 (before the rulesets, CA-09) | 13 | 5 (#5, #8, #10, #11, #12) | 38.5% |
| #16–#25 (after the rulesets) | 10 | 10 | 100% |
| **All** | **23** | **15** | **65.2%** |

Merged without a non-author approval: #1, #3, #4, #6, #7, #13, #14, #15.

### M3.2 PRs per member

| Member (GitHub login) | PRs opened | Merged | Of which work PRs into `dev` |
|---|---|---|---|
| Muhammad Hamid Quyyum (Hamid9211) | 18 | 16 | 6 (#3, #10, #11, #17, #19, #20); the other 12 are baseline, sync or `main` PRs (#1, #2, #4, #5, #7, #8, #9, #13, #14, #15, #16, #21) |
| Muhammad Abubakar (Mahotta) | 5 | 5 | 5 (#6, #22, #23, #24, #25) |
| Ahmad Uzair Shah (Ahmaduzairshah12) | 2 | 2 | 2 (#12, #18) |

### M3.3 Commits per member (`git shortlog -sne --all`, with `.mailmap`)

| Member | Commits incl. merges | Share | Without merges (`--no-merges`) | final (`git shortlog -sne 9515162`) |
|---|---|---|---|---|
| Muhammad Hamid Quyyum | 65 | 48.5% | 56 | 122 (51.3%); 96 without merges |
| Muhammad Abubakar | 52 | 38.8% | 41 | 70 (29.4%); 57 without merges |
| Ahmad Uzair Shah | 17 | 12.7% | 17 | 46 (19.3%; the no-reply address is mapped since PR #45); 40 without merges |
| **Total** | **134** | 100% | **114** | **238**; 193 without merges. M3 window only (`--no-merges m2-baseline..9515162`): Abubakar 42, Hamid 40, Uzair 23 |

Measured before the `.mailmap` branch is merged, with the `.mailmap` file in the working tree. `--all` includes two local commits from 3 Dec not yet pushed (`d8140f8`, `6749f08`, both Abubakar); on `origin/dev` alone the counts are 65 / 47 / 17. In M2 the history from `m1-baseline` to the CA-06 branch had 52 commits, 37 by Hamid and 15 by Abubakar (SE431 M2, SCM section).

### Interpretation (Q3)

Independent review became the rule once it was enforced: before the rulesets only 38% of merged PRs had a non-author approval; since PR #16 every merged PR has one (10 of 10). The preventive action of CA-09 and CA-19 worked, and it is a tool setting, not a habit. Ownership is more spread than in M2 (Abubakar went from 15 of 52 commits to 52 of 134), but it is still uneven: Uzair has 13% of commits and 2 PRs, so risk R8 (contribution concentrated in one member) stays open until his M3 work (A3, B3, RF-1) is merged. The `m3-final` column will show whether it was reduced.

**final:** independent review held for the whole of M3: 25 of 25 merged PRs (#22–#47, without #46, closed unmerged) were approved by a non-author before merging (`rtm-v3.md` §3.3). Ownership is spread across all three members: merged M3 PRs Hamid 11, Abubakar 8, Uzair 6; commits since `m2-baseline` without merges Abubakar 42, Hamid 40, Uzair 23. So R8 is reduced, although Uzair's share stays the smallest. The remaining weakness is review depth: no review requested changes, and the review texts are one to four words ("Ok", "Good", "Looks good", AU-03).

## Appendix: commands

```
# Q2, in git worktrees of m1-baseline, m2-baseline and origin/dev (backend/.venv of the repo)
pylint app
pylint --recursive=y tests --rcfile=tests/.pylintrc
pytest -q --cov=app
pytest -q --cov=app --cov-branch
radon cc -a -s app            # radon 6.0.1; mean and max over functions and methods from radon cc -j app
radon raw -s app
cd frontend; npx eslint . -f json; npm run coverage

# Q3
Invoke-RestMethod https://api.github.com/repos/Hamid9211/auralis_semester_project/pulls?state=all"&"per_page=100
Invoke-RestMethod https://api.github.com/repos/Hamid9211/auralis_semester_project/pulls/<n>/reviews?per_page=100
git shortlog -sne --all
git shortlog -sne --all --no-merges
git shortlog -sne origin/dev
```
