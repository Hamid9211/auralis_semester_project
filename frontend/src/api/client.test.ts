import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { ApiError, API_BASE_URL, apiClient, DEFAULT_API_URL, resolveBaseUrl } from './client'

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { 'Content-Type': 'application/json' },
  })
}

describe('resolveBaseUrl', () => {
  it('uses the default when VITE_API_URL is not set', () => {
    expect(DEFAULT_API_URL).toBe('http://localhost:8000/api')
    expect(resolveBaseUrl(undefined)).toBe(DEFAULT_API_URL)
    expect(resolveBaseUrl('   ')).toBe(DEFAULT_API_URL)
  })

  it('uses VITE_API_URL without a trailing slash', () => {
    expect(resolveBaseUrl('https://auralis.example/api/')).toBe('https://auralis.example/api')
    expect(resolveBaseUrl('http://127.0.0.1:9000/api')).toBe('http://127.0.0.1:9000/api')
  })

  it('reads the base URL from the environment at start-up', () => {
    expect(API_BASE_URL).toBe(resolveBaseUrl(import.meta.env.VITE_API_URL))
  })
})

describe('apiClient', () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('GETs the base URL plus the path and returns the parsed JSON', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { status: 'ok', database: 'ok' }))

    const result = await apiClient.get<{ status: string }>('/health')

    expect(result).toEqual({ status: 'ok', database: 'ok' })
    const [url, init] = fetchMock.mock.calls[0]
    expect(url).toBe(`${API_BASE_URL}/health`)
    expect(init?.method).toBe('GET')
  })

  it('adds query parameters and skips empty ones', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, []))

    await apiClient.get('/glucose', { start: '2026-12-01T00:00:00+05:00', end: undefined, days: 7, q: '' })

    const url = new URL(String(fetchMock.mock.calls[0][0]))
    expect(url.pathname.endsWith('/glucose')).toBe(true)
    expect(url.searchParams.get('start')).toBe('2026-12-01T00:00:00+05:00')
    expect(url.searchParams.get('days')).toBe('7')
    expect(url.searchParams.has('end')).toBe(false)
    expect(url.searchParams.has('q')).toBe(false)
  })

  it('POSTs a JSON body with the JSON content type', async () => {
    const reading = { id: 1, value_mg_dl: 110, measured_at: '2026-12-02T08:00:00Z', context: 'fasting' }
    fetchMock.mockResolvedValue(jsonResponse(201, reading))

    const result = await apiClient.post('/glucose', { value_mg_dl: 110 })

    expect(result).toEqual(reading)
    const [, init] = fetchMock.mock.calls[0]
    expect(init?.method).toBe('POST')
    expect(init?.body).toBe(JSON.stringify({ value_mg_dl: 110 }))
    expect(new Headers(init?.headers).get('Content-Type')).toBe('application/json')
  })

  it('POSTs form data without setting the content type itself', async () => {
    fetchMock.mockResolvedValue(jsonResponse(202, { id: 4, status: 'pending' }))
    const form = new FormData()
    form.append('file', new Blob(['%PDF-1.4'], { type: 'application/pdf' }), 'report.pdf')

    await apiClient.postForm('/reports', form)

    const [, init] = fetchMock.mock.calls[0]
    expect(init?.method).toBe('POST')
    expect(init?.body).toBe(form)
    expect(new Headers(init?.headers).has('Content-Type')).toBe(false)
  })

  it('returns undefined for 204 No Content', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }))

    await expect(apiClient.delete('/glucose/3')).resolves.toBeUndefined()
    expect(fetchMock.mock.calls[0][1]?.method).toBe('DELETE')
  })

  it('throws ApiError parsed from the error body', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(422, {
        error: {
          code: 'validation_error',
          message: 'Request data is invalid.',
          fields: [{ field: 'value_mg_dl', message: 'Input should be greater than or equal to 20' }],
        },
      }),
    )

    const err = await apiClient.post('/glucose', { value_mg_dl: 5 }).catch((e: unknown) => e)

    expect(err).toBeInstanceOf(ApiError)
    expect(err).toMatchObject({
      status: 422,
      code: 'validation_error',
      fields: [{ field: 'value_mg_dl', message: 'Input should be greater than or equal to 20' }],
    })
  })

  it('throws a generic ApiError when the error body is not JSON', async () => {
    fetchMock.mockResolvedValue(new Response('Bad Gateway', { status: 502 }))

    const err = await apiClient.get('/reports').catch((e: unknown) => e)

    expect(err).toBeInstanceOf(ApiError)
    expect(err).toMatchObject({ status: 502, code: 'http_error', fields: [] })
  })

  it('throws a network ApiError with status 0 when the server cannot be reached', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

    const err = await apiClient.get('/health').catch((e: unknown) => e)

    expect(err).toBeInstanceOf(ApiError)
    expect(err).toMatchObject({ status: 0, code: 'network_error', fields: [] })
  })
})
