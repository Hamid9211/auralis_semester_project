import { useState } from 'react'
import { ApiError } from '../lib/apiError'
import { mapFieldErrors, type FieldErrorMap, type FieldErrorOptions } from '../lib/fieldErrors'

export const GENERIC_FORM_ERROR = 'Something went wrong. Please try again.'

export interface UseFieldErrors {
  /** Message per input name. */
  errors: FieldErrorMap
  /** Message to show above or below the form when no single input is to blame. */
  formError: string | null
  errorFor: (input: string) => string | undefined
  /** Take any thrown error; returns true when at least one input got an error. */
  setFromError: (error: unknown) => boolean
  /** Clear one input's error, or all errors when called without a name. */
  clear: (input?: string) => void
}

/**
 * Form state for errors from the API: maps ApiError.fields[].field to inputs.
 *
 *   const { errorFor, formError, setFromError, clear } = useFieldErrors()
 *   try { await save() } catch (e) { setFromError(e) }
 *   <Input name="value_mg_dl" error={errorFor('value_mg_dl')} />
 */
export function useFieldErrors(options: FieldErrorOptions = {}): UseFieldErrors {
  const [errors, setErrors] = useState<FieldErrorMap>({})
  const [formError, setFormError] = useState<string | null>(null)

  function setFromError(error: unknown): boolean {
    if (!(error instanceof ApiError)) {
      setErrors({})
      setFormError(GENERIC_FORM_ERROR)
      return false
    }
    const { byField, unmatched } = mapFieldErrors(error, options)
    const hasFieldErrors = Object.keys(byField).length > 0
    setErrors(byField)
    if (unmatched.length > 0) {
      setFormError(unmatched.map((f) => (f.field ? `${f.field}: ${f.message}` : f.message)).join(' '))
    } else {
      setFormError(hasFieldErrors ? null : error.message)
    }
    return hasFieldErrors
  }

  function clear(input?: string): void {
    if (input === undefined) {
      setErrors({})
      setFormError(null)
      return
    }
    setErrors((current) => {
      if (!(input in current)) {
        return current
      }
      const next = { ...current }
      delete next[input]
      return next
    })
  }

  return {
    errors,
    formError,
    errorFor: (input) => errors[input],
    setFromError,
    clear,
  }
}
