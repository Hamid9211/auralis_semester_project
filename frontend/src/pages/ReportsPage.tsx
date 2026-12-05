import { useEffect, useState, type ChangeEvent, type SubmitEvent } from 'react'
import { getReport, listReports, uploadReport, type Report } from '../api/reports'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { ApiError } from '../lib/apiError'
import {
  POLL_INTERVAL_MS,
  explanationTag,
  shouldPoll,
  statusBadge,
  uploadErrorMessage,
  upsertReport,
  validateUploadFile,
  valueBadge,
} from '../lib/reports'

function messageOf(error: unknown): string {
  return error instanceof ApiError ? error.message : 'Something went wrong. Please try again.'
}

interface UploadFormProps {
  onUploaded: (report: Report) => void
}

/** PDF picker with the client-side checks of FR-RA-01 / NFR-06 before anything is sent. */
function UploadForm({ onUploaded }: UploadFormProps) {
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | undefined>()
  const [formError, setFormError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const chosen = event.target.files?.[0] ?? null
    setFile(chosen)
    setFormError(null)
    setFileError(chosen ? (validateUploadFile(chosen) ?? undefined) : undefined)
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!file) {
      setFileError('Choose a PDF file first.')
      return
    }
    const problem = validateUploadFile(file)
    if (problem) {
      setFileError(problem)
      return
    }
    setUploading(true)
    setFormError(null)
    try {
      onUploaded(await uploadReport(file))
    } catch (error: unknown) {
      setFormError(uploadErrorMessage(error))
    } finally {
      setUploading(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4 sm:flex-row sm:items-start">
      <Input
        type="file"
        name="file"
        accept=".pdf,application/pdf"
        label="Lab report (PDF)"
        hint="PDF only, at most 5 MiB."
        error={fileError}
        onChange={chooseFile}
        wrapperClassName="flex-1"
      />
      <Button type="submit" disabled={uploading} className="sm:mt-6">
        {uploading ? 'Uploading…' : 'Upload'}
      </Button>
      {formError && (
        <p role="alert" className="text-sm text-red-600 sm:mt-8">
          {formError}
        </p>
      )}
    </form>
  )
}

function formatUploadedAt(iso: string): string {
  return new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
}

interface ReportListProps {
  reports: Report[] | null
  error: string | null
  selectedId: number | null
  onSelect: (id: number) => void
}

/** All reports, newest first, each with its status badge (FR-RA-05). */
function ReportList({ reports, error, selectedId, onSelect }: ReportListProps) {
  if (error) {
    return (
      <p role="alert" className="text-sm text-red-600">
        {error}
      </p>
    )
  }
  if (reports === null) {
    return <p className="text-sm text-slate-500">Loading reports…</p>
  }
  if (reports.length === 0) {
    return <p className="text-sm text-slate-500">No reports yet. Upload your first lab report above.</p>
  }
  return (
    <ul className="divide-y divide-slate-100">
      {reports.map((report) => {
        const badge = statusBadge(report.status)
        return (
          <li key={report.id} className="flex items-center justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-slate-900">{report.filename}</p>
              <p className="text-xs text-slate-500">Uploaded {formatUploadedAt(report.uploaded_at)}</p>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <Badge tone={badge.tone}>{badge.label}</Badge>
              <Button
                size="sm"
                variant={report.id === selectedId ? 'secondary' : 'ghost'}
                aria-label={`View ${report.filename}`}
                aria-pressed={report.id === selectedId}
                onClick={() => onSelect(report.id)}
              >
                View
              </Button>
            </div>
          </li>
        )
      })}
    </ul>
  )
}

function ValuesTable({ values }: { values: Report['values'] }) {
  if (values.length === 0) {
    return <p className="text-sm text-slate-500">No supported lab values were found in this report.</p>
  }
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-sm">
        <thead className="border-b border-slate-200 text-xs uppercase text-slate-500">
          <tr>
            <th className="py-2 pr-4 font-medium">Test</th>
            <th className="py-2 pr-4 font-medium">Result</th>
            <th className="py-2 pr-4 font-medium">Status</th>
            <th className="py-2 font-medium">Normal range</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {values.map((value) => {
            const badge = valueBadge(value.is_normal)
            return (
              <tr key={value.test_name}>
                <td className="py-2 pr-4 text-slate-900">{value.display_name}</td>
                <td className="py-2 pr-4 tabular-nums text-slate-900">{`${value.value} ${value.unit}`}</td>
                <td className="py-2 pr-4">
                  <Badge tone={badge.tone}>{badge.label}</Badge>
                </td>
                <td className="py-2 text-slate-600">{value.normal_range}</td>
              </tr>
            )
          })}
        </tbody>
      </table>
    </div>
  )
}

/** Values, explanation and error of one report (FR-RA-03, FR-RA-04, NFR-03). */
function ReportDetail({ report }: { report: Report }) {
  const tag = explanationTag(report.explanation_source)
  return (
    <Card>
      <CardHeader>
        <CardTitle>{report.filename}</CardTitle>
        <CardDescription>Uploaded {formatUploadedAt(report.uploaded_at)}</CardDescription>
      </CardHeader>
      <CardContent className="flex flex-col gap-5">
        {shouldPoll(report.status) && (
          <p className="text-sm text-slate-600">This report is still being processed. The results appear here when it is done.</p>
        )}
        {report.status === 'failed' && (
          <p role="alert" className="rounded-md bg-red-50 p-3 text-sm text-red-700">
            {report.error_message ?? 'The report could not be processed. Please upload it again.'}
          </p>
        )}
        {report.status === 'done' && (
          <>
            <ValuesTable values={report.values} />
            {report.explanation && (
              <section className="flex flex-col gap-2">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-semibold text-slate-900">Explanation</h3>
                  {tag && <Badge tone={report.explanation_source === 'llm' ? 'info' : 'neutral'}>{tag}</Badge>}
                </div>
                <p className="whitespace-pre-line text-sm leading-6 text-slate-700">{report.explanation}</p>
              </section>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}

/**
 * Every pollIntervalMs, fetch each pending or processing report again (FR-RA-02).
 * Polling stops by itself when no report is unfinished, and on unmount.
 */
function useReportPolling(reports: Report[] | null, pollIntervalMs: number, onUpdate: (report: Report) => void) {
  const [round, setRound] = useState(0)
  const activeKey = (reports ?? [])
    .filter((r) => shouldPoll(r.status))
    .map((r) => r.id)
    .join(',')

  useEffect(() => {
    if (!activeKey) return
    let cancelled = false
    const ids = activeKey.split(',').map(Number)
    const timer = setTimeout(async () => {
      const results = await Promise.allSettled(ids.map((id) => getReport(id)))
      if (cancelled) return
      for (const result of results) {
        if (result.status === 'fulfilled') onUpdate(result.value)
      }
      // A new round even when no status changed, so unfinished reports keep being polled.
      setRound((r) => r + 1)
    }, pollIntervalMs)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [activeKey, pollIntervalMs, round, onUpdate])
}

export interface ReportsPageProps {
  /** Only tests change this; the page polls every 2 s. */
  pollIntervalMs?: number
}

// M4 Medical Report Analyzer page (owner: Muhammad Hamid Quyyum). Only the owner edits this file.
export function ReportsPage({ pollIntervalMs = POLL_INTERVAL_MS }: ReportsPageProps) {
  const [reports, setReports] = useState<Report[] | null>(null)
  const [listError, setListError] = useState<string | null>(null)
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [onUpdate] = useState(() => (report: Report) => {
    setReports((list) => upsertReport(list ?? [], report))
  })

  useEffect(() => {
    let active = true
    listReports()
      .then((result) => {
        if (!active) return
        // Keep reports uploaded while the list was loading.
        setReports((list) => (list ?? []).reduceRight((merged, r) => upsertReport(merged, r), result))
        setListError(null)
      })
      .catch((error: unknown) => {
        if (active) setListError(messageOf(error))
      })
    return () => {
      active = false
    }
  }, [])

  useReportPolling(reports, pollIntervalMs, onUpdate)

  function handleUploaded(report: Report) {
    onUpdate(report)
    setSelectedId(report.id)
  }

  const selected = reports?.find((r) => r.id === selectedId) ?? null

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Lab reports</CardTitle>
          <CardDescription>Upload a lab report PDF and get a plain-language explanation.</CardDescription>
        </CardHeader>
        <CardContent>
          <UploadForm onUploaded={handleUploaded} />
          <p className="mt-4 rounded-md bg-amber-50 p-3 text-sm text-amber-900">
            This is not medical advice. Discuss your results with your doctor.
          </p>
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <CardTitle>Your reports</CardTitle>
          <CardDescription>Newest first. The status updates by itself while a report is processed.</CardDescription>
        </CardHeader>
        <CardContent>
          <ReportList reports={reports} error={listError} selectedId={selectedId} onSelect={setSelectedId} />
        </CardContent>
      </Card>
      {selected && <ReportDetail report={selected} />}
    </div>
  )
}
