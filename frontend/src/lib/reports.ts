/**
 * Pure logic of the Lab reports page (M4, FR-RA-01 to FR-RA-05, NFR-06).
 * Limits mirror backend/app/services; the backend checks them again.
 */

/** 5 MiB, the backend's MAX_UPLOAD_MB default (binary megabytes). */
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024

const PDF_EXTENSION = '.pdf'

/** The parts of a File the checks need, so tests can pass plain objects. */
export interface UploadCandidate {
  name: string
  size: number
}

/** A message for the first failed check, or null when the file may be sent. */
export function validateUploadFile({ name, size }: UploadCandidate): string | null {
  if (!name.toLowerCase().endsWith(PDF_EXTENSION)) {
    return 'Only PDF files can be uploaded.'
  }
  if (size === 0) {
    return 'The file is empty.'
  }
  if (size > MAX_UPLOAD_BYTES) {
    return `The file is larger than ${MAX_UPLOAD_BYTES / (1024 * 1024)} MiB.`
  }
  return null
}

export type ReportStatus = 'pending' | 'processing' | 'done' | 'failed'

/** GET /api/reports/{id} is repeated this often while a report is unfinished (FR-RA-02). */
export const POLL_INTERVAL_MS = 2000

/** Only unfinished reports are polled; done and failed are final. */
export function shouldPoll(status: ReportStatus): boolean {
  return status === 'pending' || status === 'processing'
}

/** Badge tones used on this page (a subset of the shared Badge tones). */
export type ReportBadgeTone = 'neutral' | 'info' | 'success' | 'danger'

const STATUS_BADGES: Record<ReportStatus, { label: string; tone: ReportBadgeTone }> = {
  pending: { label: 'Pending', tone: 'neutral' },
  processing: { label: 'Processing', tone: 'info' },
  done: { label: 'Done', tone: 'success' },
  failed: { label: 'Failed', tone: 'danger' },
}

export function statusBadge(status: ReportStatus): { label: string; tone: ReportBadgeTone } {
  return STATUS_BADGES[status]
}

/** Replace the report with the same id, or put a new one first (the list is newest first). */
export function upsertReport<T extends { id: number }>(reports: T[], report: T): T[] {
  return reports.some((r) => r.id === report.id)
    ? reports.map((r) => (r.id === report.id ? report : r))
    : [report, ...reports]
}
