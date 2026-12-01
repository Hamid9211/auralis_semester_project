import { describe, expect, it } from 'vitest'
import {
  MAX_GLUCOSE_MG_DL,
  MIN_GLUCOSE_MG_DL,
  READING_CONTEXTS,
  contextLabel,
  defaultReadingForm,
  toDateRange,
  toIsoWithOffset,
  toLocalInputValue,
  toReadingPayload,
  validateReadingForm,
  type ReadingFormValues,
} from './glucose'

// Local times, so the tests pass in any timezone (CI runs in UTC, laptops in PKT).
const NOW = new Date(2026, 11, 2, 8, 30, 45)
const OFFSET = /[+-]\d{2}:\d{2}$/

function form(overrides: Partial<ReadingFormValues> = {}): ReadingFormValues {
  return { value_mg_dl: '110', context: 'fasting', measured_at: '2026-12-02T08:00', ...overrides }
}

describe('reading form constants', () => {
  it('uses the backend limits 20 to 600 mg/dL', () => {
    expect(MIN_GLUCOSE_MG_DL).toBe(20)
    expect(MAX_GLUCOSE_MG_DL).toBe(600)
  })

  it('offers the four backend contexts with labels', () => {
    expect(READING_CONTEXTS.map((c) => c.value)).toEqual(['fasting', 'before_meal', 'after_meal', 'bedtime'])
    expect(READING_CONTEXTS.map((c) => c.label)).toEqual(['Fasting', 'Before meal', 'After meal', 'Bedtime'])
  })
})

describe('defaultReadingForm', () => {
  it('starts with an empty value, fasting context and the time set to now', () => {
    expect(defaultReadingForm(NOW)).toEqual({
      value_mg_dl: '',
      context: 'fasting',
      measured_at: '2026-12-02T08:30',
    })
  })
})

describe('toLocalInputValue', () => {
  it('formats a date for a datetime-local input, padded to the minute', () => {
    expect(toLocalInputValue(new Date(2026, 0, 5, 7, 4, 59))).toBe('2026-01-05T07:04')
  })
})

describe('toIsoWithOffset', () => {
  it('turns the local input value into ISO 8601 with the local offset', () => {
    const iso = toIsoWithOffset('2026-12-02T08:30')

    expect(iso).toMatch(/^2026-12-02T08:30:00/)
    expect(iso).toMatch(OFFSET)
    expect(new Date(iso!).getTime()).toBe(new Date(2026, 11, 2, 8, 30).getTime())
  })

  it('returns null for an empty or invalid value', () => {
    expect(toIsoWithOffset('')).toBeNull()
    expect(toIsoWithOffset('not-a-date')).toBeNull()
  })
})

describe('validateReadingForm', () => {
  it('accepts a valid reading', () => {
    expect(validateReadingForm(form(), NOW)).toEqual({})
  })

  it('accepts the limits 20 and 600', () => {
    expect(validateReadingForm(form({ value_mg_dl: '20' }), NOW)).toEqual({})
    expect(validateReadingForm(form({ value_mg_dl: '600' }), NOW)).toEqual({})
  })

  it('asks for a value when it is empty', () => {
    expect(validateReadingForm(form({ value_mg_dl: '  ' }), NOW)).toEqual({
      value_mg_dl: 'Enter a glucose value.',
    })
  })

  it('rejects a value that is not a number', () => {
    expect(validateReadingForm(form({ value_mg_dl: 'abc' }), NOW)).toEqual({ value_mg_dl: 'Enter a number.' })
  })

  it.each(['19.9', '601', '0', '-5'])('rejects %s mg/dL as out of range', (value) => {
    expect(validateReadingForm(form({ value_mg_dl: value }), NOW)).toEqual({
      value_mg_dl: 'Glucose must be between 20 and 600 mg/dL.',
    })
  })

  it('rejects a time in the future', () => {
    expect(validateReadingForm(form({ measured_at: '2026-12-02T08:31' }), NOW)).toEqual({
      measured_at: 'The time cannot be in the future.',
    })
  })

  it('accepts the current minute although now has seconds', () => {
    expect(validateReadingForm(form({ measured_at: '2026-12-02T08:30' }), NOW)).toEqual({})
  })

  it('asks for a time when it is empty or invalid', () => {
    expect(validateReadingForm(form({ measured_at: '' }), NOW)).toEqual({
      measured_at: 'Enter the date and time.',
    })
    expect(validateReadingForm(form({ measured_at: 'yesterday' }), NOW)).toEqual({
      measured_at: 'Enter a valid date and time.',
    })
  })

  it('rejects an unknown context', () => {
    expect(validateReadingForm(form({ context: 'lunch' as ReadingFormValues['context'] }), NOW)).toEqual({
      context: 'Choose a context.',
    })
  })

  it('reports every invalid field at once', () => {
    expect(Object.keys(validateReadingForm(form({ value_mg_dl: '700', measured_at: '' }), NOW))).toEqual([
      'value_mg_dl',
      'measured_at',
    ])
  })
})

describe('toReadingPayload', () => {
  it('builds the POST /glucose body with a number and an ISO time with offset', () => {
    const payload = toReadingPayload(form({ value_mg_dl: ' 110.5 ', context: 'after_meal' }))

    expect(payload.value_mg_dl).toBe(110.5)
    expect(payload.context).toBe('after_meal')
    expect(payload.measured_at).toMatch(/^2026-12-02T08:00:00/)
    expect(payload.measured_at).toMatch(OFFSET)
  })
})

describe('contextLabel', () => {
  it('shows the label of a context', () => {
    expect(contextLabel('before_meal')).toBe('Before meal')
    expect(contextLabel('bedtime')).toBe('Bedtime')
  })
})

describe('toDateRange (readings filter)', () => {
  it('returns no range when both dates are empty', () => {
    expect(toDateRange('', '')).toEqual({ range: {} })
  })

  it('starts at local midnight and ends at the last second of the end day, with offsets', () => {
    const { range, error } = toDateRange('2026-11-01', '2026-11-30')

    expect(error).toBeUndefined()
    expect(range?.start).toMatch(/^2026-11-01T00:00:00[+-]\d{2}:\d{2}$/)
    expect(range?.end).toMatch(/^2026-11-30T23:59:59[+-]\d{2}:\d{2}$/)
    expect(new Date(range!.start!).getTime()).toBe(new Date(2026, 10, 1).getTime())
  })

  it('allows only a start or only an end', () => {
    expect(toDateRange('2026-11-01', '').range).toEqual({ start: expect.stringMatching(/^2026-11-01T00:00:00/) })
    expect(toDateRange('', '2026-11-30').range).toEqual({ end: expect.stringMatching(/^2026-11-30T23:59:59/) })
  })

  it('accepts the same day as start and end', () => {
    expect(toDateRange('2026-12-02', '2026-12-02').error).toBeUndefined()
  })

  it('rejects a start after the end', () => {
    expect(toDateRange('2026-12-02', '2026-12-01')).toEqual({
      error: 'The start date must be on or before the end date.',
    })
  })

  it('rejects a date that is not valid', () => {
    expect(toDateRange('2026-02-31', '')).toEqual({ error: 'Enter valid dates.' })
  })
})
