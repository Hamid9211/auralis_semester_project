# Fault seeding of the trend-analysis code

Owner: Muhammad Abubakar. Run on 3 Dec 2026 against `dev` at `b77452f` (328 tests).

## Method

Six faults were planted one at a time in a clean working copy of `dev`. For each fault a script replaced exactly one occurrence of the original code (it stopped if the pattern was not found exactly once), ran the full suite with `python -m pytest -q -p no:cacheprovider -rf`, recorded the failing tests, and restored the file with `git checkout -- <file>` in a `finally` block. `git status` was empty after the run. **No seeded fault was ever committed.**

A fault is **killed** when at least one test fails, and **survives** when the whole suite still passes.

## Faults and results

| ID | File:line | Seeded change | Simulates | Result | Failing tests |
|---|---|---|---|---|---|
| F1 | `domain/trends.py:25` | `value_mg_dl < LOW_BELOW_MG_DL` → `<=` | off-by-one at the low boundary (70 classified Low) | **Killed** (2 failed, 326 passed) | `test_glucose_classification.py::test_classification_boundaries[70-in_range]`; `test_trend_detectors.py::test_69_is_low_but_70_is_not` |
| F2 | `domain/trends.py:27` | `value_mg_dl > HIGH_ABOVE_MG_DL` → `>=` | off-by-one at the high boundary (180 classified High) | **Killed** (3 failed, 325 passed) | `test_glucose_classification.py::test_classification_boundaries[180-in_range]`; `test_meal_daily_and_impact.py::test_meal_followed_by_a_high_reading_is_flagged[180-False]`; `test_trend_detectors.py::test_180_is_in_range_so_it_does_not_count` |
| F3 | `services/trend_detectors.py:28` | removed `r.context is ReadingContext.AFTER_MEAL and` | missing condition: highs in any context counted | **Killed** (1 failed, 327 passed) | `test_trend_detectors.py::test_highs_in_other_contexts_do_not_count` |
| F4 | `services/trend_detectors.py:30` | `len(highs) < self._min_count` → `<=` | off-by-one in the count threshold (3 highs not flagged) | **Killed** (3 failed, 325 passed) | `test_glucose_api.py::test_trends_reports_post_meal_highs_with_guidance`; `test_trend_detectors.py::test_post_meal_threshold_is_configurable`; `test_trend_detectors.py::test_three_post_meal_highs_are_flagged` |
| F5 | `services/trend_detectors.py:55` | `len(group) > len(best)` → `>=` | wrong comparison: an equal-sized later group replaces the first | **Survived** (328 passed) | – |
| F6 | `services/trend_detectors.py:70` | removed `% MINUTES_PER_DAY` | missing wrap-around: negative minutes count as "within the window" | **Killed** (2 failed, 326 passed) | `test_trend_detectors.py::test_largest_group_is_reported`; `test_trend_detectors.py::test_two_lows_181_minutes_apart_are_not_flagged` |

## Detection rate

| Suite | Faults killed | Detection rate |
|---|---|---|
| `dev` at `b77452f` (328 tests) | 5 of 6 | **83.3%** |
| with the Part A test (`d8140f8`, 329 tests) | 6 of 6 | **100%** |

The faults are seeded deliberately, so the rate measures the suite, not the code. With 6 faults the estimate is coarse; it is used in the GQM programme (Q1) only as an indicator.

## Why F5 survived and what was added

The suite had no input where two *different* groups of two or more lows have the same size. The only tie happens in `test_two_lows_181_minutes_apart_are_not_flagged`, between two groups of one reading each; with `>=` the later group of one replaces the first, but the result is `[]` either way. The basis-path analysis (`basis-paths-trends.md` §6) found the same gap before seeding.

Test added on branch `test/basis-paths-trends` (commit `d8140f8`, PR into `dev`):

```python
def test_equal_sized_later_group_does_not_replace_the_first():
    readings = _readings((60, BEFORE, 0), (60, BEFORE, 30), (60, BEFORE, 660), (60, BEFORE, 690))
    findings = TimeOfDayLowDetector().detect(readings)
    assert len(findings) == 1
    assert findings[0].reading_ids == (1, 2)
```

Verification: F5 was seeded again with this test present; the test failed with `assert (3, 4) == (1, 2)` (1 failed, 13 passed in `test_trend_detectors.py`), and the file was restored. On the real code the full suite is 329 passed. The test checks existing behaviour, so it passed when it was written; this is expected for a test-only commit.

`PostMealHighDetector` had no surviving fault and no uncovered path, so no test was added for it.

## Notes

- F2 is also caught by a meal test (`test_meal_followed_by_a_high_reading_is_flagged[180-False]`), because `MealService.meal_impact` uses the same `classify`. This shows the reuse in D-01 also spreads test protection.
- The seeding run and its results are kept only in this record. A first attempt stopped before running pytest (the script could not start the interpreter by a relative path); the one planted change was restored with `git checkout` and the run was repeated with the `finally` block.
