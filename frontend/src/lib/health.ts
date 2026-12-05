/**
 * State of the API health indicator in the top bar, from GET /api/health.
 *   online   - API and database answer ok
 *   degraded - the server answered, but not with {status: ok, database: ok}
 *   offline  - the server could not be reached
 */

import { ApiError } from './apiError'

export type HealthState = 'checking' | 'online' | 'degraded' | 'offline'

export const HEALTH_POLL_MS = 30_000

export function classifyHealth(body: unknown): HealthState {
  if (typeof body !== 'object' || body === null) {
    return 'degraded'
  }
  const { status, database } = body as Record<string, unknown>
  return status === 'ok' && database === 'ok' ? 'online' : 'degraded'
}

export function healthStateFromError(error: unknown): HealthState {
  if (error instanceof ApiError && error.status > 0) {
    return 'degraded'
  }
  return 'offline'
}

interface HealthPresentation {
  label: string
  dotClass: string
}

const PRESENTATION: Record<HealthState, HealthPresentation> = {
  checking: { label: 'Checking API…', dotClass: 'bg-slate-400 animate-pulse' },
  online: { label: 'API online', dotClass: 'bg-emerald-500' },
  degraded: { label: 'API problem', dotClass: 'bg-amber-500' },
  offline: { label: 'API offline', dotClass: 'bg-red-500' },
}

export function describeHealth(state: HealthState): HealthPresentation {
  return PRESENTATION[state]
}
