// Glucose (M1) endpoints (owner: Muhammad Abubakar).
// Add typed functions here that call apiClient from ./client; do not edit client.ts.
import type { DateRange, ReadingContext, ReadingPayload } from '../lib/glucose'
import { apiClient } from './client'

export interface Reading {
  id: number
  value_mg_dl: number
  measured_at: string
  context: ReadingContext
}

/** POST /api/glucose -> 201 Reading */
export function createReading(payload: ReadingPayload): Promise<Reading> {
  return apiClient.post<Reading>('/glucose', payload)
}

/** GET /api/glucose?start&end -> Reading[], newest first */
export function listReadings(range: DateRange = {}): Promise<Reading[]> {
  return apiClient.get<Reading[]>('/glucose', { start: range.start, end: range.end })
}

/** DELETE /api/glucose/{id} -> 204; 404 if unknown */
export function deleteReading(id: number): Promise<void> {
  return apiClient.delete(`/glucose/${id}`)
}
