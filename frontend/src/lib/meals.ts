/**
 * Pure logic of the meal logging page (M3, FR-ML-01 to FR-ML-05, NFR-05, NFR-06).
 * Limits mirror backend/app/domain/meals.py; the backend checks them again.
 */

import type { FieldErrorMap } from './fieldErrors'
import { formatIsoWithOffset, parseLocalInput, toIsoWithOffset } from './glucose'

export const MIN_PORTION = 0.5
export const MAX_PORTION = 3
export const PORTION_STEP = 0.5
export const DEFAULT_PORTION = 1

/** Round a portion to the nearest 0.5 step and keep it within 0.5 to 3 servings. */
export function clampPortion(portion: number): number {
  if (!Number.isFinite(portion)) {
    return DEFAULT_PORTION
  }
  const stepped = Math.round(portion / PORTION_STEP) * PORTION_STEP
  return Math.min(MAX_PORTION, Math.max(MIN_PORTION, stepped))
}

/** One step up (+1) or down (-1), stopping at the limits. */
export function stepPortion(portion: number, direction: 1 | -1): number {
  return clampPortion(portion + direction * PORTION_STEP)
}

/** Wait this long after the last key press before searching (FR-ML-01). */
export const SEARCH_DELAY_MS = 200
export const MAX_SEARCH_LENGTH = 50
export const MAX_SUGGESTIONS = 10

/** The text to send as ?q=, or null when it must not be searched (empty or too long). */
export function toSearchQuery(text: string): string | null {
  const query = text.trim()
  return query && query.length <= MAX_SEARCH_LENGTH ? query : null
}

export type MealType = 'breakfast' | 'lunch' | 'dinner' | 'snack'

export const MEAL_TYPES: ReadonlyArray<{ value: MealType; label: string }> = [
  { value: 'breakfast', label: 'Breakfast' },
  { value: 'lunch', label: 'Lunch' },
  { value: 'dinner', label: 'Dinner' },
  { value: 'snack', label: 'Snack' },
]

export function mealTypeLabel(type: MealType): string {
  return MEAL_TYPES.find((t) => t.value === type)?.label ?? type
}

export const MAX_ITEMS_PER_MEAL = 20

/** A food (values per serving) with the number of servings eaten. */
export interface PortionedFood {
  food: { id: number; carbs_g: number; calories_kcal: number }
  portion: number
}

export interface NutritionTotals {
  carbs_g: number
  calories_kcal: number
}

/** Round to one decimal, as the backend does for totals. */
export function round1(value: number): number {
  return Math.round(value * 10) / 10
}

/** Carbs and calories of one item: the food's values times the portion. */
export function itemTotals({ food, portion }: PortionedFood): NutritionTotals {
  return { carbs_g: round1(food.carbs_g * portion), calories_kcal: round1(food.calories_kcal * portion) }
}

/** Live total of a meal: the sum of item values times portion (FR-ML-03). */
export function mealTotals(items: readonly PortionedFood[]): NutritionTotals {
  let carbs = 0
  let calories = 0
  for (const { food, portion } of items) {
    carbs += food.carbs_g * portion
    calories += food.calories_kcal * portion
  }
  return { carbs_g: round1(carbs), calories_kcal: round1(calories) }
}

/** Body of POST /api/meals. */
export interface MealPayload {
  meal_type: MealType
  eaten_at: string
  items: Array<{ food_id: number; portion: number }>
}

export interface MealFormCheck {
  /** datetime-local value, e.g. "2026-12-03T13:30" (local time). */
  eaten_at: string
  itemCount: number
}

function validateEatenAt(raw: string, now: Date): string | undefined {
  if (!raw.trim()) {
    return 'Enter the date and time.'
  }
  const date = parseLocalInput(raw)
  if (!date) {
    return 'Enter a valid date and time.'
  }
  // The input has minute precision, so the current minute is not "in the future".
  const endOfThisMinute = new Date(now)
  endOfThisMinute.setSeconds(59, 999)
  return date > endOfThisMinute ? 'The time cannot be in the future.' : undefined
}

/** Client checks before saving; returns a message per invalid field (empty when valid). */
export function validateMealForm(values: MealFormCheck, now: Date = new Date()): FieldErrorMap {
  const errors: FieldErrorMap = {}
  if (values.itemCount < 1) {
    errors.items = 'Add at least one food.'
  } else if (values.itemCount > MAX_ITEMS_PER_MEAL) {
    errors.items = `A meal can have at most ${MAX_ITEMS_PER_MEAL} foods.`
  }
  const timeError = validateEatenAt(values.eaten_at, now)
  if (timeError) errors.eaten_at = timeError
  return errors
}

/** Build the POST body; call only after validateMealForm returned no errors. */
export function toMealPayload(mealType: MealType, eatenAt: string, items: readonly PortionedFood[]): MealPayload {
  return {
    meal_type: mealType,
    eaten_at: toIsoWithOffset(eatenAt) ?? eatenAt,
    items: items.map(({ food, portion }) => ({ food_id: food.id, portion })),
  }
}

/** Period of the daily totals chart and the meal impact list (FR-ML-04, FR-ML-05). */
export const SUMMARY_DAYS = 7

/** Local midnight of the given day as ISO 8601 with offset, the start of "today's meals". */
export function startOfDayIso(now: Date = new Date()): string {
  return formatIsoWithOffset(new Date(now.getFullYear(), now.getMonth(), now.getDate()))
}
