/**
 * Parsing of the backend error body into a typed ApiError.
 *
 * Every backend error response has the shape
 *   {"error": {"code": str, "message": str, "fields"?: [{"field": str, "message": str}]}}
 * Anything else (proxy pages, FastAPI defaults, empty bodies) becomes a generic error,
 * so callers can always rely on status, code, message and fields being present.
 */

export interface FieldError {
  field: string
  message: string
}

export class ApiError extends Error {
  readonly status: number
  readonly code: string
  readonly fields: FieldError[]

  constructor(status: number, code: string, message: string, fields: FieldError[] = []) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.fields = fields
  }
}

export const GENERIC_ERROR_CODE = 'http_error'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isFieldError(value: unknown): value is FieldError {
  return isRecord(value) && typeof value.field === 'string' && typeof value.message === 'string'
}

function parseFields(value: unknown): FieldError[] {
  if (!Array.isArray(value)) {
    return []
  }
  return value
    .filter(isFieldError)
    .map(({ field, message }) => ({ field, message }))
}

/** Build an ApiError from an HTTP status and an already-decoded response body. */
export function parseApiError(status: number, body: unknown): ApiError {
  const error = isRecord(body) ? body.error : undefined
  if (isRecord(error) && typeof error.code === 'string' && typeof error.message === 'string') {
    return new ApiError(status, error.code, error.message, parseFields(error.fields))
  }
  return new ApiError(status, GENERIC_ERROR_CODE, `Request failed with status ${status}.`)
}
