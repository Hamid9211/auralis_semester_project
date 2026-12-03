// Meals and foods (M3) endpoints (owner: Ahmad Uzair Shah).
// Add typed functions here that call apiClient from ./client; do not edit client.ts.
import type { DateRange } from '../lib/glucose'
import type { MealPayload, MealType } from '../lib/meals'
import { apiClient } from './client'
import type { Reading } from './glucose'

/** A food from the nutrition table; values are per serving. */
export interface Food {
  id: number
  name: string
  serving_description: string
  carbs_g: number
  calories_kcal: number
}

/** GET /api/foods?q=text -> Food[] (at most 10) */
export function searchFoods(q: string): Promise<Food[]> {
  return apiClient.get<Food[]>('/foods', { q })
}

export interface MealItem {
  food: Food
  portion: number
  carbs_g: number
  calories_kcal: number
}

export interface Meal {
  id: number
  meal_type: MealType
  eaten_at: string
  items: MealItem[]
  total_carbs_g: number
  total_calories_kcal: number
}

/** POST /api/meals -> 201 Meal */
export function createMeal(payload: MealPayload): Promise<Meal> {
  return apiClient.post<Meal>('/meals', payload)
}

/** GET /api/meals?start&end -> Meal[], newest first */
export function listMeals(range: DateRange = {}): Promise<Meal[]> {
  return apiClient.get<Meal[]>('/meals', { start: range.start, end: range.end })
}

/** Carbs and calories of one day (UTC), from GET /api/meals/daily-totals. */
export interface DailyTotal {
  day: string
  carbs_g: number
  calories_kcal: number
  meal_count: number
}

/** GET /api/meals/daily-totals?days=1..30 -> DailyTotal[], oldest first, days without meals are 0 */
export function getDailyTotals(days: number): Promise<DailyTotal[]> {
  return apiClient.get<DailyTotal[]>('/meals/daily-totals', { days })
}

/** A meal with the after-meal reading linked to it (within 2 hours) and whether it was high. */
export interface MealImpact {
  meal: Meal
  reading: Reading | null
  is_high: boolean
}

/** GET /api/meals/impact?days=1..30 -> MealImpact[] */
export function getMealImpact(days: number): Promise<MealImpact[]> {
  return apiClient.get<MealImpact[]>('/meals/impact', { days })
}
