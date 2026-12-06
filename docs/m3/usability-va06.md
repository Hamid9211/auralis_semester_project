# VA-06 usability walkthrough (NFR-05)

Owner and observer: Ahmad Uzair Shah. Written by Muhammad Hamid Quyyum from Uzair's walkthrough notes on 6 Dec 2026; reviewed by Ahmad Uzair Shah in the PR.

Planned in the SE431 M2 report (validation plan, VA-06): "Usability walkthrough with a non-team user", requirement NFR-05, evidence "interaction counts, notes". NFR-05 (SQAP §1, Table of quality attributes): log a reading or meal in 4 or fewer interactions; errors are shown next to the field.

This record contains only what the observer's notes say. Where the notes paraphrase a UI label, the exact label from the code on FINAL (`9515162`) is given in brackets with its source.

## 1. Session

| Item | Value |
|---|---|
| Date | 6 Dec 2026 |
| Observer | Ahmad Uzair Shah |
| Participant | P1: Ahmad Mustafa Shah, Accounting & Finance; the observer's brother; 18 or older; not a team member; had never seen or used Auralis |
| Consent | P1 agreed to his name, programme and words being recorded in the university report |
| Setup | Chrome, latest `dev`, on the observer's laptop; started on the Glucose page |
| Timing | The observer's estimates without a stopwatch, recorded as "about …" |
| Screenshots | T1 at 05:00 and T2 at 05:12 PKT, taken during the session; the T3 screen was recreated at 06:14 after the session (files `VA06_T1_..._0500.jpg`, `VA06_T2_..._0512.jpg`, `VA06_T3_..._recreated_0614.jpg`) |

Counting rule: typing into a field = 1; choosing a dropdown option = 1 (opening and picking together); each click on a button, tab, suggestion or +/− = 1; a click into an already-focused field = 0; wrong clicks count.

## 2. Tasks and observations

### T1: log a glucose reading (NFR-05)

Task read out: "You just measured your blood sugar after lunch. It's 140. Save it in the app." Time allowed: 3 min.

| Step | Action | Count |
|---|---|---|
| 1 | Clicked on the glucose value box [label "Glucose (mg/dL)", `ReadingForm.tsx:83`], which was already focused | 0 |
| 2 | Typed 140 | 1 |
| 3 | The Context field did not show "after lunch", so he opened the Context dropdown and chose the after-meal option [option "After meal", `lib/glucose.ts:17`; the default is "Fasting"] | 1 |
| 4 | Clicked Save [button "Save reading", `ReadingForm.tsx:120`] | 1 |

Interactions: **3** (5 physical actions). "Reading saved." appeared [`ReadingForm.tsx:125`], and 140 was at the top of the list. Time: about 2 minutes. No hesitation; nothing said. Ease: 5/5.

NFR-05: **pass** (3 interactions; target 4 or fewer).

### T2: log a meal (NFR-05, meal)

Task read out: "Go to the meals section. Log a lunch of white rice, one and a half portions, and save it." Time allowed: 4 min.

| Step | Action | Count |
|---|---|---|
| 1 | Clicked the Meals tab [nav label "Meals", `Layout.tsx:8`] | 1 |
| 2 | Clicked Search food [field "Search food", `MealsPage.tsx:98`] | 1 |
| 3 | Typed rice | 1 |
| 4 | Clicked "Brown rice, cooked" in the suggestions | 1 |
| 5 | Clicked + once; the portion showed 1.5 [step 0.5, range 0.5 to 3, default 1: `lib/meals.ts:9-12`] | 1 |
| 6 | Clicked Save [button "Save meal", `MealsPage.tsx:369`] | 1 |

Interactions: **6**. The walkthrough plan recorded this count for information, but the SQAP wording of NFR-05 ("log a reading or meal in ≤ 4 interactions", `sqap.md` §1) includes meals, and 6 is above 4: NFR-05 **not met** for meals (DF-VA06-4, see §5). "Meal saved." appeared [`MealsPage.tsx:373`]. The meal type was not changed and stayed on the default, Breakfast [`MealsPage.tsx:205`], instead of Lunch. He chose Brown rice instead of white rice. Time: about 120 seconds. Ease: 4/5.

Said: he expected + to go from 1 to 2, not to 1.5, and was confused about the "one and a half portion" step.

### T3: enter an invalid value (NFR-05, field-level error)

Task read out: "Go back to glucose. This time enter 700 and try to save it. Tell me what the app says." Time allowed: 2 min.

| Step | Action | Count |
|---|---|---|
| 1 | Clicked the Glucose tab [nav label "Glucose", `Layout.tsx:6`] | 1 |
| 2 | Typed 700 | 1 |
| 3 | Clicked Save ["Save reading"] | 1 |

Interactions: 3. The red message "Glucose must be between 20 and 600 mg/dL." appeared under the value box. The text matches the code exactly (`lib/glucose.ts:91`). He read it and explained it correctly.

Quotes:
- In English: "Given value (greater) that app does not take".
- In Pashto (transliterated by the observer): "No mei ghate warke app yai na accept kie", meaning "I gave a bigger value and the app does not accept it".

Time: about 60 seconds. Ease: 5/5. Field-level error under the field: **confirmed**.

### Final question

"What was the most confusing thing?" Answer: the portion size (the 0.5 step of the + button). Nothing else was said at the end.

## 3. Summary

| Task | Interactions | Completed as asked | Time (estimate) | Ease (1–5) |
|---|---|---|---|---|
| T1 glucose reading | 3 | yes | about 2 min | 5 |
| T2 meal | 6 | saved, but meal type Breakfast instead of Lunch and Brown rice instead of white rice | about 120 s | 4 |
| T3 invalid value | 3 | yes; error read and explained | about 60 s | 5 |

## 4. Findings

| ID | Severity | Finding | Evidence (notes) | Proposed action | Owner | Status |
|---|---|---|---|---|---|---|
| DF-VA06-1 | Low | The meal type was left on its default (Breakfast) for a lunch | T2: meal type not changed, stayed on Breakfast | Default the meal type from the time of day, and/or show the meal type next to Save | Ahmad Uzair Shah (Meals page) | Open, proposed for after M3 |
| DF-VA06-2 | Low | Brown rice was chosen instead of white rice from the suggestions | T2: clicked "Brown rice, cooked" for "white rice" | Show the full food name more prominently in the suggestion list and the item list | Ahmad Uzair Shah (Meals page) | Open, proposed for after M3 |
| DF-VA06-3 | Low | The + button steps the portion by 0.5; the participant expected 1 → 2 and named it the most confusing part | T2 remark; final question | Label the stepper "portions (½ steps)" or show "1½ portions" | Ahmad Uzair Shah (Meals page) | Open, proposed for after M3 |
| DF-VA06-4 | Medium | Logging a meal took 6 interactions, above the NFR-05 target of 4 | T2: Meals tab, Search food, typing, picking a suggestion, + and Save | Shorten the meal flow and re-run the task | Ahmad Uzair Shah (Meals page) | Open, after M3 |

## 5. Result

NFR-05 is **partly met**: reading met, meal not met.

- Reading: met. T1 took 3 interactions (target 4 or fewer), and T3 showed the error under the field, where the participant read and understood it. The automated tests in `GlucosePage.test.tsx` cover the same behaviour.
- Meal: not met. The SQAP objective for NFR-05 says "a reading **or meal**" in ≤ 4 interactions (`sqap.md` §1). The meal task (T2) took 6: Meals tab, Search food, typing, picking a suggestion, + and Save. Recorded as DF-VA06-4.

The status in `rtm-v3.md` is therefore P (partly verified) until the meal flow is shortened and the task is re-run. An earlier version of this record called NFR-05 validated for glucose logging only, with the meal count as a deviation; the team corrected this to P because the SQAP objective includes meals.

Limits:
- **One participant.** The result shows that the flow can be completed as specified. It does not measure how often it is.
- **Estimated times.** No stopwatch was used.
- **A family member as participant.** The observer's brother may have rated ease more kindly (5, 4, 5). The interaction counts and the task outcomes were observed, not rated, so this bias does not apply to them.
