import { describe, expect, it } from 'vitest'
import { ApiError, parseApiError } from './apiError'

describe('parseApiError', () => {
  it('reads code, message and fields from the standard error body', () => {
    const body = {
      error: {
        code: 'validation_error',
        message: 'Request data is invalid.',
        fields: [{ field: 'items.0.portion', message: 'Input should be less than or equal to 3' }],
      },
    }

    const err = parseApiError(422, body)

    expect(err).toBeInstanceOf(ApiError)
    expect(err).toBeInstanceOf(Error)
    expect(err.name).toBe('ApiError')
    expect(err.status).toBe(422)
    expect(err.code).toBe('validation_error')
    expect(err.message).toBe('Request data is invalid.')
    expect(err.fields).toEqual([
      { field: 'items.0.portion', message: 'Input should be less than or equal to 3' },
    ])
  })

  it('returns an empty fields list when the body has none', () => {
    const err = parseApiError(404, { error: { code: 'not_found', message: 'Reading 9 not found.' } })

    expect(err.status).toBe(404)
    expect(err.code).toBe('not_found')
    expect(err.message).toBe('Reading 9 not found.')
    expect(err.fields).toEqual([])
  })

  it.each([
    ['null', null],
    ['a plain string', 'Internal Server Error'],
    ['a FastAPI detail body', { detail: 'Not Found' }],
    ['an error with the wrong types', { error: { code: 5, message: null } }],
  ])('falls back to a generic error when the body is %s', (_label, body) => {
    const err = parseApiError(500, body)

    expect(err.status).toBe(500)
    expect(err.code).toBe('http_error')
    expect(err.message).toBe('Request failed with status 500.')
    expect(err.fields).toEqual([])
  })

  it('drops malformed field entries and keeps the valid ones', () => {
    const body = {
      error: {
        code: 'validation_error',
        message: 'Request data is invalid.',
        fields: [
          { field: 'value_mg_dl', message: 'Input should be a valid number' },
          { field: 3, message: 'bad' },
          'not an object',
          null,
        ],
      },
    }

    expect(parseApiError(422, body).fields).toEqual([
      { field: 'value_mg_dl', message: 'Input should be a valid number' },
    ])
  })

  it('ignores fields when it is not a list', () => {
    const body = { error: { code: 'validation_error', message: 'Invalid.', fields: 'oops' } }

    expect(parseApiError(422, body).fields).toEqual([])
  })
})
