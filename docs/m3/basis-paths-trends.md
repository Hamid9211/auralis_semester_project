# Basis-path testing of `classify` and the two trend detectors (VA-05)

Owner: Muhammad Abubakar. Executed on 3 Dec 2026.

| Item | Value |
|---|---|
| Code analysed | `dev` at `b77452f`: `backend/app/domain/trends.py:23` `classify`, `backend/app/services/trend_detectors.py:25` `PostMealHighDetector.detect`, `:48` `TimeOfDayLowDetector.detect` |
| Requirements | FR-TA-01 (classification), FR-TA-03 (post-meal highs), FR-TA-04 (time-of-day lows), NFR-01 (100% of boundary values correct) |
| Tools | radon 6.0.1 (`radon cc -s`), mccabe 0.7.0 (`python -m mccabe --min 1`), pytest 9.2.0, Python 3.12.10 |
| Tests executed | `dev` + the Part A test on branch `test/basis-paths-trends` (`d8140f8`): 329 passed, 0 failed |

Method as in SE431 M2 §VI: the control flow graph (CFG) is drawn per statement, V(G) = E − N + 2 is computed by hand and checked with a tool, and every basis path is mapped to an automated test. A list comprehension or generator expression is one statement node in the CFG.

## 1. Cyclomatic complexity: hand, mccabe and radon

| Function | N | E | V(G) by hand = E − N + 2 | mccabe 0.7.0 | radon 6.0.1 |
|---|---|---|---|---|---|
| `classify` | 6 | 7 | **3** | 3 | 3 (A) |
| `PostMealHighDetector.detect` | 5 | 5 | **2** | 2 | 6 (B) |
| `TimeOfDayLowDetector.detect` | 9 | 11 | **4** | 4 | 9 (B) |

**Why radon is higher for the detectors.** radon's `ComplexityVisitor` (radon/visitors.py, `generic_visit`) adds, besides `if`/`for`: +1 for each comprehension `for`, +1 for each `if` inside a comprehension, and `len(values) − 1` for each `and`/`or`. mccabe and the statement-level CFG treat a comprehension as one expression.

| Function | Statement-level V(G) | Extra decisions radon counts | radon |
|---|---|---|---|
| `PostMealHighDetector.detect` | 2 | `highs` comprehension: `for` +1, `if` +1; `and` in that `if` +1; generator in `tuple(r.id for r in highs)` +1 | 2 + 4 = 6 |
| `TimeOfDayLowDetector.detect` | 4 | `lows` comprehension: `for` +1, `if` +1; `group` comprehension: `for` +1, `if` +1; generator in `sorted(r.id for r in best)` +1 | 4 + 5 = 9 |

Cross-check: with each comprehension drawn as its own loop (and the `and` as two decision nodes), the expanded CFGs give PostMeal N = 11, E = 15, V(G) = 6 and TimeOfDay N = 16, E = 23, V(G) = 9, the radon values. The basis paths below use the statement-level CFG; the extra radon decisions are checked as condition outcomes in §5.

## 2. `classify` (trends.py:23–29)

```python
def classify(value_mg_dl: float) -> GlucoseLevel:
    if value_mg_dl < LOW_BELOW_MG_DL:        # N1
        return GlucoseLevel.LOW              # N2
    if value_mg_dl > HIGH_ABOVE_MG_DL:       # N3
        return GlucoseLevel.HIGH             # N4
    return GlucoseLevel.IN_RANGE             # N5
```

CFG (N6 = exit):

```
Nodes: N1 decision v < 70 | N2 return LOW | N3 decision v > 180 | N4 return HIGH | N5 return IN_RANGE | N6 exit
Edges: N1->N2 (T)  N1->N3 (F)  N2->N6  N3->N4 (T)  N3->N5 (F)  N4->N6  N5->N6
N = 6, E = 7, V(G) = 7 - 6 + 2 = 3 (2 decisions + 1)
```

| Path | Nodes | Input | Expected | Test | Result |
|---|---|---|---|---|---|
| C1 | 1-2-6 | 69 | LOW | `test_classification_boundaries[69-low]` | Pass |
| C2 | 1-3-5-6 | 70 | IN_RANGE | `test_classification_boundaries[70-in_range]` | Pass |
| C3 | 1-3-4-6 | 181 | HIGH | `test_classification_boundaries[181-high]` | Pass |

## 3. `PostMealHighDetector.detect` (trend_detectors.py:25–34)

```python
highs = [r for r in readings                                   # N1
         if r.context is ReadingContext.AFTER_MEAL
         and classify(r.value_mg_dl) is GlucoseLevel.HIGH]
if len(highs) < self._min_count:                               # N2
    return []                                                  # N3
message = (...)                                                # N4
return [Finding(POST_MEAL_HIGHS, message, tuple(r.id for r in highs))]
```

CFG (N5 = exit):

```
Nodes: N1 build highs | N2 decision len(highs) < min_count | N3 return [] | N4 build message, return [Finding] | N5 exit
Edges: N1->N2  N2->N3 (T)  N2->N4 (F)  N3->N5  N4->N5
N = 5, E = 5, V(G) = 5 - 5 + 2 = 2
```

| Path | Nodes | Input (value, context) | Expected | Test | Result |
|---|---|---|---|---|---|
| P1 | 1-2-3-5 | (200, after), (220, after) | `[]` (2 < 3) | `test_two_post_meal_highs_are_not_flagged` | Pass |
| P2 | 1-2-4-5 | (200, after), (220, after), (181, after) | 1 finding, ids (1, 2, 3) | `test_three_post_meal_highs_are_flagged` | Pass |

## 4. `TimeOfDayLowDetector.detect` (trend_detectors.py:48–61)

```python
lows = [r for r in readings if classify(r.value_mg_dl) is GlucoseLevel.LOW]   # N1
best: list[GlucoseReading] = []                                               # N1
for start in lows:                                                            # N2
    group = [r for r in lows if _minutes_after(start, r) <= self._window_minutes]  # N3
    if len(group) > len(best):                                                # N4
        best = group                                                          # N5
if len(best) < self._min_count:                                               # N6
    return []                                                                 # N7
message = (...)                                                               # N8
return [Finding(TIME_OF_DAY_LOWS, message, tuple(sorted(r.id for r in best)))]
```

CFG (N9 = exit):

```
Nodes: N1 build lows, best = [] | N2 decision: next start in lows? | N3 build group | N4 decision len(group) > len(best)
       N5 best = group | N6 decision len(best) < min_count | N7 return [] | N8 build message, return [Finding] | N9 exit
Edges: N1->N2  N2->N3 (more)  N2->N6 (done)  N3->N4  N4->N5 (T)  N4->N2 (F)  N5->N2
       N6->N7 (T)  N6->N8 (F)  N7->N9  N8->N9
N = 9, E = 11, V(G) = 11 - 9 + 2 = 4 (3 decisions + 1)
```

All test readings are on different days (`_readings` adds one day per reading), so only the clock time matters.

| Path | Nodes | Input (value, clock time) | Expected | Test | Result |
|---|---|---|---|---|---|
| T1 | 1-2-6-7-9 | no readings | `[]` | `test_no_readings_gives_no_findings` | Pass |
| T2 | 1-2-3-4-5-2-6-7-9 | (60, 08:00) | `[]` (1 < 2) | `test_one_low_is_not_flagged` | Pass |
| T3 | 1-2-3-4-5-2-3-4-2-6-8-9 | (60, 08:00), (60, 10:59) | 1 finding, ids (1, 2) | `test_two_lows_179_minutes_apart_are_flagged` | Pass |
| T4 | 1-2-3-4-5-2-3-4-2-6-7-9 | (60, 08:00), (60, 11:01) | `[]` (groups of 1) | `test_two_lows_181_minutes_apart_are_not_flagged` | Pass |

The decision outcomes along each path were confirmed by tracing the test inputs through the code (N4 outcomes: T2 [T], T3 [T, F], T4 [T, F]).

## 5. Condition outcomes counted by radon only

| Function | radon decision | Outcome | Covering test | Result |
|---|---|---|---|---|
| PostMeal | `highs` comprehension `for` | 0 iterations | `test_no_readings_gives_no_findings` | Pass |
| PostMeal | `context is AFTER_MEAL` | False (High before a meal) | `test_highs_in_other_contexts_do_not_count` | Pass |
| PostMeal | `classify(...) is HIGH` | False (after-meal 180) | `test_180_is_in_range_so_it_does_not_count` | Pass |
| PostMeal | `and` short-circuit | right side not evaluated | `test_highs_in_other_contexts_do_not_count` | Pass |
| PostMeal | `tuple(r.id ...)` generator | 0 iterations | **infeasible**: needs a finding with no highs, i.e. `min_count ≤ 0`; `main.py:104` uses the default 3 | – |
| TimeOfDay | `lows` comprehension `if` | False (70 is not Low) | `test_69_is_low_but_70_is_not` | Pass |
| TimeOfDay | `group` comprehension `if` | False (outside the window) | `test_two_lows_181_minutes_apart_are_not_flagged` | Pass |
| TimeOfDay | `group` comprehension `if` | True across midnight (23:30 → 01:00) | `test_window_can_cross_midnight` | Pass |
| TimeOfDay | `sorted(r.id ...)` generator | 0 iterations | **infeasible**: needs `min_count ≤ 0`; default 2 | – |

Observation: neither constructor validates `min_count ≥ 1`. With `min_count=0` the detectors would report a finding about zero readings. The composition root never passes 0, so this is recorded for the risk register, not as a defect in the delivered system.

## 6. Uncovered paths found before writing tests

| Function | Uncovered item | Kind | Action |
|---|---|---|---|
| `classify` | none (3/3 basis paths) | – | none |
| `PostMealHighDetector.detect` | none (2/2 basis paths, all feasible radon outcomes) | – | no test added |
| `TimeOfDayLowDetector.detect` | none (4/4 basis paths) | – | – |
| `TimeOfDayLowDetector.detect` | tie between two different groups of size ≥ 2 (the only tie in the suite is between two groups of 1, in the 181-minute test, where the output is `[]` either way) | data condition, not a basis path | seeded fault F5 survived it, see `fault-seeding.md`; test added in Part A |

Test added (branch `test/basis-paths-trends`, commit `d8140f8`, `backend/tests/test_trend_detectors.py`):

| Test | Input (value, clock time) | Expected | Result |
|---|---|---|---|
| `test_equal_sized_later_group_does_not_replace_the_first` | (60, 08:00), (60, 08:30), (60, 19:00), (60, 19:30) | 1 finding, ids (1, 2): a later group replaces the best one only when strictly larger | Pass on the real code; fails with `(3, 4) == (1, 2)` when F5 is seeded |

It tests existing code, so it passed as soon as it was written; this is expected for a test-only commit and is recorded here rather than as a red-green cycle.

## 7. Boundary results (VA-05, NFR-01)

| Value (mg/dL) | Expected | Test | Result |
|---|---|---|---|
| 19 | rejected (FR-GL-02) | `test_values_outside_the_range_are_rejected[19]`, `test_out_of_range_value_returns_422_on_that_field[19]` | Pass |
| 20 | accepted, LOW | `test_values_inside_the_range_are_accepted[20]`, `test_classification_boundaries[20-low]` | Pass |
| 69 | LOW | `test_classification_boundaries[69-low]`, `test_69_is_low_but_70_is_not` | Pass |
| 69.9 | LOW | `test_classification_boundaries[69.9-low]` | Pass |
| 70 | IN_RANGE | `test_classification_boundaries[70-in_range]`, `test_69_is_low_but_70_is_not` | Pass |
| 180 | IN_RANGE | `test_classification_boundaries[180-in_range]`, `test_180_is_in_range_so_it_does_not_count` | Pass |
| 180.1 | HIGH | `test_classification_boundaries[180.1-high]` | Pass |
| 181 | HIGH | `test_classification_boundaries[181-high]` | Pass |
| 600 | accepted, HIGH | `test_values_inside_the_range_are_accepted[600]`, `test_classification_boundaries[600-high]` | Pass |
| 601 | rejected (FR-GL-02) | `test_values_outside_the_range_are_rejected[601]`, `test_out_of_range_value_returns_422_on_that_field[601]` | Pass |

Time-window boundaries (FR-TA-04): 179 min flagged, 180 min flagged, 181 min not flagged; all three Pass. NFR-01 for glucose classification: 100% of the listed boundary values correct. The meal-total part of VA-05 belongs to Ahmad Uzair Shah.

Commands used:

```
radon cc -s app/domain/trends.py app/services/trend_detectors.py
python -m mccabe --min 1 app/domain/trends.py
python -m mccabe --min 1 app/services/trend_detectors.py
pytest -v tests/test_glucose_classification.py tests/test_trend_detectors.py
pytest -v tests/test_glucose_service.py tests/test_glucose_api.py -k "range or 19 or 601"
```
