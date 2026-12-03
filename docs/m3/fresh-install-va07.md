# Fresh-install check (VA-07, NFR-08)

Owner: Muhammad Abubakar. Date: 3 December 2026. Testers: Claude Code, an AI agent (Runs 1 and 2, logged times) and Zain Jamshed (Runs Z1 and Z2, reported times). Observer: Muhammad Abubakar.

## 1. Purpose

VA-07 checks NFR-08: *someone new to the project can set up and run Auralis from the README in under 15 minutes.* The README was followed literally, on an empty folder, and each step was timed. Every gap in the README was recorded as a defect, fixed, and checked by a second run.

**Deviation from the plan.** VA-07 planned a member of the paired team as the tester. The tester was **Claude Code (Anthropic), an AI agent**, run from Muhammad Abubakar's laptop; **Muhammad Abubakar was the observer**: he confirmed the browser checks himself and watched the run. Reason: the observer chose to run the check this way so that the README could be checked and fixed before Hamid finalises it on 6 December. Zain Jamshed then ran the setup himself with both READMEs (section 4b). Consequences for the agent runs (Runs 1 and 2):

- The agent ran the README commands without reading or typing time, so the totals below are **machine time plus the time to recover from each problem**; a person would take longer.
- The agent applied the smallest fix a newcomer could reasonably guess for each problem; a person might take longer to find it.

The pass criteria were decided before Run 1 and are the same for both runs:

1. `Invoke-RestMethod http://localhost:8000/api/health` returns `status: ok`;
2. `POST /api/glucose` with `{value_mg_dl: 120, context: "fasting", measured_at: now with offset}` returns 201;
3. `GET /api/trends?days=7` includes that reading;
4. the frontend dev server responds on http://localhost:5173;
5. after the timer stops, the observer opens http://localhost:5173 and confirms the green "API online" dot and the reading on the Glucose and Trends pages.

## 2. Environment

| Item | Value |
|---|---|
| Date | 3 December 2026 |
| Machine | Muhammad Abubakar's laptop, Windows 11 Home 10.0.26200 (build 26200) |
| Shell | Windows PowerShell 5.1.26100 |
| Git / Python / Node / npm | 2.55.0.windows.5 / 3.12.10 / v26.14.0 / 11.21.3 |
| PowerShell execution policy | CurrentUser already `RemoteSigned` (so `activate` worked; see DF-VA07-8) |
| Folders | `C:\va07-run1`, `C:\va07-run2`, empty at the start, deleted afterwards |
| Repository | `https://github.com/Hamid9211/auralis_semester_project`; `dev` at `28325d0` (PRs #26, #27, #28 merged) |

**Cache caveat.** This laptop already had the pip and npm caches from earlier work, so `pip install` (about 1.5 min) and `npm install` (about 15 s) were faster than on a new machine, where both download everything.

## 3. Run 1: the README as it was (`main` at `de90c79`, then `dev` at `28325d0`)

`git clone` gives the default branch `main`, and the README there was followed. Timer started when the clone started.

| # | Step (README) | Start | End | Minutes | Problem |
|---|---|---|---|---|---|
| 1 | `git clone ...`, `cd auralis_semester_project` | 19:58:40 | 19:58:41 | 0.0 | Clones `main`, which has no frontend (found at step 7) |
| 2 | `cd backend`, `python -m venv .venv` | 19:58:49 | 19:59:01 | 0.2 | No prerequisites listed (DF-VA07-7); none missing on this laptop |
| 3 | `.venv\Scripts\activate` | 19:59:01 | 19:59:01 | 0.0 | Worked here only because the execution policy was already set (DF-VA07-8) |
| 4 | `pip install -r requirements.txt` | 19:59:01 | 20:00:40 | 1.7 | None (a "new pip release" notice) |
| 5 | `copy ..\.env.example ..\.env` | 20:00:40 | 20:00:40 | 0.0 | None |
| 6 | `uvicorn app.main:create_app --factory --reload` | 20:00:47 | 20:00:52 | 0.1 | None. The terminal is now busy and the README does not say to open a second one (DF-VA07-5) |
| – | (measurement wait) | 20:00:52 | 20:02:18 | 1.4 | Not a README problem: the agent's health poll used a 1 s timeout, and `localhost` takes about 2 s in PowerShell 5.1 (IPv6 first). The server log shows startup complete at 20:00:52 |
| 7 | Tests: `cd backend`, `pytest ...`, both `pylint` runs (new terminal) | 20:02:40 | 20:04:18 | 1.6 | `ModuleNotFoundError: No module named 'fastapi'`: a new terminal does not have the venv active and the README does not say to activate it (DF-VA07-4). Fix guessed: `.venv\Scripts\activate`. Then 328 passed, 100% coverage, Pylint 9.98 and 10.00. Stale line "once the static-analysis fixes are merged" (DF-VA07-6) |
| 8 | Frontend: `cd frontend` | 20:04:26 | 20:04:26 | 0.0 | From `backend\`: `Cannot find path '...\backend\frontend' because it does not exist` (DF-VA07-2). Fix guessed: `cd ..\frontend` |
| 9 | `npm install` | 20:04:26 | 20:04:32 | 0.1 | `npm error enoent`: on `main`, `frontend\` holds only `.gitkeep`; the README says "`frontend/` is still empty" (DF-VA07-1, DF-VA07-6). Fix guessed: the code is on `dev` |
| 10 | (fix) `git checkout dev` | 20:04:40 | 20:04:49 | 0.2 | `error: The following untracked working tree files would be overwritten by checkout: frontend/package-lock.json`: the failed `npm install` left a lock file (DF-VA07-3). Fix: delete it, check out `dev` again (the running API reloaded itself) |
| 11 | `npm install` | 20:04:49 | 20:05:06 | 0.3 | None |
| 12 | `npm run dev` | 20:05:13 | 20:05:15 | 0.0 | None. No step says how to check that the app works (DF-VA07-9) |
| 13 | Pass criteria 1–4 | 20:05:15 | 20:05:26 | 0.2 | All passed: health ok; POST 201 (id 1); the reading is in `/trends?days=7`; frontend 200 |

**Run 1 total: 19:58:40 to 20:05:26 = 6 min 46 s** (5 min 20 s without the 1.4 min measurement wait). **Pass** against 15 minutes, but only after four workarounds that a newcomer would have to guess (DF-VA07-1 to -4).

Criterion 5: the observer opened http://localhost:5173 and confirmed the green "API online" dot and the reading on the Glucose and Trends pages (**yes**, 3 Dec 2026, about 20:06).

## 4. Run 2: the fixed README (`docs/va07-fresh-install` at `7a673f2`)

The README steps were followed literally: clone, `git checkout docs/va07-fresh-install` (instead of `git checkout dev`, so the fixed README was tested before its merge), backend in terminal 1, frontend in terminal 2, both from the repository root.

| # | Step (fixed README) | Start | End | Minutes | Problem |
|---|---|---|---|---|---|
| 1 | Get the code: clone, `cd`, checkout | 20:09:30 | 20:09:42 | 0.2 | None |
| 2a | Backend: `cd backend`, venv, `activate` | 20:09:42 | 20:09:52 | 0.2 | None |
| 2b | `pip install -r requirements.txt` | 20:09:52 | 20:11:14 | 1.4 | None |
| 2c | `copy ..\.env.example ..\.env` | 20:11:14 | 20:11:14 | 0.0 | None |
| 2d | `uvicorn ...` (terminal 1) | 20:11:14 | 20:11:18 | 0.1 | None |
| 3 | Frontend (terminal 2): `cd frontend`, `copy .env.example .env`, `npm install` | 20:11:27 | 20:11:42 | 0.3 | None |
| 3 | `npm run dev` | 20:11:42 | 20:11:44 | 0.0 | None |
| 4 | Pass criteria 1–4 | 20:11:44 | 20:11:46 | 0.0 | All passed: health ok; POST 201 (id 1); the reading is in `/trends?days=7`; frontend 200 |

**Run 2 total: 20:09:30 to 20:11:46 = 2 min 16 s. Pass** against 15 minutes, with no problems and no workarounds.

The "Tests and static analysis" section was then run in a new terminal as the fixed README says (20:11:53 to 20:13:03, 1.2 min): 329 passed, Pylint 9.98 and 10.00. Including it, Run 2 took 3 min 33 s.

Criterion 5: the observer opened http://localhost:5173 and confirmed the green "API online" dot and the reading on the Glucose and Trends pages (**yes**, 3 Dec 2026, about 20:13).

## 4b. Runs by Zain Jamshed (times reported by the tester)

After Runs 1 and 2, **Zain Jamshed** set up Auralis himself on Muhammad Abubakar's laptop, once with the original README and once with the fixed one, with Muhammad Abubakar observing. Unlike the agent runs, his times include reading the README, typing the commands and working out each fix. The times are approximate, as reported by Zain; they were not logged with `Get-Date`.

| Run | README | Reported total | Problems met | Result |
|---|---|---|---|---|
| Z1 | original (`main`, then `dev`) | about 21 min | the same as Run 1 (DF-VA07-1 to -5, -7, -9); no new defect | **Fail** (over 15 minutes) |
| Z2 | fixed (`7a673f2`) | about 11 min | none | **Pass** |

Reported step times, Run Z1: clone 1 min; venv 2 min; activate 0.5 min; `pip install` 2 min; `.env` 0.5 min; `uvicorn` 1 min; health check 1 min; tests and Pylint 4 min (DF-VA07-4); `cd frontend` 1 min (DF-VA07-2); `npm install` 1 min (DF-VA07-1); finding the branch and `git checkout dev` 3 min (DF-VA07-3); `npm install` 1 min; `npm run dev` 1 min; checks 2 min.

Reported step times, Run Z2: get the code 1.5 min; venv and activate 1.5 min; `pip install` 2 min; `.env` 0.5 min; `uvicorn` 1 min; frontend `.env` and `npm install` 2 min; `npm run dev` 0.5 min; checks 2 min. The test section was run separately (329 passed, Pylint 9.98 and 10.00) and is not in the 11 minutes.

Criterion 5 was confirmed by the observer after each run (yes, 3 Dec 2026).

## 5. Defects found in Run 1

All corrected in `README.md` by commit `7a673f2` ("docs(readme): fix setup steps found by the fresh-install check (VA-07)") and closed after Run 2.

| ID | Symptom (Run 1) | Severity | Corrective action (`7a673f2`) | Status |
|---|---|---|---|---|
| DF-VA07-1 | `git clone` gives `main`, where `frontend\` holds only `.gitkeep`; `npm install` fails with `enoent` | major | "Get the code" step: `git checkout dev` after the clone, with the reason (M3 is on `dev` until merged into `main`) | closed (Run 2 step 1) |
| DF-VA07-2 | `cd frontend` run from `backend\` fails: "Cannot find path ...\backend\frontend" | minor | Frontend section headed "terminal 2, from the repository root" | closed (Run 2 step 3) |
| DF-VA07-3 | The failed `npm install` leaves `frontend/package-lock.json`, which blocks `git checkout dev` | minor | Follows from DF-VA07-1; with `dev` checked out before `npm install` it cannot happen | closed |
| DF-VA07-4 | `pytest` in a new terminal: `ModuleNotFoundError: No module named 'fastapi'` | minor | Tests section: "in a new terminal ... activate the venv first", with the activate command | closed (Run 2 tests) |
| DF-VA07-5 | `uvicorn` keeps terminal 1 busy; no mention of a second terminal | minor | "You need two terminals"; backend = terminal 1 ("leave this terminal running"), frontend = terminal 2 | closed |
| DF-VA07-6 | Stale lines: "`frontend/` is still empty. Once it is set up:" and "# once the static-analysis fixes are merged" | minor | Both removed | closed |
| DF-VA07-7 | No prerequisites listed | minor | "Prerequisites" section: Git, Python 3.12+, Node.js 20+ with npm | closed |
| DF-VA07-8 | No PowerShell note: on a machine with the default execution policy, `.venv\Scripts\activate` fails with "running scripts is disabled on this system" (not reproduced here, policy already set) | major (latent) | Note with `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` | closed (documented; not reproducible on this laptop) |
| DF-VA07-9 | No way to check the app works; `frontend\.env.example` not mentioned | minor | "Check it works" step (green "API online" dot, reading on Glucose and Trends); optional `copy .env.example .env` | closed (Run 2 criterion 5) |

## 6. Result

**NFR-08 is verified on this laptop with the fixed README.** The agent run took 2 min 16 s of machine time (Run 2), and Zain Jamshed, including reading and typing, took about 11 minutes (Run Z2); both are under 15 minutes with no problems. With the original README, NFR-08 was **not** met by a person: Zain took about 21 minutes (Run Z1), mostly lost on DF-VA07-1 to -4; the agent finished in 6 min 46 s only because it needs no reading time.

Residual risk (medium):

- A first install on a machine with no pip or npm cache downloads everything and will be slower. Zain's run leaves about 4 minutes of margin, so a slow connection or machine could push a first install past 15 minutes.
- Zain's times are approximate (reported, not logged).
- DF-VA07-8 could not be reproduced on this laptop.
- The README tells readers to `git checkout dev`; after M3 is merged into `main` that line must be removed (Hamid, with the final README).

## 7. Raw logs

The timestamps of Runs 1 and 2 come from `Get-Date` logs written during the runs (`run1.log`, `run2.log`); the uvicorn and Vite output was kept until the folders were deleted. The times of Runs Z1 and Z2 were reported by Zain Jamshed.
