/**
 * Pure logic of the glucose logging form (M1, FR-GL-01, FR-GL-02, NFR-05).
 * Client checks mirror the backend rules so most mistakes are caught before sending;
 * the backend checks them again and its 422 field errors are shown the same way.
 */

import type { FieldErrorMap } from './fieldErrors'

export const MIN_GLUCOSE_MG_DL = 20
export const MAX_GLUCOSE_MG_DL = 600

export type ReadingContext = 'fasting' | 'before_meal' | 'after_meal' | 'bedtime'

export const READING_CONTEXTS: ReadonlyArray<{ value: ReadingContext; label: string }> = [
  { value: 'fasting', label: 'Fasting' },
  { value: 'before_meal', label: 'Before meal' },
  { value: 'after_meal', label: 'After meal' },
  { value: 'bedtime', label: 'Bedtime' },
]

/** Form values as the inputs hold them; keys match the backend field names. */
export interface ReadingFormValues {
  value_mg_dl: string
  context: ReadingContext
  /** datetime-local value, e.g. "2026-12-02T08:30" (local time). */
  measured_at: string
}

/** Body of POST /api/glucose. */
export interface ReadingPayload {
  value_mg_dl: number
  context: ReadingContext
  measured_at: string
}

const pad = (n: number): string => String(n).padStart(2, '0')

/** "YYYY-MM-DDTHH:mm" in local time, the format of <input type="datetime-local">. */
export function toLocalInputValue(date: Date): string {
  return (
    `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}` +
    `T${pad(date.getHours())}:${pad(date.getMinutes())}`
  )
}

const LOCAL_INPUT = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})(?::(\d{2}))?$/

/** Parse a datetime-local value as local time; null when it is not one. */
export function parseLocalInput(value: string): Date | null {
  const match = LOCAL_INPUT.exec(value.trim())
  if (!match) {
    return null
  }
  const [year, month, day, hours, minutes, seconds = '0'] = match.slice(1).map((part) => part ?? '0')
  const date = new Date(+year, +month - 1, +day, +hours, +minutes, +seconds)
  // Reject values the Date constructor rolls over, such as 2026-02-31.
  return date.getMonth() === +month - 1 && date.getDate() === +day ? date : null
}

/** Format a date as ISO 8601 in local time with its offset, e.g. 2026-12-02T08:30:00+05:00. */
export function formatIsoWithOffset(date: Date): string {
  const offsetMinutes = -date.getTimezoneOffset()
  const sign = offsetMinutes >= 0 ? '+' : '-'
  const abs = Math.abs(offsetMinutes)
  return (
    `${toLocalInputValue(date)}:${pad(date.getSeconds())}` +
    `${sign}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`
  )
}

/** Convert a datetime-local value to ISO 8601 with offset; null when invalid. */
export function toIsoWithOffset(localValue: string): string | null {
  const date = parseLocalInput(localValue)
  return date ? formatIsoWithOffset(date) : null
}

export function defaultReadingForm(now: Date = new Date()): ReadingFormValues {
  return { value_mg_dl: '', context: 'fasting', measured_at: toLocalInputValue(now) }
}

function validateValue(raw: string): string | undefined {
  const text = raw.trim()
  if (!text) {
    return 'Enter a glucose value.'
  }
  const value = Number(text)
  if (!Number.isFinite(value)) {
    return 'Enter a number.'
  }
  if (value < MIN_GLUCOSE_MG_DL || value > MAX_GLUCOSE_MG_DL) {
    return `Glucose must be between ${MIN_GLUCOSE_MG_DL} and ${MAX_GLUCOSE_MG_DL} mg/dL.`
  }
  return undefined
}

function validateTime(raw: string, now: Date): string | undefined {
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
  if (date > endOfThisMinute) {
    return 'The time cannot be in the future.'
  }
  return undefined
}

/** Client checks; returns a message per invalid field (empty when valid). */
export function validateReadingForm(values: ReadingFormValues, now: Date = new Date()): FieldErrorMap {
  const errors: FieldErrorMap = {}
  const valueError = validateValue(values.value_mg_dl)
  if (valueError) errors.value_mg_dl = valueError
  if (!READING_CONTEXTS.some((c) => c.value === values.context)) errors.context = 'Choose a context.'
  const timeError = validateTime(values.measured_at, now)
  if (timeError) errors.measured_at = timeError
  return errors
}

/** Build the POST body; call only after validateReadingForm returned no errors. */
export function toReadingPayload(values: ReadingFormValues): ReadingPayload {
  return {
    value_mg_dl: Number(values.value_mg_dl.trim()),
    context: values.context,
    measured_at: toIsoWithOffset(values.measured_at) ?? values.measured_at,
  }
}

export function contextLabel(context: ReadingContext): string {
  return READING_CONTEXTS.find((c) => c.value === context)?.label ?? context
}

/** Query range of GET /api/glucose, ISO 8601 with offset. */
export interface DateRange {
  start?: string
  end?: string
}

const DATE_INPUT = /^(\d{4})-(\d{2})-(\d{2})$/

function parseDateInput(value: string, endOfDay: boolean): Date | null {
  const match = DATE_INPUT.exec(value)
  if (!match) {
    return null
  }
  const [year, month, day] = match.slice(1).map(Number)
  const date = endOfDay ? new Date(year, month - 1, day, 23, 59, 59) : new Date(year, month - 1, day)
  return date.getMonth() === month - 1 && date.getDate() === day ? date : null
}

/**
 * Turn the filter's "YYYY-MM-DD" inputs into a range covering whole local days:
 * start at 00:00:00 and end at 23:59:59, both with the local offset.
 */
export function toDateRange(startDate: string, endDate: string): { range?: DateRange; error?: string } {
  const start = startDate ? parseDateInput(startDate, false) : undefined
  const end = endDate ? parseDateInput(endDate, true) : undefined
  if (start === null || end === null) {
    return { error: 'Enter valid dates.' }
  }
  if (start && end && start > end) {
    return { error: 'The start date must be on or before the end date.' }
  }
  const range: DateRange = {}
  if (start) range.start = formatIsoWithOffset(start)
  if (end) range.end = formatIsoWithOffset(end)
  return { range }
}
