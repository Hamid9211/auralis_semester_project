import { describe, expect, it } from 'vitest'
import {
  MAX_ITEMS_PER_MEAL,
  MAX_PORTION,
  MAX_SEARCH_LENGTH,
  MEAL_TYPES,
  MIN_PORTION,
  PORTION_STEP,
  SEARCH_DELAY_MS,
  clampPortion,
  itemTotals,
  mealTotals,
  stepPortion,
  toMealPayload,
  toSearchQuery,
  validateMealForm,
} from './meals'

const RICE = { id: 1, carbs_g: 45, calories_kcal: 200 }
const APPLE = { id: 2, carbs_g: 25, calories_kcal: 95 }

describe('portion limits (FR-ML-02, NFR-06)', () => {
  it('match the backend: 0.5 to 3 servings in steps of 0.5', () => {
    expect(MIN_PORTION).toBe(0.5)
    expect(MAX_PORTION).toBe(3)
    expect(PORTION_STEP).toBe(0.5)
  })
})

describe('clampPortion', () => {
  it.each([0.5, 1, 1.5, 2, 2.5, 3])('keeps the valid portion %s', (portion) => {
    expect(clampPortion(portion)).toBe(portion)
  })

  it.each([
    [0.49, 0.5],
    [0, 0.5],
    [-2, 0.5],
    [3.01, 3],
    [10, 3],
  ])('clamps %s to %s', (portion, expected) => {
    expect(clampPortion(portion)).toBe(expected)
  })

  it.each([
    [1.2, 1],
    [1.25, 1.5],
    [1.74, 1.5],
    [2.8, 3],
  ])('rounds %s to the nearest step, %s', (portion, expected) => {
    expect(clampPortion(portion)).toBe(expected)
  })

  it.each([Number.NaN, Number.POSITIVE_INFINITY])('turns %s into one serving', (portion) => {
    expect(clampPortion(portion)).toBe(1)
  })
})

describe('stepPortion', () => {
  it('goes up and down by 0.5', () => {
    expect(stepPortion(1, 1)).toBe(1.5)
    expect(stepPortion(1, -1)).toBe(0.5)
  })

  it('stops at the lower boundary', () => {
    expect(stepPortion(0.5, -1)).toBe(0.5)
  })

  it('stops at the upper boundary', () => {
    expect(stepPortion(3, 1)).toBe(3)
    expect(stepPortion(2.5, 1)).toBe(3)
  })
})

describe('food search text (FR-ML-01)', () => {
  it('waits 200 ms and allows 1 to 50 characters, like the backend', () => {
    expect(SEARCH_DELAY_MS).toBe(200)
    expect(MAX_SEARCH_LENGTH).toBe(50)
  })

  it.each(['', ' ', '   \t '])('ignores empty text %j', (text) => {
    expect(toSearchQuery(text)).toBeNull()
  })

  it('trims the text', () => {
    expect(toSearchQuery('  rice ')).toBe('rice')
  })

  it('accepts 1 and 50 characters', () => {
    expect(toSearchQuery('r')).toBe('r')
    expect(toSearchQuery('r'.repeat(50))).toBe('r'.repeat(50))
  })

  it('ignores more than 50 characters', () => {
    expect(toSearchQuery('r'.repeat(51))).toBeNull()
  })
})

describe('live meal total (FR-ML-03)', () => {
  it('values one item as the food value times the portion', () => {
    expect(itemTotals({ food: RICE, portion: 1.5 })).toEqual({ carbs_g: 67.5, calories_kcal: 300 })
  })

  it('is zero for an empty meal', () => {
    expect(mealTotals([])).toEqual({ carbs_g: 0, calories_kcal: 0 })
  })

  it('is the sum of item values times portion', () => {
    const items = [
      { food: RICE, portion: 1.5 },
      { food: APPLE, portion: 2 },
    ]
    expect(mealTotals(items)).toEqual({ carbs_g: 117.5, calories_kcal: 490 })
  })

  it('counts the same food twice when it is added twice', () => {
    expect(mealTotals([{ food: APPLE, portion: 1 }, { food: APPLE, portion: 0.5 }])).toEqual({
      carbs_g: 37.5,
      calories_kcal: 142.5,
    })
  })

  it('rounds to one decimal, like the backend', () => {
    const items = [
      { food: { id: 3, carbs_g: 0.1, calories_kcal: 1.1 }, portion: 1 },
      { food: { id: 4, carbs_g: 0.2, calories_kcal: 1.2 }, portion: 1 },
    ]
    expect(mealTotals(items)).toEqual({ carbs_g: 0.3, calories_kcal: 2.3 })
  })
})

describe('meal form', () => {
  const NOW = new Date(2026, 11, 3, 13, 30, 20)

  it('offers the four meal types of the API', () => {
    expect(MEAL_TYPES.map((t) => t.value)).toEqual(['breakfast', 'lunch', 'dinner', 'snack'])
  })

  it('accepts a meal with one food eaten now', () => {
    expect(validateMealForm({ eaten_at: '2026-12-03T13:30', itemCount: 1 }, NOW)).toEqual({})
  })

  it('needs at least one food', () => {
    expect(validateMealForm({ eaten_at: '2026-12-03T13:30', itemCount: 0 }, NOW)).toEqual({
      items: 'Add at least one food.',
    })
  })

  it('allows at most 20 foods', () => {
    expect(validateMealForm({ eaten_at: '2026-12-03T13:30', itemCount: MAX_ITEMS_PER_MEAL }, NOW)).toEqual({})
    expect(validateMealForm({ eaten_at: '2026-12-03T13:30', itemCount: MAX_ITEMS_PER_MEAL + 1 }, NOW)).toEqual({
      items: 'A meal can have at most 20 foods.',
    })
  })

  it.each([
    ['', 'Enter the date and time.'],
    ['yesterday', 'Enter a valid date and time.'],
    ['2026-12-03T13:31', 'The time cannot be in the future.'],
  ])('rejects the time %j', (eatenAt, message) => {
    expect(validateMealForm({ eaten_at: eatenAt, itemCount: 1 }, NOW)).toEqual({ eaten_at: message })
  })

  it('builds the POST body with the time as ISO 8601 with offset', () => {
    const payload = toMealPayload('lunch', '2026-12-03T13:30', [
      { food: RICE, portion: 1.5 },
      { food: APPLE, portion: 1 },
    ])

    expect(payload.meal_type).toBe('lunch')
    expect(payload.eaten_at).toMatch(/^2026-12-03T13:30:00[+-]\d{2}:\d{2}$/)
    expect(payload.items).toEqual([
      { food_id: 1, portion: 1.5 },
      { food_id: 2, portion: 1 },
    ])
  })
})
