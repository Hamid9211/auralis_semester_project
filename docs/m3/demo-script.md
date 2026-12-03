# Demo script, Milestone 3 (8 minutes)

Build: the `m3-final` tag. Every member shows the module they own (project guideline: each member demonstrates and defends their own work). Times are targets; the presenter of the next part watches the clock.

## Before the demo (15 minutes earlier)

| # | Task | Who |
|---|---|---|
| 1 | `git switch --detach m3-final`; backend venv active; `.env` with **`GROQ_API_KEY` empty** (the demo must not depend on the network; the template explanation is the expected source) | Hamid |
| 2 | Delete `backend/auralis.db`, start `uvicorn app.main:create_app --factory`, then `cd frontend`, `npm ci`, `npm run dev` | Hamid |
| 3 | Seed data through the UI: 8 glucose readings over the last 7 days (values 62, 110, 205, 95, 190, 140, 210, 120; contexts mixed, three of them after meals and High; two lows near the same time) so Trends shows findings | Abubakar |
| 4 | Seed 4–5 meals over the last 7 days, at least one followed within 2 hours by a High reading | Uzair |
| 5 | Have ready: one sample lab-report PDF, the same PDF again (for 409), and a non-PDF or over-5-MiB file | Hamid |
| 6 | Browser tabs: http://localhost:5173 (Glucose page), the GitHub Actions run of the last merge into `main`, http://localhost:8000/docs | Abubakar |
| 7 | Rehearse with a stopwatch at least once on the demo laptop | All |

## Running order

| Time | Presenter | Part |
|---|---|---|
| 0:00–0:30 | Muhammad Abubakar | Introduction |
| 0:30–3:30 | Muhammad Abubakar | Glucose, Trends, health dot, CI |
| 3:30–5:30 | Ahmad Uzair Shah | Meals (*to confirm when his page is merged*) |
| 5:30–7:45 | Muhammad Hamid Quyyum | Lab reports (*to confirm when his page is merged*) |
| 7:45–8:00 | Muhammad Abubakar | Close |

### 0:00–0:30 Introduction (Abubakar)

"Auralis helps a patient with diabetes log glucose and meals, see patterns, and understand lab reports. FastAPI backend in layers, React frontend, three design patterns, test-first commits, and CI on every pull request. Each of us shows the module we own."

### 0:30–3:30 Glucose, Trends, health dot, CI (Abubakar)

| Time | Action | What to say |
|---|---|---|
| 0:30 | Point at the green dot in the top bar | "The dot polls `/api/health` every 30 seconds: green online, amber when the API answers with an error, red when it cannot be reached." |
| 0:45 | Glucose page: the cursor is already in the value box. Type `112`, press Enter | "Logging takes at most 4 interactions (NFR-05): focus is automatic, time defaults to now, context to fasting. Here it took 2: type and Enter." |
| 1:05 | Type `700`, press Enter | "Client check, 20 to 600 mg/dL. The message is under the field. A server 422 goes to the same place: `useFieldErrors` maps `fields[].field` to the input." |
| 1:20 | Set From/To to the last 2 days, Apply; then Delete one reading | "Readings newest first; the date filter sends ISO times with our offset; Delete returns 204 and the list reloads." |
| 1:45 | Trends page, 7 days | "Time in range with Low / In range / High counts. Points are coloured by level; dashed lines at 70 and 180. The findings come from two Strategy classes, `PostMealHighDetector` and `TimeOfDayLowDetector`, run by `TrendService`." |
| 2:20 | Click 30 days, hover a point | "The period toggle calls `/api/trends?days=30`. The tooltip gives value and level." |
| 2:40 | GitHub Actions tab: the run with `backend`, `frontend`, `gitleaks (V-09)` all green | "Every pull request runs Pylint, pytest with a 60% coverage gate, ESLint, Vitest and the build, and a gitleaks secret scan. Rulesets require one approval from another member; since PR #16 every merge had one." |
| 3:10 | (optional, if on time) `/docs`, the **trends** section | "RF-2 moved `/trends` out of the glucose router; the URL and response did not change, no test changed." |

### 3:30–5:30 Meals (Uzair) — *to confirm when his page is merged*

| Time | Action | What to say |
|---|---|---|
| 3:30 | Type "ric" in the food box | "Autocomplete from `/api/foods?q=` with a 200 ms debounce; the search returns in under 300 ms (NFR-02, timing test)." |
| 3:55 | Add two foods, step one portion up to 1.5 | "Portions from 0.5 to 3 in steps of 0.5; the total carbs and calories update live." |
| 4:20 | Choose Lunch, Save | "Totals equal the sum of item × portion (NFR-01); the server checks it again." |
| 4:40 | Bar chart of the last 7 days | "Daily carbs and calories from `/api/meals/daily-totals`." |
| 5:00 | Meal impact list with a red "High after meal" badge | "M3 reads glucose only through `GlucoseService`, never the readings table (low coupling)." |

### 5:30–7:45 Lab reports (Hamid) — *to confirm when his page is merged*

| Time | Action | What to say |
|---|---|---|
| 5:30 | Upload the sample PDF | "The upload returns 202 with status pending; two async workers take jobs from a bounded `asyncio.Queue` and extract text in a thread. All writes happen under one `asyncio.Lock`." |
| 5:50 | The badge goes pending → processing → done (2-second polling) | "The page polls `/api/reports/{id}` every 2 s until done or failed." |
| 6:10 | Values table with normal / out-of-range badges, and the explanation tagged **Template** | "The LLM key is empty on purpose: the Factory Method returns the template generator, and the same fallback is used when Groq fails or times out (NFR-03). That is the demo-day risk R16." |
| 6:45 | Upload the same PDF again | "409: the duplicate check uses a SHA-256 hash with a UNIQUE constraint, so two concurrent uploads cannot both pass (NFR-04)." |
| 7:05 | Try the non-PDF or > 5 MiB file | "Checked in the browser first, then again on the server (400)." |
| 7:25 | Point at the "not medical advice" note | "Auralis explains; it does not diagnose." |

### 7:45–8:00 Close (Abubakar)

"All four modules share one API client, one error format and one CI pipeline. The quality evidence (basis paths, fault seeding, GQM, risk register and audit) is in `docs/m3/`. Questions?"

## Likely Q&A (one per member)

| Member | Likely question | Short answer |
|---|---|---|
| Muhammad Abubakar | "radon gives `TimeOfDayLowDetector.detect` a complexity of 9, your CFG gives 4. Which is right?" | Both: the CFG and mccabe count statements (3 decisions + 1 = 4); radon also counts the `for` and `if` inside the two comprehensions and the generator in `sorted`, +5. The basis paths use the CFG; the extra conditions were checked one by one, and fault seeding found the one missing case (a tie between groups), which a new test now covers. |
| Ahmad Uzair Shah | "Why does Meals call `GlucoseService` instead of querying the readings table?" | Low coupling and one owner per table: M3 depends on M1's service interface, so a change in how readings are stored cannot break meal impact; the dependency is wired in `main.py`. *(to confirm)* |
| Muhammad Hamid Quyyum | "What happens if two people upload the same PDF at the same moment?" | Both requests compute the hash; the insert is protected by the UNIQUE constraint and the lock, so one gets 202 and the other 409; the 100-upload stress test (VA-03) shows no duplicate processing. *(to confirm)* |

## If something fails during the demo

| Problem | Action |
|---|---|
| Health dot red | The backend stopped: restart uvicorn in its terminal (data stays in SQLite). |
| A page shows an error | Read the message aloud (it is the API's error), reload once, move on; show the same behaviour in `/docs` if needed. |
| Network down | Nothing needed: the demo is local and the LLM is off; skip the GitHub Actions tab and show a screenshot of the run instead. |
