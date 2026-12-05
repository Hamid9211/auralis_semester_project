import { useEffect, useState } from 'react'
import { getTrends } from '../api/trends'
import { TrendChart } from '../components/trends/TrendChart'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { ApiError } from '../lib/apiError'
import { cn } from '../lib/cn'
import { TREND_PERIODS, summarizeTrends, toChartPoints, type TrendPeriod, type TrendReport } from '../lib/trends'

// M2 Health Trend Analysis page (owner: Muhammad Abubakar). Only the owner edits this file.
export function TrendsPage() {
  const [days, setDays] = useState<TrendPeriod>(7)
  const [report, setReport] = useState<TrendReport | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    getTrends(days)
      .then((result) => {
        if (!active) return
        setReport(result)
        setError(null)
      })
      .catch((err: unknown) => {
        if (active) setError(err instanceof ApiError ? err.message : 'Could not load trends.')
      })
    return () => {
      active = false
    }
  }, [days])

  const summary = report ? summarizeTrends(report) : null

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-xl font-semibold text-slate-900">Trends</h1>
        <div role="group" aria-label="Period" className="inline-flex rounded-lg border border-slate-200 bg-white p-1">
          {TREND_PERIODS.map((period) => (
            <button
              key={period}
              type="button"
              aria-pressed={period === days}
              onClick={() => setDays(period)}
              className={cn(
                'rounded-md px-3 py-1.5 text-sm font-medium transition-colors',
                period === days ? 'bg-teal-600 text-white' : 'text-slate-600 hover:bg-slate-100',
              )}
            >
              {period} days
            </button>
          ))}
        </div>
      </div>

      {error && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {error}
        </p>
      )}
      {!report && !error && <p className="text-sm text-slate-500">Loading trends…</p>}

      {report && summary && (
        <>
          <section aria-label="Time in range" className="grid gap-4 sm:grid-cols-4">
            <Card className="sm:col-span-1">
              <CardContent className="pt-5">
                <p className="text-sm text-slate-500">Time in range (70–180)</p>
                <p className="mt-1 text-3xl font-semibold tabular-nums text-slate-900">{summary.timeInRange}</p>
                <p className="text-xs text-slate-500">
                  {report.total} readings in {report.days} days
                </p>
              </CardContent>
            </Card>
            {summary.counts.map((c) => (
              <Card key={c.level}>
                <CardContent className="pt-5">
                  <div data-testid={`count-${c.level}`}>
                    <p className="flex items-center gap-2 text-sm text-slate-500">
                      <span aria-hidden="true" className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.color }} />
                      {c.label}
                    </p>
                    <p className="mt-1 text-3xl font-semibold tabular-nums text-slate-900">{c.count}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </section>

          <Card>
            <CardHeader>
              <CardTitle>Glucose over time</CardTitle>
              <CardDescription>Points are coloured by level. Dashed lines mark 70 and 180 mg/dL.</CardDescription>
            </CardHeader>
            <CardContent>
              {summary.hasData ? (
                <TrendChart points={toChartPoints(report.points)} />
              ) : (
                <p className="py-10 text-center text-sm text-slate-500">No readings in the last {report.days} days.</p>
              )}
            </CardContent>
          </Card>

          <section aria-label="Findings" className="space-y-3">
            <h2 className="text-lg font-semibold text-slate-900">Findings</h2>
            {report.findings.length === 0 ? (
              <p className="text-sm text-slate-500">No patterns found.</p>
            ) : (
              report.findings.map((finding) => (
                <article
                  key={finding.code}
                  className="rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm text-amber-900"
                >
                  {finding.message}
                </article>
              ))
            )}
          </section>
        </>
      )}
    </div>
  )
}
