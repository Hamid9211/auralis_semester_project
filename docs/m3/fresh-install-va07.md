# Fresh-install check (VA-07, NFR-08)

Owner: Muhammad Abubakar. Tester: Zain Jamshed. Observer: Muhammad Abubakar. Date: 3 December 2026.

## 1. Purpose

VA-07 checks NFR-08: *someone new to the project can set up and run Auralis from the README in under 15 minutes.* Zain Jamshed followed the README from an empty folder, once with the original README (Run 1) and once with the corrected one (Run 2). The times include reading the README, typing the commands, waiting for installs, checking the results and recovering from problems.

**Deviation from the plan.** VA-07 planned the check on the tester's own machine. It was run on Muhammad Abubakar's laptop, before Hamid finalises the README on 6 December, so that setup problems could be fixed in time.

**How the defects were found.** The README defects (section 5) were first found in a scripted pre-check run with Claude Code (an AI agent; see `docs/ai-usage-log.md`) and fixed in commit `7a673f2`. Zain's Run 1 on the original README met the same problems; his Run 2 checked the fix.

Pass criteria, the same for both runs:

1. `Invoke-RestMethod http://localhost:8000/api/health` returns `status: ok`;
2. `POST /api/glucose` with `{value_mg_dl: 120, context: "fasting", measured_at: now with offset}` returns 201;
3. `GET /api/trends?days=7` includes that reading;
4. the frontend dev server responds on http://localhost:5173;
5. the observer opens http://localhost:5173 and confirms the green "API online" dot and the reading on the Glucose and Trends pages;
6. total time under 15 minutes.

## 2. Environment

| Item | Value |
|---|---|
| Date | 3 December 2026 |
| Tester | Zain Jamshed |
| Observer | Muhammad Abubakar |
| Machine | Muhammad Abubakar's laptop, Windows 11 Home 10.0.26200 (build 26200) |
| Shell | Windows PowerShell 5.1.26100 |
| Git / Python / Node / npm | 2.55.0.windows.5 / 3.12.10 / v26.14.0 / 11.21.3 |
| PowerShell execution policy | CurrentUser already `RemoteSigned` (see DF-VA07-8) |
| Repository | `https://github.com/Hamid9211/auralis_semester_project`; `dev` at `28325d0` (PRs #26, #27, #28 merged) |

**Cache caveat.** This laptop already had the pip and npm caches from earlier work, so the installs were faster than on a new machine, where both download everything.

**Timing.** The times are approximate, as reported by the tester; they were not logged with `Get-Date`.

## 3. Run 1: the original README (`main` at `de90c79`, then `dev` at `28325d0`)

`git clone` gives the default branch `main`, and the README there was followed.

| # | Step (README) | Approx. time | Problem |
|---|---|---:|---|
| 1 | Read instructions, `git clone ...`, `cd auralis_semester_project` | 1 min | Clones `main`, which has no frontend (DF-VA07-1, found at step 9) |
| 2 | `cd backend`, `python -m venv .venv` | 2 min | No prerequisites listed (DF-VA07-7) |
| 3 | `.venv\Scripts\activate` | 0.5 min | Worked only because the execution policy was already set (DF-VA07-8) |
| 4 | `pip install -r requirements.txt` | 2 min | None |
| 5 | `copy ..\.env.example ..\.env` | 0.5 min | None |
| 6 | `uvicorn app.main:create_app --factory --reload` | 1 min | The terminal is now busy; the README does not say to open a second one (DF-VA07-5) |
| 7 | Check the API | 1 min | None |
| 8 | Tests and both Pylint runs, in a new terminal | 4 min | `ModuleNotFoundError: No module named 'fastapi'`: the venv is not active in a new terminal and the README does not say to activate it (DF-VA07-4). After activating: 328 passed, 100% coverage, Pylint 9.98 and 10.00. Stale line "once the static-analysis fixes are merged" (DF-VA07-6) |
| 9 | `cd frontend` | 1 min | From `backend\`: `Cannot find path '...\backend\frontend'` (DF-VA07-2); fixed with `cd ..\frontend` |
| 10 | `npm install` | 1 min | `npm error enoent`: on `main`, `frontend\` holds only `.gitkeep`; the README says "`frontend/` is still empty" (DF-VA07-1, DF-VA07-6) |
| 11 | Find the branch, `git checkout dev` | 3 min | `The following untracked working tree files would be overwritten by checkout: frontend/package-lock.json`, left by the failed `npm install` (DF-VA07-3); deleted it and checked out again |
| 12 | `npm install` | 1 min | None |
| 13 | `npm run dev` | 1 min | No step says how to check that the app works (DF-VA07-9) |
| 14 | Pass criteria 1–4 | 2 min | All passed |

**Run 1 total: about 21 minutes. Fail** against 15 minutes: setup finished, but only after four workarounds the tester had to work out (DF-VA07-1 to -4).

Criterion 5: confirmed by the observer (yes, 3 Dec 2026).

## 4. Run 2: the corrected README (`docs/va07-fresh-install` at `7a673f2`)

Clone, `git checkout docs/va07-fresh-install` (instead of `git checkout dev`, so the corrected README was tested before its merge), backend in terminal 1, frontend in terminal 2, both from the repository root.

| # | Step (corrected README) | Approx. time | Problem |
|---|---|---:|---|
| 1 | Get the code: clone, `cd`, checkout | 1.5 min | None |
| 2a | Backend (terminal 1): `cd backend`, venv, `activate` | 1.5 min | None |
| 2b | `pip install -r requirements.txt` | 2 min | None |
| 2c | `copy ..\.env.example ..\.env` | 0.5 min | None |
| 2d | `uvicorn ...` | 1 min | None |
| 3a | Frontend (terminal 2): `cd frontend`, `copy .env.example .env`, `npm install` | 2 min | None |
| 3b | `npm run dev` | 0.5 min | None |
| 4 | Pass criteria 1–4 | 2 min | All passed |

**Run 2 total: about 11 minutes. Pass** against 15 minutes, with no problems and no workarounds.

The "Tests and static analysis" section was then run in a new terminal as the corrected README says: 329 passed, Pylint 9.98 and 10.00. It is not part of the 11 minutes.

Criterion 5: confirmed by the observer (yes, 3 Dec 2026).

## 5. Defects

All corrected in `README.md` by commit `7a673f2` ("docs(readme): fix setup steps found by the fresh-install check (VA-07)") and closed after Run 2.

| ID | Symptom (Run 1) | Severity | Corrective action (`7a673f2`) | Status |
|---|---|---|---|---|
| DF-VA07-1 | `git clone` gives `main`, where `frontend\` holds only `.gitkeep`; `npm install` fails with `enoent` | major | "Get the code" step: `git checkout dev` after the clone, with the reason (M3 is on `dev` until merged into `main`) | closed (Run 2 step 1) |
| DF-VA07-2 | `cd frontend` run from `backend\` fails: "Cannot find path ...\backend\frontend" | minor | Frontend section headed "terminal 2, from the repository root" | closed (Run 2 step 3a) |
| DF-VA07-3 | The failed `npm install` leaves `frontend/package-lock.json`, which blocks `git checkout dev` | minor | Follows from DF-VA07-1; with `dev` checked out before `npm install` it cannot happen | closed |
| DF-VA07-4 | `pytest` in a new terminal: `ModuleNotFoundError: No module named 'fastapi'` | minor | Tests section: "in a new terminal ... activate the venv first", with the activate command | closed (Run 2 tests) |
| DF-VA07-5 | `uvicorn` keeps terminal 1 busy; no mention of a second terminal | minor | "You need two terminals"; backend = terminal 1 ("leave this terminal running"), frontend = terminal 2 | closed |
| DF-VA07-6 | Stale lines: "`frontend/` is still empty. Once it is set up:" and "# once the static-analysis fixes are merged" | minor | Both removed | closed |
| DF-VA07-7 | No prerequisites listed | minor | "Prerequisites" section: Git, Python 3.12+, Node.js 20+ with npm | closed |
| DF-VA07-8 | No PowerShell note: with the default execution policy, `.venv\Scripts\activate` fails with "running scripts is disabled on this system" (not reproduced here, policy already set) | major (latent) | Note with `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` | closed (documented; not reproducible on this laptop) |
| DF-VA07-9 | No way to check the app works; `frontend\.env.example` not mentioned | minor | "Check it works" step (green "API online" dot, reading on Glucose and Trends); optional `copy .env.example .env` | closed (Run 2 criterion 5) |

## 6. Result

**NFR-08 is verified on this laptop with the corrected README:** about 11 minutes, under 15, with no problems. With the original README it was **not** met (about 21 minutes), mostly because of DF-VA07-1 to -4, so the README correction was needed.

Residual risk (medium):

- A first install on a machine with no pip or npm cache downloads everything and will be slower. Run 2 leaves about 4 minutes of margin, so a slow connection or machine could push a first install past 15 minutes.
- The times are approximate (reported, not logged).
- DF-VA07-8 could not be reproduced on this laptop.
- The README tells readers to `git checkout dev`; after M3 is merged into `main` that line must be removed (Hamid, with the final README).
