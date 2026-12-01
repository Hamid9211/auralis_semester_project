// Glucose (M1) endpoints (owner: Muhammad Abubakar).
// Add typed functions here that call apiClient from ./client; do not edit client.ts.
import type { ReadingContext, ReadingPayload } from '../lib/glucose'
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
