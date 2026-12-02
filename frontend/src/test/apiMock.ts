/**
 * Test helper: replaces global fetch with a small router keyed by "METHOD /path"
 * (path without the /api prefix), e.g. "GET /glucose" or "DELETE /glucose/:id".
 */

import { vi } from 'vitest'

export interface MockRequest {
  url: URL
  method: string
  body: unknown
}

export type Route = (request: MockRequest) => Response | Promise<Response>

export function jsonResponse(status: number, body?: unknown): Response {
  if (body === undefined) {
    return new Response(null, { status })
  }
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

function parseBody(body: BodyInit | null | undefined): unknown {
  if (typeof body !== 'string') {
    return body ?? undefined
  }
  try {
    return JSON.parse(body)
  } catch {
    return body
  }
}

export function stubApi(routes: Record<string, Route>) {
  const requests: MockRequest[] = []
  const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = new URL(String(input))
    const method = init?.method ?? 'GET'
    const path = url.pathname.replace(/^\/api/, '')
    const request = { url, method, body: parseBody(init?.body) }
    requests.push(request)
    const route = routes[`${method} ${path}`] ?? routes[`${method} ${path.replace(/\/\d+$/, '/:id')}`]
    if (!route) {
      return jsonResponse(404, { error: { code: 'not_found', message: `No mock for ${method} ${path}` } })
    }
    return route(request)
  })
  vi.stubGlobal('fetch', fetchMock)

  return {
    fetchMock,
    requests,
    /** Requests sent with this method to this path (without query). */
    calls(method: string, path: string): MockRequest[] {
      return requests.filter((r) => r.method === method && r.url.pathname.replace(/^\/api/, '') === path)
    },
  }
}
