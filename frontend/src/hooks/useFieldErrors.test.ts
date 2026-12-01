import { act, renderHook } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ApiError } from '../lib/apiError'
import { useFieldErrors } from './useFieldErrors'

const validationError = new ApiError(422, 'validation_error', 'Request data is invalid.', [
  { field: 'value_mg_dl', message: 'Input should be greater than or equal to 20' },
  { field: 'measured_at', message: 'Input should be a valid datetime' },
])

describe('useFieldErrors', () => {
  it('starts with no errors', () => {
    const { result } = renderHook(() => useFieldErrors())

    expect(result.current.errors).toEqual({})
    expect(result.current.errorFor('value_mg_dl')).toBeUndefined()
    expect(result.current.formError).toBeNull()
  })

  it('maps the field errors of an ApiError to inputs', () => {
    const { result } = renderHook(() => useFieldErrors())

    let handled = false
    act(() => {
      handled = result.current.setFromError(validationError)
    })

    expect(handled).toBe(true)
    expect(result.current.errorFor('value_mg_dl')).toBe('Input should be greater than or equal to 20')
    expect(result.current.errorFor('measured_at')).toBe('Input should be a valid datetime')
    expect(result.current.formError).toBeNull()
  })

  it('uses aliases and known inputs from its options', () => {
    const { result } = renderHook(() =>
      useFieldErrors({ inputs: ['value_mg_dl', 'time'], aliases: { measured_at: 'time' } }),
    )

    act(() => {
      result.current.setFromError(
        new ApiError(422, 'validation_error', 'Request data is invalid.', [
          { field: 'measured_at', message: 'Input should be a valid datetime' },
          { field: 'unknown', message: 'Field required' },
        ]),
      )
    })

    expect(result.current.errorFor('time')).toBe('Input should be a valid datetime')
    expect(result.current.formError).toBe('unknown: Field required')
  })

  it('shows the message as a form error when there are no field errors', () => {
    const { result } = renderHook(() => useFieldErrors())

    let handled = true
    act(() => {
      handled = result.current.setFromError(new ApiError(404, 'not_found', 'Reading 9 not found.'))
    })

    expect(handled).toBe(false)
    expect(result.current.errors).toEqual({})
    expect(result.current.formError).toBe('Reading 9 not found.')
  })

  it('shows a generic form error for errors that are not ApiErrors', () => {
    const { result } = renderHook(() => useFieldErrors())

    act(() => {
      result.current.setFromError(new Error('boom'))
    })

    expect(result.current.formError).toBe('Something went wrong. Please try again.')
  })

  it('clears one field or everything', () => {
    const { result } = renderHook(() => useFieldErrors())
    act(() => {
      result.current.setFromError(validationError)
    })

    act(() => {
      result.current.clear('value_mg_dl')
    })
    expect(result.current.errorFor('value_mg_dl')).toBeUndefined()
    expect(result.current.errorFor('measured_at')).toBe('Input should be a valid datetime')

    act(() => {
      result.current.clear()
    })
    expect(result.current.errors).toEqual({})
    expect(result.current.formError).toBeNull()
  })
})
