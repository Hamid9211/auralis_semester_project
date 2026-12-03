import { describe, expect, it } from 'vitest'
import {
  MAX_PORTION,
  MAX_SEARCH_LENGTH,
  MIN_PORTION,
  PORTION_STEP,
  SEARCH_DELAY_MS,
  clampPortion,
  stepPortion,
  toSearchQuery,
} from './meals'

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
