/**
 * Pure logic of the Trends page (M2, FR-TA): level colours, the time-in-range
 * summary and chart data. Thresholds mirror backend/app/domain/trends.py.
 */

import type { ReadingContext } from './glucose'

export const LOW_BELOW_MG_DL = 70 // low: value < 70
export const HIGH_ABOVE_MG_DL = 180 // high: value > 180; in range: 70 to 180 inclusive
export const TREND_PERIODS = [7, 14, 30] as const

export type TrendPeriod = (typeof TREND_PERIODS)[number]
export type GlucoseLevel = 'low' | 'in_range' | 'high'

export interface TrendPoint {
  id: number
  value_mg_dl: number
  measured_at: string
  context: ReadingContext
  level: GlucoseLevel
}

export interface Finding {
  code: string
  message: string
  reading_ids: number[]
}

/** Response of GET /api/trends. */
export interface TrendReport {
  days: number
  total: number
  low: number
  in_range: number
  high: number
  time_in_range_percent: number | null
  findings: Finding[]
  /** Oldest first. */
  points: TrendPoint[]
}

const LEVELS: ReadonlyArray<{ level: GlucoseLevel; label: string; color: string }> = [
  { level: 'low', label: 'Low', color: '#dc2626' }, // red-600
  { level: 'in_range', label: 'In range', color: '#059669' }, // emerald-600
  { level: 'high', label: 'High', color: '#d97706' }, // amber-600
]
const UNKNOWN_COLOR = '#64748b' // slate-500

export function levelColor(level: GlucoseLevel): string {
  return LEVELS.find((l) => l.level === level)?.color ?? UNKNOWN_COLOR
}

export function levelLabel(level: GlucoseLevel): string {
  return LEVELS.find((l) => l.level === level)?.label ?? level
}

/** "66.7%" (one decimal, trailing .0 dropped), or "No data" when there are no readings. */
export function formatTimeInRange(percent: number | null): string {
  if (percent === null) {
    return 'No data'
  }
  return `${Number(percent.toFixed(1))}%`
}

export interface LevelCount {
  level: GlucoseLevel
  label: string
  count: number
  color: string
}

export interface TrendSummary {
  hasData: boolean
  timeInRange: string
  counts: LevelCount[]
}

export function summarizeTrends(report: TrendReport): TrendSummary {
  return {
    hasData: report.time_in_range_percent !== null,
    timeInRange: formatTimeInRange(report.time_in_range_percent),
    counts: LEVELS.map(({ level, label, color }) => ({ level, label, count: report[level], color })),
  }
}

export interface ChartPoint {
  id: number
  /** Epoch milliseconds, for a numeric time axis. */
  time: number
  value: number
  level: GlucoseLevel
  color: string
}

export function toChartPoints(points: TrendPoint[]): ChartPoint[] {
  return points.map((p) => ({
    id: p.id,
    time: Date.parse(p.measured_at),
    value: p.value_mg_dl,
    level: p.level,
    color: levelColor(p.level),
  }))
}
