import { describe, expect, it } from 'vitest'
import {
  HIGH_ABOVE_MG_DL,
  LOW_BELOW_MG_DL,
  TREND_PERIODS,
  formatTimeInRange,
  levelColor,
  levelLabel,
  summarizeTrends,
  toChartPoints,
  type GlucoseLevel,
  type TrendReport,
} from './trends'

function report(overrides: Partial<TrendReport> = {}): TrendReport {
  return {
    days: 7,
    total: 6,
    low: 1,
    in_range: 4,
    high: 1,
    time_in_range_percent: 66.66666666666667,
    findings: [],
    points: [],
    ...overrides,
  }
}

describe('trend constants', () => {
  it('uses the backend thresholds and periods', () => {
    expect(LOW_BELOW_MG_DL).toBe(70)
    expect(HIGH_ABOVE_MG_DL).toBe(180)
    expect(TREND_PERIODS).toEqual([7, 14, 30])
  })
})

describe('levelColor', () => {
  it('gives each level its own colour: low red, in range green, high amber', () => {
    expect(levelColor('low')).toBe('#dc2626')
    expect(levelColor('in_range')).toBe('#059669')
    expect(levelColor('high')).toBe('#d97706')
  })

  it('falls back to grey for an unknown level', () => {
    expect(levelColor('unknown' as GlucoseLevel)).toBe('#64748b')
  })
})

describe('levelLabel', () => {
  it('names each level', () => {
    expect(levelLabel('low')).toBe('Low')
    expect(levelLabel('in_range')).toBe('In range')
    expect(levelLabel('high')).toBe('High')
  })
})

describe('formatTimeInRange', () => {
  it('shows "No data" when the percentage is null', () => {
    expect(formatTimeInRange(null)).toBe('No data')
  })

  it.each([
    [66.66666666666667, '66.7%'],
    [100, '100%'],
    [0, '0%'],
    [50.04, '50%'],
  ])('formats %s as %s', (value, text) => {
    expect(formatTimeInRange(value)).toBe(text)
  })
})

describe('summarizeTrends', () => {
  it('returns the time in range and the Low / In range / High counts with colours', () => {
    const summary = summarizeTrends(report())

    expect(summary.hasData).toBe(true)
    expect(summary.timeInRange).toBe('66.7%')
    expect(summary.counts).toEqual([
      { level: 'low', label: 'Low', count: 1, color: '#dc2626' },
      { level: 'in_range', label: 'In range', count: 4, color: '#059669' },
      { level: 'high', label: 'High', count: 1, color: '#d97706' },
    ])
  })

  it('shows "No data" when time_in_range_percent is null', () => {
    const summary = summarizeTrends(
      report({ total: 0, low: 0, in_range: 0, high: 0, time_in_range_percent: null }),
    )

    expect(summary.hasData).toBe(false)
    expect(summary.timeInRange).toBe('No data')
    expect(summary.counts.map((c) => c.count)).toEqual([0, 0, 0])
  })
})

describe('toChartPoints', () => {
  it('maps API points (oldest first) to chart data with time, value and colour', () => {
    const points = toChartPoints([
      { id: 1, value_mg_dl: 65, measured_at: '2026-12-01T02:00:00Z', context: 'fasting', level: 'low' },
      { id: 2, value_mg_dl: 210, measured_at: '2026-12-01T09:00:00+05:00', context: 'after_meal', level: 'high' },
    ])

    expect(points).toEqual([
      { id: 1, time: Date.parse('2026-12-01T02:00:00Z'), value: 65, level: 'low', color: '#dc2626' },
      { id: 2, time: Date.parse('2026-12-01T04:00:00Z'), value: 210, level: 'high', color: '#d97706' },
    ])
  })
})
