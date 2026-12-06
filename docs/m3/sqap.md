# Software Quality Assurance Plan: Auralis

Structure: IEEE 730-2014 (outline in SE431 M1, Table III). Version for Milestone 3.

| Section | Author | Reviewer |
|---|---|---|
| 1 to 4 | Muhammad Abubakar | Muhammad Hamid Quyyum |
| 5 to 7, integration | Muhammad Hamid Quyyum | Muhammad Abubakar |

Sections 1 to 4: updated to the final build on 6 Dec 2026 by Muhammad Hamid Quyyum; reviewed by Muhammad Abubakar in the PR.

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
| Baseline | A tagged, reviewed state of `main`: `m1-baseline`, `m2-baseline`, `m3-final` (frozen build), `m3-submission` (submitted build) |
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
| R3 | Lab values misread from other layouts | 6 | Open | three more layouts as parser fixtures (synthetic, no anonymised real reports were available; §6.3) |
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
| R15 | Frontend–API contract drift | Pages are written by three members against the API contract (CLAUDE.md §5 / README); a backend change (e.g. RF-1 schemas, B2 patient ID) can break a page without failing the backend tests | One typed client (`src/api/client.ts`) and typed per-module API files; page tests mock the documented response shapes; the frontend job runs lint, tests and build on every PR; a manual end-to-end check of all four pages on the final build (VA-08) |
| R16 | Demo-day failure | No network or an invalid Groq key on the demo machine | The template fallback (`ExplanationGeneratorFactory.create_fallback`) explains reports without the LLM (NFR-03, VA-02); run the demo from a local build with SQLite; rehearse with `GROQ_API_KEY` unset (`demo-script.md`) |

Observation for the register owner: neither trend detector validates `min_count ≥ 1` (`basis-paths-trends.md` §5). The composition root uses the defaults, so it has no effect on the delivered system.

### 4.3 Tools

Versions as installed on 3 Dec 2026 (`pip show`, `npm ls --depth=0`, `--version`). The final measurements (`test-execution.md`) were taken on another member's machine with Python 3.13.2, Node 23.10.0 and npm 10.9.2, and the same `requirements.txt` and `package-lock.json`.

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
| Pull requests | Base `dev` (release PRs: `dev` → `main`); one approval by a non-author (anyone may then merge); merge commits only (no squash, no rebase); no force pushes | rulesets (CA-09, CA-19): one approval, force push and deletion blocked, the `backend` check required. Merge commits only is a team convention: the rulesets still allow squash and rebase (`rtm-v3.md` §3.2). Recommendation: allow only merge commits and also require the `frontend` and `gitleaks` checks |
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
| Sun 6 Dec 2026 | Tag **`m3-final`** on `main` (frozen build); after the post-freeze fixes DF-SYS-02 to 04 (PR #47) and the final documents, tag **`m3-submission`** | every reported number measured on FINAL (`9515162`, tagged `m3-submission`), not on `m3-final`, because system testing with a real LLM key found three defects after the freeze; SE423 and SE431 reports assembled |
| Mon 7 Dec 2026 | **Submission** and demo | demo (`demo-script.md`), individual Q&A |

Resources: three members, their laptops (Windows, PowerShell or Command Prompt), GitHub Actions on `ubuntu-latest`, one tester from the paired team for VA-07.

## 5. Activities, outcomes and tasks

Structure from SE431 M1, Table III (IEEE 730-2014 clause 5). Each row names the activity, who did it, the outcome and the record that proves it. Numbers are measured on FINAL (`9515162`, to be tagged `m3-submission`) unless another build is named. The freeze build `1f96903` (content of `m3-final`) was measured first; DF-SYS-02 to DF-SYS-04 were fixed after it, so everything was re-measured on FINAL.

### 5.1 Product assurance

#### 5.1.1 Evaluate plans for conformance

| Plan | Checked against | By | Outcome / record |
|---|---|---|---|
| This SQAP (§1–4 Abubakar, §5–7 Hamid) | Project guideline [1]; IEEE 730-2014 outline (SE431 M1, Table III) | the other author, through the PR review | Every Table III clause has a section; §5.2.3 and §6.5 are recorded as not applicable with the M1 reasons |
| V&V plan (SE431 M2, §IV, IEEE 1012-2016) | Guideline [1]; this SQAP | Abubakar (M2) | V-01 to V-09 and VA-01 to VA-08 executed or carried to M3; status in `test-execution.md` §5 |
| Milestone 3 team plan [11] | Guideline [1] (M3 rubric) | all, at gate G1 | Tasks A1–A4, B1–B4, RF-1–RF-4 each have an owner and a gate (§4.5) |

#### 5.1.2 Evaluate product for conformance

| Activity | Scope | Outcome | Record |
|---|---|---|---|
| Requirements traceability | every FR and NFR of M1 | RTM v3: 26 V, 1 P, 0 N of 27 (NFR-05 P: the VA-06 meal task took 6 interactions, DF-VA06-4) | `docs/m3/rtm-v3.md` |
| Fagan inspection INS-01 (M2) | `services/report_service.py` | defects D-01 to D-11 → CA-10 to CA-17; all closed (CA-10 and CA-13 in M3, PRs #37 and #38) | SE431 M2 §II; `audit-capa.md` §5.1 |
| INS-02 (planned for M3) | trend detectors | **waived** (§6.3); the same code was covered by basis-path testing and fault seeding (VA-05) | `basis-paths-trends.md`, `fault-seeding.md` |
| Static analysis SA-1 to SA-6 (M2) | `app/` and `tests/` | E1136 false positives (CA-01) and test-code findings (CA-02 to CA-04) fixed; 10.00/10 on both | SE431 M2 §III, Table runs |
| Static analysis SA-7, SA-8 (M3) | backend and the new frontend | SA-8: findings F-01 to F-09; F-08 closed by RF-1 (CA-08), F-09 by CA-20 | `static-analysis-sa8.md` |
| Design integrity (SE423) | design vs. code, deviations D-01 to D-12 | every deviation justified; D-08 removed by RF-4, D-12 done with CA-13 | `design-integrity.md`, `architecture.md` |
| Quality gates in CI | every push and PR | `pylint app` ≥ 8.0, tests ≥ 8.0, coverage ≥ 60%, ESLint, Vitest, build, gitleaks | `.github/workflows/ci.yml`; Actions runs |

#### 5.1.3 Evaluate product for acceptability

| Activity | Outcome | Record |
|---|---|---|
| Black-box and white-box test cases of SE431 M2 (TC-GL, TC-TA, TC-ML, TC-RA, TC-WB) and the M3 cases | 52 of 52 rows pass on FINAL (49 designed and corrective-action rows, 3 DF-SYS regression rows) | `test-execution.md` §2–3 |
| Automated suites | backend 392 tests, 100% of 1342 statements and 140 branches; frontend 230 tests, 95.36% statements | `test-execution.md` §4 |
| Validation VA-02 (LLM failure → template) | 3 of 3 fault runs done with a template explanation; real-key runs on 6 Dec: with the default model 3 of 3 `llm`, and every missing or cut-off answer ended in the template | `test-execution.md` §5 |
| VA-03 (100 concurrent uploads) | 3 of 3 runs pass | `test-execution.md` §5 |
| VA-04 (≈ 5 MiB report < 30 s, NFR-02) | 3 of 3 runs below 0.25 s (template explanation) | `test-execution.md` §5 |
| VA-05 basis paths and fault seeding | see the record | `basis-paths-trends.md`, `fault-seeding.md` |
| VA-06 usability walkthrough (NFR-05) | 6 Dec 2026, one non-team participant. Result for the NFR-05 objective: reading 3 interactions; field error understood; meal 6 interactions: partly met (DF-VA06-4). DF-VA06-1 to 4 raised | done (`usability-va06.md`, observer Ahmad Uzair Shah) |
| VA-07 fresh install (NFR-08) | Run 2 completed without problems | `fresh-install-va07.md` |

#### 5.1.4 Evaluate product life cycle support

- The README setup steps were executed from a clean clone in VA-07 (`fresh-install-va07.md`); the defects found (DF-VA07-1 to 9) were fixed in PR #29 and the second run succeeded.
- CI rebuilds the whole system on every push (`backend`, `frontend`, `gitleaks` jobs). An unpinned dependency (opentelemetry-api 1.46.0) broke every CI run on 4 Dec 2026; it was found in CI, reproduced in a fresh Python 3.12 environment and fixed by a version pin (PR #36). Lesson recorded in §6.7.
- The demo is run from a local build without network access to the LLM (`demo-script.md`, R16).

#### 5.1.5 Measure products

Product measures are collected for the GQM programme (`gqm.md`, final column, measured on FINAL): test counts, statement and branch coverage, Pylint scores, cyclomatic complexity (`radon cc -a app`), lines of code, and defect counts by source. Values: `gqm.md` (B3) and `test-execution.md` §4.

### 5.2 Process assurance

#### 5.2.1 Evaluate life cycle processes

| Process | Check | Outcome | Record |
|---|---|---|---|
| Test-first development | every behaviour has a `test:` commit seen failing before its `feat:`/`fix:`; test-only commits for existing code are labelled as such | audit C1 sample; Hamid's M3 pairs listed in the PR descriptions (#37, #38, #41, #42) | `audit-capa.md` §3 |
| Branching and PRs | work branches from `dev`; PRs into `dev`; merge commits only; no direct pushes | 25 merged M3 PRs (#22–#47 without #46, closed unmerged): 24 into `dev`, the release PR #44 into `main`; all with a merge commit | `rtm-v3.md` §3 (SCM) |
| Independent review | every PR approved by a non-author before merge | 25 of 25; review depth is audit finding AU-03 (no requested changes; review texts of one to four words) | `audit-capa.md` C2; `rtm-v3.md` §3 |
| CI | required checks green before merge | see Actions history; the pin incident of 4 Dec in §6.7 | GitHub Actions |
| AI use | every AI-assisted task logged with verification and the member's own modifications | log complete for M1–M3 | `docs/ai-usage-log.md` |

#### 5.2.2 Evaluate environments

The development environments (Windows 11, Python 3.12/3.13, Node 22–26) and CI (`ubuntu-latest`, Python 3.12, Node 26) differ in OS and minor versions. Differences found:
- Python 3.13 locally vs. 3.12 in CI: CA-20 was confirmed on CI before it was closed (Pylint passed on 3.12).
- Unpinned dependencies: a fresh CI install pulled a newer opentelemetry-api than the local venvs; pinned in PR #36.
- Versions in use are listed in §4.3 and in SA-8 §2.

#### 5.2.3 Evaluate subcontractor processes

Not applicable: no subcontractors; third-party libraries are covered by 4.3 (SE431 M1, Table III).

#### 5.2.4 Measure processes

Process measures in `gqm.md`: commits per member since `m2-baseline` (`.mailmap` applied), PRs with a non-author approval, review time, defects by source and CAPA closure. Values in the final column of `gqm.md`.

#### 5.2.5 Assess staff skill and knowledge

Each member explains their own work in internal reviews and the individual Q&A on demo day (`demo-script.md`, questions per member). PR descriptions state what changed and how it was verified, so reviewers can question the author.

## 6. Additional considerations

### 6.1 Contract review

The guideline and rubric [1] were reviewed at the start of M3; the task list A1–A4, B1–B4 and RF-1–RF-4 [11] maps every rubric item to an owner.

### 6.2 Quality measurement

NFR-07 thresholds are enforced in CI: `pylint app --fail-under=8.0`, `pylint --recursive=y tests --rcfile=tests/.pylintrc --fail-under=8.0`, `pytest --cov-fail-under=60`, and for the frontend `npm run lint`, `npm test -- --run`, `npm run build`. Final values: `test-execution.md` §4.

### 6.3 Waivers and deviations

| ID | Planned | What happened | Justification | Approved / recorded |
|---|---|---|---|---|
| W-01 (INS-02) | A second Fagan inspection in M3 (trend detectors) | Waived | Dropped for time; the same code was covered by basis-path testing (every basis path has a test) and fault seeding (VA-05) | `basis-paths-trends.md`, `fault-seeding.md`; this section |
| W-02 (VA-07 tester) | VA-07 by a tester from the paired team on the tester's own machine | Run on Muhammad Abubakar's laptop, before the final README | Setup problems had to be found in time to fix them before submission | `fresh-install-va07.md` §1 |
| D-01 to D-12 | M1 design | Deviations from the SE423 M1 design | Each justified; D-08 removed (RF-4), D-12 done (CA-13) | `design-integrity.md` |
| Synthetic layouts (R3) | "three more real layouts" (§4.2) | Three synthetic PDFs | No anonymised real reports were available; the layouts are typical (table, inline, two-column) | `backend/tests/fixtures/make_layout_samples.py`; PR #41 |
| NFR-05 scope | reading or meal in ≤ 4 interactions | meal task took 6; recorded as P with DF-VA06-4, not hidden | The reading part is met (3 interactions; field error understood); the meal flow needs to be shortened and re-validated after M3 | `usability-va06.md` §5; `rtm-v3.md` §2 |

### 6.4 Task repetition

After every corrective action the full checks are repeated: the whole backend suite with coverage, both Pylint runs and, when the frontend is touched, lint, tests and build. In M3:
- CA-10, CA-13, CA-20 and the R3 parser fix: whole suite and both Pylint runs before each `fix:` commit (PR descriptions #37, #38, #40, #41).
- CA-20 was re-checked on the CI Python version before closure.
- VA-03 was repeated 3 times on the final code.
- VA-07 was run twice (before and after DF-VA07 fixes).
- The measurement set of `test-execution.md` was taken on the freeze build `1f96903` and repeated on FINAL (`9515162`) after DF-SYS-02 to 04.
- DF-SYS-02 to 04: each fix was re-tested with a real Groq key (`test-execution.md` §5, VA-02 real-key runs); DF-SYS-04 with 3 uploads.

### 6.5 Risk of fraud

Not applicable: no financial transactions or contracts (SE431 M1, Table III).

### 6.6 Communication strategy

Decisions and defects are recorded in the repository: PR descriptions and review comments, the CAPA register (`audit-capa.md`), the deviation table (`design-integrity.md`) and this plan.

### 6.7 Non-conformance process

1. **Record.** Each defect or nonconformance gets an ID: CA-nn (CAPA register), DF-xx-n (system and validation testing), AU-nn (audit findings), with source, severity, owner and evidence (`audit-capa.md`).
2. **Correct.** The owner fixes it on a branch: failing test first, then the fix (§4.4). The fix and its PR are linked in the register.
3. **Verify.** A member other than the owner verifies closure (§4.1); the checks of §6.4 are repeated.
4. **Prevent.** Where a cause can recur, a preventive action is added, e.g. the ruleset change after CA-09/CA-19, `.mailmap` for CA-05, the dependency pin after the CI incident of 4 Dec 2026.

Status on FINAL: 19 of CA-01 to CA-20 closed and 1 open (CA-05, a process measure). M3 defects: DF-SYS-01 to DF-SYS-04, DF-VA07-1 to 9, DF-CI-01 (CA-21) and DF-R3-01 (CA-22) are closed. DF-API-01 (CA-23) is open: it has no effect while there is one patient (D-12), and the fix (telling the UNIQUE violation apart from other integrity errors) is planned for when patients are added. DF-VA06-1 to 4 are open as usability improvements for after M3 (`usability-va06.md`); because of DF-VA06-4, NFR-05 is P. Details in `test-execution.md` §6. The register itself is `audit-capa.md` (owner: Ahmad Uzair Shah).

## 7. SQA records

### 7.1 Analyze, identify, collect, file, maintain and dispose

| Record | Location | Owner |
|---|---|---|
| SQA plan | `docs/m3/sqap.md` | Abubakar, Hamid |
| Quality requirements, RTM v1, risk register v1 | SE431 M1 report | team |
| V&V plan, test design, INS-01, SA-1 to SA-6, RTM v2, CAPA register (M2) | SE431 M2 report | team |
| Thread-safety strategy, static analysis M2 | `docs/m2/thread-safety.md`, `docs/m2/static-analysis.md` | Hamid, Uzair |
| Static analysis SA-8 | `docs/m3/static-analysis-sa8.md` | Uzair |
| Basis paths, fault seeding (VA-05) | `docs/m3/basis-paths-trends.md`, `docs/m3/fault-seeding.md` | Abubakar |
| Fresh install (VA-07) | `docs/m3/fresh-install-va07.md` | Abubakar |
| Usability walkthrough (VA-06) | `docs/m3/usability-va06.md` | Uzair |
| Test execution and coverage report (VA-02 to VA-04) | `docs/m3/test-execution.md` | Hamid |
| RTM v3 and SCM record | `docs/m3/rtm-v3.md` | Hamid |
| GQM programme | `docs/m3/gqm.md` | Abubakar |
| Final risk register | `docs/m3/risk-register.md` | Uzair |
| Audit and CAPA closure | `docs/m3/audit-capa.md` | Uzair |
| Architecture, design integrity (SE423) | `docs/m3/architecture.md`, `docs/m3/design-integrity.md` | Uzair, Abubakar |
| AI usage | `docs/ai-usage-log.md` | all |
| CI results | GitHub Actions run history | automatic |
| Reviews | GitHub pull requests (descriptions, reviews, comments) | all |
| Baselines | tags `m1-baseline`, `m2-baseline`, `m3-final`, `m3-submission` | Hamid |

Records stay in the repository until the end of the course (SE431 M1, Table III). Raw measurement logs used to fill the documents are kept by the member who ran them and summarised with the exact commands in the documents.

### 7.2 Availability of records

All records are in the repository `Hamid9211/auralis_semester_project` (branch `main` at tag `m3-submission`) and on GitHub (PRs, Actions), available to all members and the instructor.
