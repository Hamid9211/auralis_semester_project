# Software Quality Assurance Plan: Auralis

Structure: IEEE 730-2014 (outline in SE431 M1, Table III). Version for Milestone 3.

| Section | Author | Reviewer |
|---|---|---|
| 1 to 4 | Muhammad Abubakar | Muhammad Hamid Quyyum |
| 5 to 7, integration | Muhammad Hamid Quyyum | Muhammad Abubakar |

## 1. Purpose and scope

This plan defines how the Code Wizards team assures the quality of **Auralis**, a web application for patients with diabetes, across Milestones 1 to 3 of the joint SE423/SE431 project. Auralis has four modules: M1 Glucose Logging, M2 Health Trend Analysis, M3 Meal and Nutrition Logging, and M4 Medical Report Analyzer. It consists of a FastAPI backend (`backend/`), a React frontend (`frontend/`), a SQLite database and a GitHub Actions pipeline.

**In scope:** all code in the repository `Hamid9211/auralis_semester_project`, its tests, CI configuration and documentation; the requirements FR-GL, FR-TA, FR-ML, FR-RA and NFR-01 to NFR-08 (RTM); and the process used to build it (branches, pull requests, reviews, baselines).

**Out of scope:** clinical validation of the guidance texts and lab reference ranges (Auralis is not a medical device and shows a "not medical advice" note); the Groq LLM service itself (only our adapter and its fallback are assured); user accounts and login (decision D-12: one demo patient).

**Quality objectives** (from SE431 M1, Table I, ISO/IEC 25010:2011):

| ID | Characteristic | Objective | Checked by |
|---|---|---|---|
| NFR-01 | Functional correctness | 100% of glucose boundary values and meal totals correct | VA-05 boundary suite (`basis-paths-trends.md` §7) |
| NFR-02 | Time behaviour | food search < 300 ms; 5 MB report < 30 s | VA-04 timing tests |
| NFR-03 | Fault tolerance | template explanation in 100% of LLM failures | VA-02 fault injection |
| NFR-04 | Maturity | 0 errors over 100 concurrent uploads | VA-03 stress test |
| NFR-05 | Operability | log a reading or meal in ≤ 4 interactions; errors next to the field | frontend tests (`GlucosePage.test.tsx`), VA-06 walkthrough |
| NFR-06 | Integrity | schema validation on every endpoint; PDF ≤ 5 MB only; no API key in the repository | API tests; gitleaks secret scan in CI (V-09) |
| NFR-07 | Testability | coverage ≥ 60%; Pylint ≥ 8.0 | CI gates |
| NFR-08 | Installability | set up from the README in < 15 minutes | VA-07 fresh install (`fresh-install-va07.md`) |

## 2. Definitions and acronyms

| Term | Meaning in this plan |
|---|---|
| BVA | Boundary value analysis: test values on and next to each boundary (e.g. 69/70 and 180/181 mg/dL) |
| CAPA | Corrective and preventive action; each defect or process problem gets an ID CA-nn in the CAPA register |
| CFG | Control flow graph of one function, used for basis-path testing |
| CI | Continuous integration: the GitHub Actions workflow `.github/workflows/ci.yml` (jobs `backend`, `frontend`, `gitleaks`) |
| D-nn | Deviation from the M1 design, recorded with a justification (SE423 deviation table, `design-integrity.md`) |
| EP | Equivalence partitioning |
| FR-xx-nn / NFR-nn | Functional / non-functional requirement IDs in the RTM (GL glucose, TA trends, ML meals, RA reports) |
| GQM | Goal-Question-Metric measurement programme (`gqm.md`) |
| INS-nn | A Fagan inspection (INS-01 in M2 on `report_service.py`; INS-02 waived in M3) |
| PR | GitHub pull request; all changes reach `dev` and `main` only through PRs |
| R-nn | A risk in the risk register |
| RF-n | A refactoring recorded with before/after evidence for SE423 |
| RTM | Requirements traceability matrix (v1 at M1, v2 at M2, v3 at M3) |
| SCM | Software configuration management: branches, rulesets, tags (baselines) |
| SQAP | This plan |
| TC-xx-nn | A test case ID in the test design |
| V(G) | Cyclomatic complexity, E − N + 2 of the CFG |
| V-nn / VA-nn | Verification / validation activities of the V&V plan (IEEE 1012-2016, SE431 M2) |
| Baseline | A tagged, reviewed state of `main`: `m1-baseline`, `m2-baseline`, `m3-final` |
| Fasting / before meal / after meal / bedtime | The four contexts of a glucose reading (FR-GL-01) |
| HbA1c | Glycated haemoglobin (%), the average glucose of about 3 months; one of the lab values M4 reads (reference 4.0–5.6%) |
| Low / In range / High | Classification of a reading: below 70, 70 to 180 inclusive, above 180 mg/dL (FR-TA-01) |
| mg/dL | Milligrams per decilitre, the unit of all glucose values in Auralis (valid range 20 to 600) |
| Time in range (TIR) | Share of readings in a period (7, 14 or 30 days) that are In range; "No data" when there are no readings |

## 3. Reference documents

| Ref. | Document |
|---|---|
| [1] | SE423 × SE431 Joint Project Guidelines (course document, `Joint_Project_Guidelines.pdf`) |
| [2] | IEEE Std 730-2014, IEEE Standard for Software Quality Assurance Processes |
| [3] | IEEE Std 1012-2016, IEEE Standard for System, Software, and Hardware Verification and Validation |
| [4] | ISO/IEC 25010:2011, Systems and software Quality Requirements and Evaluation (SQuaRE): System and software quality models |
| [5] | ISO/IEC/IEEE 12207:2017, Software life cycle processes |
| [6] | ISO/IEC 29110 (Basic profile), Software engineering: lifecycle profiles for very small entities |
| [7] | SE431 Milestone 1 report: quality requirements, RTM v1, SQAP outline (Table III), initial risk register |
| [8] | SE431 Milestone 2 report: V&V plan, test design, static analysis, INS-01, SCM evidence, RTM v2, risk register, CAPA register |
| [9] | SE423 Milestone 1 and 2 reports: architecture, patterns, deviation table D-01 to D-11 |
| [10] | Repository documents: `README.md`, `docs/m2/thread-safety.md`, `docs/m2/static-analysis.md`, `docs/ai-usage-log.md`, and `docs/m3/` (`basis-paths-trends.md`, `fault-seeding.md`, `fresh-install-va07.md`, `gqm.md`, `design-integrity.md`, `demo-script.md`) |
| [11] | Auralis Milestone 3 plan (team plan with owners, gates G1/G2 and the task list A1–A4, B1–B4, RF-1–RF-4) |

## 4. SQA plan overview

### 4.1 Organisation and independence

The team has three members; each owns modules (SE423) and SQA deliverables (SE431). For Milestone 3 the leads are:

| Deliverable | Lead | Independent reviewer |
|---|---|---|
| SQAP §1–4 | Muhammad Abubakar | Muhammad Hamid Quyyum |
| SQAP §5–7 and integration | Muhammad Hamid Quyyum | Muhammad Abubakar |
| Test execution and coverage report | Muhammad Hamid Quyyum | Muhammad Abubakar |
| GQM programme | Muhammad Abubakar | Ahmad Uzair Shah |
| Basis paths and fault seeding (VA-05) | Muhammad Abubakar | Muhammad Hamid Quyyum |
| VA-07 fresh install (paired team) | Muhammad Abubakar | tester from the paired team |
| Final risk register | Ahmad Uzair Shah | Muhammad Abubakar |
| Audit and CAPA closure | Ahmad Uzair Shah | Muhammad Hamid Quyyum |
| RTM v3 and SCM evidence | Muhammad Hamid Quyyum | Ahmad Uzair Shah |
| Static analysis SA-8, VA-06 usability, final `architecture.md` | Ahmad Uzair Shah | Muhammad Abubakar |

Independence rules:

- **Every deliverable is reviewed by a member other than its lead**, through a pull request into `dev`. The rulesets on `dev` and `main` require one approval and block merging without it; since PR #16 every merged PR has a non-author approval (`gqm.md`, M3.1).
- **The audit and CAPA closure are led by Ahmad Uzair Shah**, who owns few of the items he audits: 5 of 19 (CA-02, CA-03, CA-04, CA-07, CA-08), against 13 owned by Muhammad Hamid Quyyum and 1 (CA-18) by Muhammad Abubakar. He does not close his own five; Muhammad Abubakar verifies their closure evidence.
- A member never verifies their own CAPA: in M2, Abubakar verified Hamid's INS-01 rework (CA-11 to CA-17).
- A tester from the paired team carries out VA-07, so the README is checked by someone who did not write it.

### 4.2 Software product risk

Product and project risks are managed in the risk register started at M1 and updated at every milestone. The M2 register (SE431 M2, Table XXIII) holds R1 to R14; the **final ratings, statuses and residual risk for M3 are in Ahmad Uzair Shah's final risk register**. This section names the risks this plan responds to and where they are checked.

| ID | Risk (M2 register) | M2 priority (P × I) | M2 status | SQA activity in M3 |
|---|---|---|---|---|
| R1 | Groq LLM unavailable | 6 | Mitigated | VA-02 with a real timeout or bad key (B4) |
| R2 | Race in report processing | 6 | Mitigated | VA-03 repeated on the final build |
| R3 | Lab values misread from other layouts | 6 | Open | three more real layouts as parser fixtures |
| R4 | Wrong glucose classification | 3 | Mitigated | basis paths, boundary suite and fault seeding (VA-05) |
| R5 | Nutrition table inaccurate | 4 | Mitigated | meal-total boundaries (VA-05, Uzair) |
| R6 | Integration failures | 9 | Mitigated | frontend CI job; R15 |
| R7 | Schedule slippage | 9 | Occurred | gates G1, G2 (§4.5) |
| R8 | Contribution history concentrated in one member | 6 | Open | GQM Q3 (commits and PRs per member) |
| R9 | Reports stay pending after a server restart | 4 | Closed | regression tests in CI |
| R10 | Suppressed Pylint checks hide real errors | 2 | Mitigated | suppression review in SA-8 |
| R11 | Untested boundaries remain | 2 | Open | B3 (TC-RA-11, TC-WB-01, TC-GL-02) |
| R12 | Pull request merged into the wrong branch | 4 | Mitigated | reviewer checks the base branch |
| R13 | Upload queue has no maximum size | 4 | Open | B1, CA-10 (bounded queue, 503) |
| R14 | A report can be read by ID without an ownership check | 3 | Open | B2, CA-13 |

New risks for M3 (rated in the final register):

| ID | Risk | Cause | Mitigation |
|---|---|---|---|
| R15 | Frontend–API contract drift | Pages are written by three members against the API contract (CLAUDE.md §5 / README); a backend change (e.g. RF-1 schemas, B2 patient ID) can break a page without failing the backend tests | One typed client (`src/api/client.ts`) and typed per-module API files; page tests mock the documented response shapes; the frontend job runs lint, tests and build on every PR; a manual end-to-end check of all four pages on the `m3-final` build (VA-08) |
| R16 | Demo-day failure | No network or an invalid Groq key on the demo machine | The template fallback (`ExplanationGeneratorFactory.create_fallback`) explains reports without the LLM (NFR-03, VA-02); run the demo from a local build with SQLite; rehearse with `GROQ_API_KEY` unset (`demo-script.md`) |

Observation for the register owner: neither trend detector validates `min_count ≥ 1` (`basis-paths-trends.md` §5). The composition root uses the defaults, so it has no effect on the delivered system.

### 4.3 Tools

Versions as installed on 3 Dec 2026 (`pip show`, `npm ls --depth=0`, `--version`).

| Purpose | Tool | Version |
|---|---|---|
| Language and runtime (backend) | Python | 3.12.10 (CI: 3.12) |
| Web framework / server | FastAPI / Uvicorn | 0.165.0 / 0.55.0 |
| Validation / ORM | Pydantic / SQLAlchemy | 2.14.4 / 2.1.9 |
| PDF text extraction / LLM client | PyMuPDF / groq | 2.2 / 1.7.0 |
| Backend tests and coverage | pytest / pytest-cov / coverage.py | 9.2.0 / 7.1.0 / 7.18.0 |
| Static analysis (backend) | Pylint / mccabe | 4.1.5 / 0.7.0 |
| Complexity metrics (not in `requirements.txt`, local only) | radon | 6.0.1 |
| Runtime (frontend) | Node.js / npm | 26.14.0 / 11.21.3 (CI: Node 26) |
| UI | React / React Router / Recharts / Tailwind CSS | 19.3.1 / 8.5.3 / 3.11.3 / 4.3.5 |
| Build / language | Vite / TypeScript | 8.4.0 / 6.0.3 |
| Frontend tests and coverage | Vitest / @vitest/coverage-v8 / React Testing Library | 5.1.2 / 5.1.2 / 16.3.3 |
| Static analysis (frontend) | ESLint / typescript-eslint | 10.16.0 / 8.74.0 |
| CI | GitHub Actions: `actions/checkout@v4`, `actions/setup-python@v5`, `actions/setup-node@v4`, `actions/upload-artifact@v4` | as pinned in `ci.yml` |
| Secret scan (V-09) | `gitleaks/gitleaks-action@v2` | as pinned in `ci.yml` |
| Version control and review | Git / GitHub pull requests and rulesets | 2.55.0 |

### 4.4 Standards, practices and conventions

| Area | Convention | Enforced by |
|---|---|---|
| Python style | PEP 8; Pylint with the repository `.pylintrc` and `tests/.pylintrc`; suppressions only per file and with a reason (CA-01) | CI: `pylint app --fail-under=8.0`, `pylint --recursive=y tests --rcfile=tests/.pylintrc --fail-under=8.0` |
| TypeScript style | ESLint (`eslint.config.js`: typescript-eslint, react-hooks, react-refresh), strict TypeScript compile | CI: `npm run lint`, `npm run build` |
| Architecture | Layers `api → services → domain ← infrastructure`; concrete classes chosen only in `main.py`; services raise `AuralisError` subclasses, never `HTTPException`; one error body shape `{"error": {code, message, fields?}}` | reviews; deviations recorded as D-nn |
| Frontend structure | Shared `src/api/client.ts` (throws `ApiError`), one API file and one page per module, pure logic in `src/lib/` | reviews; each member edits only their own page |
| Testing | Test first: a `test:` commit seen failing, then `feat:`/`fix:`; test-only commits for existing code are labelled as such; tests named after the behaviour and traced to requirement or test-case IDs | commit history (SCM evidence); reviews |
| Coverage | ≥ 60% statements for the backend (NFR-07) | CI: `pytest --cov=app --cov-fail-under=60` |
| Branches | `feature/<module>-<desc>`, `fix/`, `refactor/`, `test/`, `docs/`, `chore/` from the latest `dev`; never commit to `dev` or `main` | rulesets on `dev` and `main` |
| Pull requests | Base `dev`; one approval by a non-author; merge commits only (no squash, no rebase); no force pushes | rulesets (CA-09, CA-19); the backend CI check is required. Recommendation: also mark the `frontend` and `gitleaks` jobs as required checks |
| Commit messages | Prefixes `test:`, `feat:`, `fix:`, `refactor:`, `docs:`, `ci:`, `chore:` with a scope; committed from the member's own account (CA-05); identities unified by `.mailmap` | reviews; GQM Q3 |
| Secrets | `.env` git-ignored; only `.env.example` files with empty keys committed | gitleaks job (V-09) |
| AI use | Every AI-assisted task logged in `docs/ai-usage-log.md` (tool, purpose, prompt summary, material adopted, modifications by the member, verification) | reviews |
| Times and units | UTC storage; ISO 8601 with offset on the API; glucose in mg/dL | API tests |

### 4.5 Effort, resources and schedule

Milestone 3 runs from 2 to 7 December 2026. Each member plans about 19 commits.

| Date | Gate / event | SQA tasks due |
|---|---|---|
| Wed 2 Dec 2026 | **G1**: frontend setup (A1) merged into `dev` (PR #23) | CI frontend job and gitleaks scan (V-09) in place |
| Wed 2 – Fri 4 Dec | Feature work A2–A4, B1–B4, RF-1–RF-4 | basis paths and fault seeding (VA-05); GQM data to date; static analysis SA-8; timing tests (VA-04); VA-06 usability; VA-07 fresh install |
| Sat 5 Dec 2026 | **G2**: feature freeze (night); after it only fixes, tests and documents | final risk register; audit and CAPA closure; RTM v3 |
| Sun 6 Dec 2026 | Tag **`m3-final`** on `main` | every reported number measured on the tag (test execution and coverage report, GQM `m3-final` column); SE423 and SE431 reports assembled |
| Mon 7 Dec 2026 | **Submission** and demo | demo (`demo-script.md`), individual Q&A |

Resources: three members, their laptops (Windows, PowerShell or Command Prompt), GitHub Actions on `ubuntu-latest`, one tester from the paired team for VA-07.

## 5. Activities, outcomes and tasks

To be completed by Muhammad Hamid Quyyum.

### 5.1 Product assurance

To be completed by Muhammad Hamid Quyyum.

### 5.2 Process assurance

To be completed by Muhammad Hamid Quyyum.

## 6. Additional considerations

To be completed by Muhammad Hamid Quyyum.

## 7. SQA records

To be completed by Muhammad Hamid Quyyum.
