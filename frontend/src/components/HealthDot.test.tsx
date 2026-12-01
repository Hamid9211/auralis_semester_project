import { render, screen, waitFor } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { HealthDot } from './HealthDot'

function jsonResponse(status: number, body: unknown): Response {
  return new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })
}

describe('HealthDot', () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    fetchMock.mockReset()
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('shows "checking" until the first answer arrives', () => {
    fetchMock.mockReturnValue(new Promise<Response>(() => {}))

    render(<HealthDot />)

    expect(screen.getByRole('status')).toHaveAccessibleName('Checking API…')
  })

  it('shows online when /health answers ok', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { status: 'ok', database: 'ok' }))

    render(<HealthDot />)

    await waitFor(() => expect(screen.getByRole('status')).toHaveAccessibleName('API online'))
    expect(String(fetchMock.mock.calls[0][0])).toMatch(/\/health$/)
  })

  it('shows a problem when /health answers with a server error', async () => {
    fetchMock.mockResolvedValue(
      jsonResponse(500, { error: { code: 'internal_error', message: 'An unexpected error occurred.' } }),
    )

    render(<HealthDot />)

    await waitFor(() => expect(screen.getByRole('status')).toHaveAccessibleName('API problem'))
  })

  it('shows offline when the server cannot be reached', async () => {
    fetchMock.mockRejectedValue(new TypeError('Failed to fetch'))

    render(<HealthDot />)

    await waitFor(() => expect(screen.getByRole('status')).toHaveAccessibleName('API offline'))
  })

  it('checks again on an interval and updates the state', async () => {
    fetchMock
      .mockRejectedValueOnce(new TypeError('Failed to fetch'))
      .mockResolvedValue(jsonResponse(200, { status: 'ok', database: 'ok' }))

    render(<HealthDot intervalMs={20} />)

    await waitFor(() => expect(screen.getByRole('status')).toHaveAccessibleName('API offline'))
    await waitFor(() => expect(screen.getByRole('status')).toHaveAccessibleName('API online'))
    expect(fetchMock.mock.calls.length).toBeGreaterThanOrEqual(2)
  })

  it('stops checking after it is removed', async () => {
    fetchMock.mockResolvedValue(jsonResponse(200, { status: 'ok', database: 'ok' }))

    const { unmount } = render(<HealthDot intervalMs={20} />)
    await waitFor(() => expect(screen.getByRole('status')).toHaveAccessibleName('API online'))
    unmount()
    const callsAtUnmount = fetchMock.mock.calls.length

    await new Promise((resolve) => setTimeout(resolve, 80))

    expect(fetchMock.mock.calls.length).toBe(callsAtUnmount)
  })
})
