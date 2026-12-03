import { describe, expect, it } from 'vitest'
import { MAX_PORTION, MIN_PORTION, PORTION_STEP, clampPortion, stepPortion } from './meals'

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
