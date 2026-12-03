// Meals and foods (M3) endpoints (owner: Ahmad Uzair Shah).
// Add typed functions here that call apiClient from ./client; do not edit client.ts.
import type { MealPayload, MealType } from '../lib/meals'
import { apiClient } from './client'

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
