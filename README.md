# Auralis

A web-based diabetes self-management system for patients: log glucose readings, see patterns, log meals and their effect on glucose, and get lab reports explained in plain language.

Joint semester project for SE423 (Software Construction and Development) and SE431 (Software Quality Assurance), GIKI. Team: Code Wizards.

| Module | Owner | Status (Milestone 3) |
|---|---|---|
| Core architecture (settings, errors, database, CI) | Muhammad Hamid Quyyum | Done |
| M1 Glucose Logging | Muhammad Abubakar | Done |
| M2 Health Trend Analysis (Strategy pattern) | Muhammad Abubakar | Done |
| M3 Meal and Nutrition Logging | Ahmad Uzair Shah | Done |
| M4 Medical Report Analyzer (Factory Method, Adapter, async workers) | Muhammad Hamid Quyyum | Done |
| React frontend | All members (each owns their module's pages) | In progress: layout, Glucose and Trends done; Meals and Lab reports to come |

## Tech stack

- Backend: Python, FastAPI, SQLAlchemy, SQLite
- Frontend: React (Vite, Tailwind CSS, shadcn/ui, Recharts)
- Quality: pytest, pytest-cov, Pylint, GitHub Actions

## Setup

The commands are for Windows PowerShell; macOS/Linux variants are in the comments. You need two terminals: one for the backend and one for the frontend.

### Prerequisites

- Git
- Python 3.12 or newer (`python --version`)
- Node.js 20 or newer, with npm (`node -v`)

### 1. Get the code

```powershell
git clone https://github.com/Hamid9211/auralis_semester_project.git
cd auralis_semester_project
git checkout dev                 # the Milestone 3 code (frontend included) is on dev until it is merged into main
```

### 2. Backend (terminal 1, from the repository root)

```powershell
cd backend
python -m venv .venv
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
copy ..\.env.example ..\.env    # macOS/Linux: cp ../.env.example ../.env
uvicorn app.main:create_app --factory --reload
```

If PowerShell refuses to run `activate` ("running scripts is disabled on this system"), run this once and try again:

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

The API runs at http://localhost:8000/api and the interactive docs at http://localhost:8000/docs. Leave this terminal running.
`GROQ_API_KEY` in `.env` is optional; without it, lab reports use the template explanation.

### 3. Frontend (terminal 2, from the repository root)

```powershell
cd frontend
copy .env.example .env           # optional; only needed if the API is not at http://localhost:8000/api (macOS/Linux: cp .env.example .env)
npm install
npm run dev                      # http://localhost:5173
```

### 4. Check it works

Open http://localhost:5173. The dot in the top bar is green with the label "API online". Log a glucose reading on the Glucose page and it appears in the list and on the Trends page.

### Tests and static analysis

In a new terminal, from the repository root (activate the venv first, or `pytest` will fail with `No module named 'fastapi'`):

```powershell
cd backend
.venv\Scripts\activate          # macOS/Linux: source .venv/bin/activate
pytest --cov=app --cov-report=term-missing
pylint app --fail-under=8.0
pylint --recursive=y tests --rcfile=tests/.pylintrc
```

Frontend checks, from `frontend/`: `npm run lint`, `npm test -- --run`, `npm run build`.

CI (`.github/workflows/ci.yml`) runs the same checks on every push and pull request.

## Project structure

```
backend/
  app/
    api/             FastAPI routers, Pydantic schemas, dependencies, error handlers
    core/            settings, logging, exception hierarchy
    domain/          dataclasses, enums, interfaces (no framework imports)
    services/        business rules of the modules
    infrastructure/  SQLAlchemy repositories, PyMuPDF and Groq adapters, explanation factory
    main.py          application factory (composition root)
  tests/             pytest suite; *_fakes.py hold in-memory test doubles; fixtures/ holds sample PDFs
frontend/            React app (Vite, TypeScript, Tailwind CSS, Recharts)
  src/
    api/             typed API client and one module per backend resource
    components/      layout, health dot, shared UI components, page parts
    hooks/           shared hooks (e.g. useFieldErrors)
    lib/             pure logic, unit-tested with Vitest
    pages/           one page per module
docs/
  ai-usage-log.md    AI usage log (required by the course guidelines)
  m2/                Milestone 2 design and quality documents (thread-safety strategy)
  m3/                Milestone 3 quality records (basis paths, fault seeding, GQM, SQAP, VA-07)
```

Dependencies point inwards: `api -> services -> domain <- infrastructure`.

## Branch strategy

- `main`: protected; updated only at milestones through a reviewed pull request from `dev`, and tagged (`m1-baseline`, `m2-baseline`, `m3-final`).
- `dev`: integration branch; must build and pass CI.
- `feature/<module>-<short-desc>`: one branch per task, merged into `dev` by pull request after review by another member, using merge commits (no squash).
- `fix/<short-desc>`: defect fixes, same rules as features.
- `docs/<short-desc>`: documentation-only changes, same rules.
- `main` and `dev` are protected by rulesets: a pull request with one approval and a passing `backend` CI check is required, merges must use merge commits, and force pushes and deletion are blocked. GitHub's default branch is `main`, so set the pull request's base to `dev` by hand.

Every feature is committed test-first: a failing test (`test:`), the code that makes it pass (`feat:`), then any clean-up (`refactor:`).
