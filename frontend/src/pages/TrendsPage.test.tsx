import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse, stubApi } from '../test/apiMock'
import { TrendsPage } from './TrendsPage'

const REPORT = {
  days: 7,
  total: 3,
  low: 1,
  in_range: 1,
  high: 1,
  time_in_range_percent: 33.333333333333336,
  findings: [
    {
      code: 'recurring_morning_high',
      message: 'Your fasting readings were high on several mornings. Talk to your doctor about your evening routine.',
      reading_ids: [3],
    },
    { code: 'low_events', message: 'You had a low reading. Keep fast-acting sugar with you.', reading_ids: [1] },
  ],
  points: [
    { id: 1, value_mg_dl: 62, measured_at: '2026-11-28T02:00:00Z', context: 'fasting', level: 'low' },
    { id: 2, value_mg_dl: 120, measured_at: '2026-11-29T07:00:00Z', context: 'before_meal', level: 'in_range' },
    { id: 3, value_mg_dl: 215, measured_at: '2026-11-30T02:00:00Z', context: 'fasting', level: 'high' },
  ],
}

const EMPTY_REPORT = {
  days: 7,
  total: 0,
  low: 0,
  in_range: 0,
  high: 0,
  time_in_range_percent: null,
  findings: [],
  points: [],
}

beforeEach(() => {
  // Recharts renders nothing at zero size, and jsdom has no layout. Without a
  // ResizeObserver, Recharts keeps the chart's fixed initialDimension (720x300)
  // instead of measuring 0, so the SVG is really drawn in these tests.
  vi.stubGlobal('ResizeObserver', undefined)
})

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('TrendsPage', () => {
  it('loads 7 days by default and shows time in range with the counts', async () => {
    const api = stubApi({ 'GET /trends': () => jsonResponse(200, REPORT) })

    render(<TrendsPage />)

    const summary = await screen.findByRole('region', { name: 'Time in range' })
    expect(await within(summary).findByText('33.3%')).toBeInTheDocument()
    expect(within(summary).getByTestId('count-low')).toHaveTextContent('Low1')
    expect(within(summary).getByTestId('count-in_range')).toHaveTextContent('In range1')
    expect(within(summary).getByTestId('count-high')).toHaveTextContent('High1')
    expect(api.calls('GET', '/trends')[0].url.searchParams.get('days')).toBe('7')
    expect(screen.getByRole('button', { name: '7 days' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('switches between 7, 14 and 30 days', async () => {
    const api = stubApi({
      'GET /trends': ({ url }) => jsonResponse(200, { ...REPORT, days: Number(url.searchParams.get('days')) }),
    })
    const user = userEvent.setup()
    render(<TrendsPage />)
    await screen.findByText('33.3%')

    await user.click(screen.getByRole('button', { name: '14 days' }))
    await waitFor(() => expect(api.calls('GET', '/trends').at(-1)!.url.searchParams.get('days')).toBe('14'))
    expect(screen.getByRole('button', { name: '14 days' })).toHaveAttribute('aria-pressed', 'true')
    expect(screen.getByRole('button', { name: '7 days' })).toHaveAttribute('aria-pressed', 'false')

    await user.click(screen.getByRole('button', { name: '30 days' }))
    await waitFor(() => expect(api.calls('GET', '/trends').at(-1)!.url.searchParams.get('days')).toBe('30'))
  })

  it('draws the chart with one point per reading, coloured by level', async () => {
    stubApi({ 'GET /trends': () => jsonResponse(200, REPORT) })

    const { container } = render(<TrendsPage />)

    const points = await screen.findAllByTestId('trend-point')
    expect(container.querySelector('svg.recharts-surface')).not.toBeNull()
    expect(points.map((p) => p.getAttribute('data-level'))).toEqual(['low', 'in_range', 'high'])
    expect(points.map((p) => p.getAttribute('fill'))).toEqual(['#dc2626', '#059669', '#d97706'])
  })

  it('draws reference lines at 70 and 180 mg/dL', async () => {
    stubApi({ 'GET /trends': () => jsonResponse(200, REPORT) })

    const { container } = render(<TrendsPage />)

    await screen.findAllByTestId('trend-point')
    expect(container.querySelectorAll('.recharts-reference-line')).toHaveLength(2)
    expect(screen.getByText('Low < 70')).toBeInTheDocument()
    expect(screen.getByText('High > 180')).toBeInTheDocument()
  })

  it('shows each finding message as a guidance card', async () => {
    stubApi({ 'GET /trends': () => jsonResponse(200, REPORT) })

    render(<TrendsPage />)

    const findings = await screen.findByRole('region', { name: 'Findings' })
    const cards = within(findings).getAllByRole('article')
    expect(cards).toHaveLength(2)
    expect(cards[0]).toHaveTextContent(REPORT.findings[0].message)
    expect(cards[1]).toHaveTextContent(REPORT.findings[1].message)
  })

  it('shows "No data" and no chart when time_in_range_percent is null', async () => {
    stubApi({ 'GET /trends': () => jsonResponse(200, EMPTY_REPORT) })

    const { container } = render(<TrendsPage />)

    const summary = await screen.findByRole('region', { name: 'Time in range' })
    expect(await within(summary).findByText('No data')).toBeInTheDocument()
    expect(screen.getByText('No readings in the last 7 days.')).toBeInTheDocument()
    expect(container.querySelector('svg.recharts-surface')).toBeNull()
    expect(screen.getByText('No patterns found.')).toBeInTheDocument()
  })

  it('shows the API error when trends cannot be loaded', async () => {
    stubApi({
      'GET /trends': () =>
        jsonResponse(422, { error: { code: 'invalid_period', message: 'days must be 7, 14 or 30.' } }),
    })

    render(<TrendsPage />)

    expect(await screen.findByRole('alert')).toHaveTextContent('days must be 7, 14 or 30.')
  })
})
