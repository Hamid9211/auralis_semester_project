import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { getDailyTotals } from './meals'

// DF-SYS-01: daily totals must be grouped by the browser's local day, so the request
// carries the time-zone offset in minutes east of UTC.
describe('getDailyTotals', () => {
  const fetchMock = vi.fn<typeof fetch>()

  beforeEach(() => {
    fetchMock.mockReset()
    fetchMock.mockResolvedValue(
      new Response('[]', { status: 200, headers: { 'Content-Type': 'application/json' } }),
    )
    vi.stubGlobal('fetch', fetchMock)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it("sends the browser's time-zone offset (UTC+5 -> tz_offset_minutes=300)", async () => {
    // getTimezoneOffset is minutes *behind* UTC, so UTC+5 gives -300.
    vi.spyOn(Date.prototype, 'getTimezoneOffset').mockReturnValue(-300)

    await getDailyTotals(7)

    const url = new URL(String(fetchMock.mock.calls[0][0]))
    expect(url.pathname).toMatch(/\/meals\/daily-totals$/)
    expect(url.searchParams.get('days')).toBe('7')
    expect(url.searchParams.get('tz_offset_minutes')).toBe('300')
  })

  it('sends a negative offset for time zones west of UTC', async () => {
    vi.spyOn(Date.prototype, 'getTimezoneOffset').mockReturnValue(300)

    await getDailyTotals(7)

    const url = new URL(String(fetchMock.mock.calls[0][0]))
    expect(url.searchParams.get('tz_offset_minutes')).toBe('-300')
  })
})
