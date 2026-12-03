/**
 * Pure logic of the meal logging page (M3, FR-ML-01 to FR-ML-05, NFR-05, NFR-06).
 * Limits mirror backend/app/domain/meals.py; the backend checks them again.
 */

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
