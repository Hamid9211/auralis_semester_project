import { describe, expect, it } from 'vitest'
import { ApiError } from './apiError'
import { mapFieldErrors, normaliseFieldPath } from './fieldErrors'

describe('normaliseFieldPath', () => {
  it('keeps body paths as they are', () => {
    expect(normaliseFieldPath('value_mg_dl')).toBe('value_mg_dl')
    expect(normaliseFieldPath('items.0.portion')).toBe('items.0.portion')
  })

  it('removes the query and path prefixes FastAPI adds', () => {
    expect(normaliseFieldPath('query.days')).toBe('days')
    expect(normaliseFieldPath('path.reading_id')).toBe('reading_id')
  })
})

describe('mapFieldErrors', () => {
  it('maps each field path to its message', () => {
    const result = mapFieldErrors([
      { field: 'value_mg_dl', message: 'Input should be greater than or equal to 20' },
      { field: 'items.1.portion', message: 'Input should be less than or equal to 3' },
    ])

    expect(result.byField).toEqual({
      value_mg_dl: 'Input should be greater than or equal to 20',
      'items.1.portion': 'Input should be less than or equal to 3',
    })
    expect(result.unmatched).toEqual([])
  })

  it('keeps the first message when a field has several', () => {
    const result = mapFieldErrors([
      { field: 'context', message: 'first' },
      { field: 'context', message: 'second' },
    ])

    expect(result.byField).toEqual({ context: 'first' })
  })

  it('renames backend paths to input names with aliases', () => {
    const result = mapFieldErrors([{ field: 'measured_at', message: 'Invalid datetime' }], {
      aliases: { measured_at: 'time' },
    })

    expect(result.byField).toEqual({ time: 'Invalid datetime' })
  })

  it('reports errors for fields the form does not have as unmatched', () => {
    const result = mapFieldErrors(
      [
        { field: 'value_mg_dl', message: 'too low' },
        { field: 'patient_id', message: 'unexpected' },
        { field: '', message: 'body is missing' },
      ],
      { inputs: ['value_mg_dl', 'context'] },
    )

    expect(result.byField).toEqual({ value_mg_dl: 'too low' })
    expect(result.unmatched).toEqual([
      { field: 'patient_id', message: 'unexpected' },
      { field: '', message: 'body is missing' },
    ])
  })

  it('accepts an ApiError directly', () => {
    const err = new ApiError(422, 'validation_error', 'Request data is invalid.', [
      { field: 'query.days', message: 'Input should be 7, 14 or 30' },
    ])

    expect(mapFieldErrors(err).byField).toEqual({ days: 'Input should be 7, 14 or 30' })
  })
})
