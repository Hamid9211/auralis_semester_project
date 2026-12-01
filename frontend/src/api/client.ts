/**
 * Shared typed fetch wrapper for the Auralis API.
 *
 * Module endpoints live in their own files (glucose.ts, trends.ts, meals.ts,
 * reports.ts) and call apiClient; do not add endpoints here.
 * Every non-2xx response is thrown as an ApiError {status, code, message, fields}.
 */

import { ApiError, parseApiError } from '../lib/apiError'

export { ApiError } from '../lib/apiError'
export type { FieldError } from '../lib/apiError'

export const DEFAULT_API_URL = 'http://localhost:8000/api'

/** Return the API base URL from VITE_API_URL, or the default, without a trailing slash. */
export function resolveBaseUrl(envValue: string | undefined): string {
  const trimmed = envValue?.trim()
  if (!trimmed) {
    return DEFAULT_API_URL
  }
  return trimmed.replace(/\/+$/, '')
}

export const API_BASE_URL = resolveBaseUrl(import.meta.env.VITE_API_URL)

export type QueryValue = string | number | boolean | null | undefined
export type Query = Record<string, QueryValue>

function buildUrl(path: string, query?: Query): string {
  const url = `${API_BASE_URL}${path.startsWith('/') ? path : `/${path}`}`
  if (!query) {
    return url
  }
  const params = new URLSearchParams()
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') {
      params.append(key, String(value))
    }
  }
  const search = params.toString()
  return search ? `${url}?${search}` : url
}

async function readBody(response: Response): Promise<unknown> {
  const text = await response.text()
  if (!text) {
    return undefined
  }
  try {
    return JSON.parse(text)
  } catch {
    return text
  }
}

async function request<T>(method: string, path: string, init: RequestInit = {}, query?: Query): Promise<T> {
  let response: Response
  try {
    response = await fetch(buildUrl(path, query), { ...init, method })
  } catch {
    throw new ApiError(0, 'network_error', 'Cannot reach the Auralis server. Is the backend running?')
  }

  const body = await readBody(response)
  if (!response.ok) {
    throw parseApiError(response.status, body)
  }
  return body as T
}

export const apiClient = {
  get<T>(path: string, query?: Query): Promise<T> {
    return request<T>('GET', path, {}, query)
  },

  post<T>(path: string, body: unknown): Promise<T> {
    return request<T>('POST', path, {
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body),
    })
  },

  /** Multipart upload; the browser sets the Content-Type with the boundary. */
  postForm<T>(path: string, form: FormData): Promise<T> {
    return request<T>('POST', path, { body: form })
  },

  delete(path: string): Promise<void> {
    return request<void>('DELETE', path)
  },
}
