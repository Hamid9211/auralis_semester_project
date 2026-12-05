/**
 * Maps backend field errors (fields[].field paths such as "items.0.portion") to the
 * names of form inputs, so each message can be shown under its own input (NFR-05).
 */

import { ApiError, type FieldError } from './apiError'

export type FieldErrorMap = Record<string, string>

export interface FieldErrorOptions {
  /** Rename a backend path to an input name, e.g. { measured_at: 'time' }. */
  aliases?: Record<string, string>
  /** Input names the form has. Errors for other paths are returned as unmatched. */
  inputs?: readonly string[]
}

export interface MappedFieldErrors {
  byField: FieldErrorMap
  unmatched: FieldError[]
}

const LOCATION_PREFIXES = ['query.', 'path.']

/** Strip the "query." / "path." location prefix FastAPI puts on non-body errors. */
export function normaliseFieldPath(path: string): string {
  const prefix = LOCATION_PREFIXES.find((p) => path.startsWith(p))
  return prefix ? path.slice(prefix.length) : path
}

export function mapFieldErrors(
  source: readonly FieldError[] | ApiError,
  options: FieldErrorOptions = {},
): MappedFieldErrors {
  const fields = source instanceof ApiError ? source.fields : source
  const { aliases = {}, inputs } = options
  const byField: FieldErrorMap = {}
  const unmatched: FieldError[] = []

  for (const error of fields) {
    const path = normaliseFieldPath(error.field)
    const name = aliases[path] ?? path
    if (!name || (inputs && !inputs.includes(name))) {
      unmatched.push(error)
    } else if (!(name in byField)) {
      byField[name] = error.message
    }
  }
  return { byField, unmatched }
}
