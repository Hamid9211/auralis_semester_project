// Health trends (M2) endpoints (owner: Muhammad Abubakar).
// Add typed functions here that call apiClient from ./client; do not edit client.ts.
import type { TrendPeriod, TrendReport } from '../lib/trends'
import { apiClient } from './client'

/** GET /api/trends?days=7|14|30 -> TrendReport (points oldest first) */
export function getTrends(days: TrendPeriod): Promise<TrendReport> {
  return apiClient.get<TrendReport>('/trends', { days })
}
