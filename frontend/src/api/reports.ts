// Lab reports (M4) endpoints (owner: Muhammad Hamid Quyyum).
// Typed functions that call apiClient from ./client; client.ts is not edited.
import type { ReportStatus } from '../lib/reports'
import { apiClient } from './client'

export type { ReportStatus } from '../lib/reports'
export type ExplanationSource = 'llm' | 'template'

/** One lab value found in a report, with its normal/out-of-range flag. */
export interface LabValue {
  test_name: string
  display_name: string
  value: number
  unit: string
  is_normal: boolean
  normal_range: string
}

export interface Report {
  id: number
  filename: string
  status: ReportStatus
  uploaded_at: string
  explanation: string | null
  explanation_source: ExplanationSource | null
  error_message: string | null
  values: LabValue[]
}

/** POST /api/reports (multipart field "file") -> 202 Report; 409 duplicate, 503 queue full. */
export function uploadReport(file: File): Promise<Report> {
  const form = new FormData()
  form.append('file', file)
  return apiClient.postForm<Report>('/reports', form)
}

/** GET /api/reports -> Report[], newest first */
export function listReports(): Promise<Report[]> {
  return apiClient.get<Report[]>('/reports')
}

/** GET /api/reports/{id} -> Report; poll until status is done or failed. */
export function getReport(id: number): Promise<Report> {
  return apiClient.get<Report>(`/reports/${id}`)
}
