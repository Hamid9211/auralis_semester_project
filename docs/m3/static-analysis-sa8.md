# Static analysis run SA-8 (Milestone 3)

Responsible: Ahmad Uzair Shah (static-analysis lead, V-05). Run on 4 Dec 2026.

## 1. What was analysed and where

SA-8 ran on branch **`refactor/schema-duplicates`, commit `50799ac`** (RF-1, CA-08). That is `origin/dev` at `8049d73` (after PR #32, DF-SYS-01) plus the RF-1 refactoring of the response schemas. It is the M3 build with RF-1 applied. RF-1 changes only `backend/app/api/`, so the frontend analysed is the same as `dev` at `8049d73`.

The run was local, on Windows 11, from `backend/` with the project venv and from `frontend/` with the installed `node_modules`.

## 2. Tools and configuration

| Tool | Version (local, SA-8) | Notes |
|---|---|---|
| Python | 3.14.10 | CI uses Python 3.12 (`ci.yml`) |
| Pylint | 4.1.5 | SA-7: 4.1.4 |
| astroid | 4.4.0 | SA-7: 4.3.4 |
| Node.js / npm | v22.15.0 / 10.9.2 | CI uses Node 26 (`ci.yml`) |
| ESLint | 10.16.0 | new in M3 (task A1) |
| typescript-eslint | 8.74.0 | `tseslint.configs.recommended` |
| @eslint/js | 10.0.1 | `js.configs.recommended` |
| eslint-plugin-react-hooks | 7.1.1 | recommended rules |
| eslint-plugin-react-refresh | 0.5.8 | `only-export-components` as a warning |
| TypeScript | 6.0.3 | |

Versions come from `pylint --version`, `pip show`, `node --version`, `npm --version` and `npm ls --depth=0`.

Configuration:
- `backend/.pylintrc` (app) and `backend/tests/.pylintrc` (tests) are unchanged since M2.
- `frontend/eslint.config.js` (flat config) lints `**/*.{ts,tsx}` and ignores `dist` and `coverage`.
- The quality gate (NFR-07) is unchanged: Pylint at least 8.0/10 for both runs, and ESLint must exit with 0 errors. CI enforces both on every push.

`backend/requirements.txt` does not pin versions, so CI installs the latest Pylint and astroid. Python and astroid versions can change which false positives are reported (see F-09).

## 3. Runs and results

| Run | Command (directory) | Score / result | Messages | Size analysed |
|---|---|---|---|---|
| SA-8a | `pylint app` (`backend/`) | **10.00/10** | **0** | 1,225 statements, 43 modules, 71 classes, 114 methods, 55 functions; 0 duplicated lines |
| SA-8b | `pylint --recursive=y tests --rcfile=tests/.pylintrc` (`backend/`) | **10.00/10** | **0** | 1,654 statements, 30 modules, 14 classes, 40 methods, 307 functions; 0 duplicated lines |
| SA-8c | `npm run lint` (= `eslint .`, `frontend/`) | **pass** (exit code 0) | **0 errors, 0 warnings** | 52 files; 0 suppressed messages |
| SA-8d | `pylint app --enable=all` (`backend/`), informational only, like SA-4 | 9.85/10 | 18 × R0903, 7 × I0011, 7 × I0020, 1 × I0021 | same as SA-8a |

Sizes for SA-8a and SA-8b come from `--reports=y`. The SA-8c counts come from `npx eslint . --format json`, summing `errorCount`, `warningCount` and `suppressedMessages`.

SA-8d turns on every optional check to review what the configuration hides. Its messages are:
- R0903 (too-few-public-methods), disabled in `.pylintrc`.
- I0011 (locally-disabled) and I0020 (suppressed-message). These list the 7 inline suppressions and the 7 messages they actually suppress (6 × E1136 and 1 × W0718).
- I0021 (useless-suppression). This flags a suppression that no longer suppresses anything.

This is the suppression review planned for risk R10 in the SQAP.

## 4. Comparison with SA-7 (SE431 M2 report, Table IX)

| | SA-7 | SA-8 |
|---|---|---|
| Build | tag `m2-baseline` (`de90c79`), 22 Nov 2026: core and M1–M4 | `50799ac` (4 Dec 2026): M3 `dev` with frontend, CA-07, DF-SYS-01 and RF-1 |
| Python / Pylint / astroid | 3.12 / 4.1.4 / 4.3.4 | 3.14.10 / 4.1.5 / 4.4.0 |
| `pylint app` | 9.98/10, 2 × R0801 (F-08) | **10.00/10, 0 messages** |
| Tests (`tests/.pylintrc`) | 10.00/10, 0 (last run SA-6) | **10.00/10, 0** |
| Frontend ESLint | (no frontend at M2) | **0 errors, 0 warnings** (52 files) |
| Inline Pylint suppressions in `app/` | 6 × E1136 (per file), 1 × W0718 | the same 7; 1 of them is now useless (F-09) |
| Inline suppressions in `tests/` | 1 (`unused-argument`, `test_config.py:22`) | the same 1 (F-11) |
| `eslint-disable` comments | n/a | 0 |
| `--enable=all` R0903 count | 13 (SA-4, core + M4 only) | 18: 16 on `dev`, plus 2 from RF-1 (F-10) |
| Open findings | 1 deferred: F-08 (CA-08) | 0 against the gate; 1 deferred: F-09 (CA-20, proposed) |

The M3 `dev` build before RF-1 (`8049d73`, measured on 4 Dec 2026 with the same tools) gave 9.98/10 with the same 2 × R0801 as SA-7. The move to 10.00 is therefore due to RF-1, not to the tool upgrade. Under `--enable=all`, `8049d73` gives 9.85/10 with 16 × R0903, 2 × R0801 and the same I0021. RF-1 removed the 2 R0801 messages and added 2 R0903 messages, so the score is unchanged.

## 5. Triage

IDs F-01 to F-08 are from M2 (`docs/m2/static-analysis.md`). F-09 onward are new in SA-8.

| ID | Finding | Location | Classification and reason | Action / status |
|---|---|---|---|---|
| F-08 | R0801 `duplicate-code` (2×) | `api/glucose_schemas.py:69-75` and `domain/trends.py:44-50`; `api/meal_schemas.py:22-31` and `domain/meals.py:39-46` (line ranges on `8049d73`) | **Fixed.** `FoodOut` and `TrendReportOut` now inherit a Pydantic base generated from the `Food` and `TrendReport` dataclasses (`api/schema_fields.py`), so the field list exists only in the domain layer. JSON responses and `/openapi.json` are byte-for-byte unchanged, and all 346 tests pass unedited. | **CA-08 closed** by RF-1 commit **`50799ac`** (branch `refactor/schema-duplicates`). Add the PR merge commit when it is merged into `dev`. |
| F-01 | E1136 `unsubscriptable-object`, suppressed per file (6 files) | `db/models.py:8`, `db/session.py:3`, `db/meal_repository.py:11`, `db/reading_repository.py:15`, `db/report_repository.py:7`, `main.py:40` | **False positive (unchanged).** SQLAlchemy 2.x generic types `Mapped[...]` and `sessionmaker[...]`. SA-8d shows that 5 of the 6 suppressions still hide a real false positive (I0020: 6 suppressed E1136 messages in those 5 files; the 7th I0020 is the W0718 of F-06). | Kept, per file with a comment (CA-01). See F-09 for `models.py`. |
| F-09 | I0021 `useless-suppression` of `unsubscriptable-object` | `infrastructure/db/models.py:8` | **Deferred.** With Pylint 4.1.5 and astroid 4.4.0, nothing is suppressed in `models.py`, so the disable comment is dead and could hide a future real E1136 there (risk R10). The same I0021 appears on `dev` (`8049d73`), so it predates RF-1. Not fixed in SA-8 because `models.py` is a shared core file (owner Muhammad Hamid Quyyum), and CI installs unpinned versions on Python 3.12, where the false positive may still occur. | **CA-20 (proposed):** the owner removes the comment if CI on Python 3.12 still scores 10.00/10 without it, otherwise records why it stays. |
| F-10 | R0903 `too-few-public-methods` (2×, only with `--enable=all`) | `api/glucose_schemas.py:71` (`TrendReportOut`), `api/meal_schemas.py:24` (`FoodOut`) | **False positive, introduced by RF-1.** Pylint cannot infer the class returned by `pydantic.create_model`, so it does not count the inherited `BaseModel` methods (`model_dump`, `model_validate` and others). Before RF-1 these classes inherited `BaseModel` directly and were not reported. | No action. R0903 is disabled in `.pylintrc` (F-05), so the gate is unaffected. |
| F-05 | R0903 `too-few-public-methods` (16×, only with `--enable=all`) | 8 SQLAlchemy row classes in `db/models.py`; interfaces and strategies in `domain/lab_reports.py` (2), `domain/trends.py` (1), `services/trend_detectors.py` (2), `services/report_service.py:194` (`ReportWorker`); adapters `pymupdf_extractor.py`, `template_explanation.py` | **Justified (unchanged).** Row classes, one-method interfaces and Strategy classes are meant to be small (Interface Segregation, Strategy pattern). The count rose from 13 at SA-4 because M1–M3 added the trend detectors and the meal rows. | Disabled in `.pylintrc` with a comment (since Day 1). |
| F-06 | W0718 `broad-exception-caught` (suppressed) | `services/report_service.py:216` | **Justified (unchanged).** The worker's outer boundary must survive any error in one report (NFR-03). Specific errors are caught first and the traceback is logged. SA-8d confirms the suppression is still needed (I0020). | Kept, with the inline justification (INS-01 checklist C5). |
| F-07 | Configuration decision: `max-attributes=10` | `backend/.pylintrc` | **Justified (unchanged).** `LabReport` mirrors its 10 columns. | Comment in `.pylintrc`. |
| F-04 | C0116 `missing-function-docstring` disabled for tests | `backend/tests/.pylintrc` | **Justified (unchanged).** Test names state the behaviour checked. | CA-04 (closed at M2). |
| F-11 | W0613 `unused-argument`, suppressed inline | `tests/test_config.py:22` (`clean_env` fixture) | **False positive.** The `clean_env` fixture is requested for its side effect: it clears the Auralis environment variables and stops `.env` loading. Pylint does not know that pytest fixtures can be used this way. Present since `9ef7d90` (19 Nov), but not listed in the M2 triage. | Kept. Optional tidy-up for the file's owner: `@pytest.mark.usefixtures("clean_env")` would remove the suppression. Not raised as a CAPA. |
| F-12 | `# type: ignore[misc]` (3×) | `tests/test_config.py:49`, `tests/test_lab_value_parser.py:111`, `tests/test_meal_totals.py:49` | **Not a Pylint finding.** These are type-checker markers on tests that deliberately assign to a frozen dataclass to check that it raises. Pylint does not read them. | No action. |
| F-13 | ESLint | `frontend/` (52 files) | **None reported.** 0 errors, 0 warnings, and no `eslint-disable` comments in the code. | No action. |

**Summary.** The gate runs SA-8a, SA-8b and SA-8c report 0 findings: Pylint 10.00/10 twice, and ESLint with 0 errors and 0 warnings. Of the 11 items triaged:
- 1 fixed: F-08, which closes CA-08.
- 1 deferred: F-09, raised as CA-20.
- 3 false positives, kept: F-01, F-10 and F-11.
- 4 justified by configuration or design: F-04, F-05, F-06 and F-07.
- 2 needing no action: F-12, which is not a Pylint finding, and F-13, where ESLint reported nothing.

## 6. Effect on the quality records

- **CAPA register:**
  - CA-08 is closed by `50799ac` (RF-1). Add the merge commit of the RF-1 PR when it is merged.
  - CA-20 (F-09) is proposed with owner Muhammad Hamid Quyyum. It is to be verified by a different member, as the SQAP independence rule requires.
- **Risk R10** (suppressed Pylint checks hide real errors): the suppression review is done. All 7 inline suppressions in `app/` were checked; 6 are still needed and 1 is dead (F-09).
- **RTM / V&V:** V-05 (static analysis on every push) remains satisfied for backend and frontend.
- **GQM Q2 (maintainability):** `pylint app` goes from 9.98 to 10.00 and duplicated lines go to 0 on the RF-1 build. The `m3-final` column must be re-measured on the tag.

## 7. Commands run

```
cd backend
python --version
python -m pylint --version
python -m pip show pylint astroid
python -m pylint app
python -m pylint app --reports=y
python -m pylint --recursive=y tests --rcfile=tests/.pylintrc
python -m pylint --recursive=y tests --rcfile=tests/.pylintrc --reports=y
python -m pylint app --enable=all
cd ..\frontend
node --version; npm --version
npm ls eslint typescript-eslint eslint-plugin-react-hooks eslint-plugin-react-refresh @eslint/js typescript --depth=0
npm run lint
npx eslint . --format json
```

The before-RF-1 figures (`8049d73`) came from the same `pylint app` and `pylint app --enable=all` commands, run on `dev` and in a temporary git worktree of `origin/dev`.
