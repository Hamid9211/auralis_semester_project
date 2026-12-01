import { useEffect, useState } from 'react'
import { getHealth } from '../api/health'
import { cn } from '../lib/cn'
import { HEALTH_POLL_MS, classifyHealth, describeHealth, healthStateFromError, type HealthState } from '../lib/health'

interface HealthDotProps {
  intervalMs?: number
}

/** Coloured dot that polls GET /api/health and shows whether the backend is up. */
export function HealthDot({ intervalMs = HEALTH_POLL_MS }: HealthDotProps) {
  const [state, setState] = useState<HealthState>('checking')

  useEffect(() => {
    let active = true
    const check = () => {
      getHealth()
        .then((body) => {
          if (active) setState(classifyHealth(body))
        })
        .catch((error: unknown) => {
          if (active) setState(healthStateFromError(error))
        })
    }
    check()
    const timer = setInterval(check, intervalMs)
    return () => {
      active = false
      clearInterval(timer)
    }
  }, [intervalMs])

  const { label, dotClass } = describeHealth(state)
  return (
    <span role="status" aria-label={label} title={label} className="flex items-center gap-2 text-xs text-slate-500">
      <span aria-hidden="true" className={cn('h-2.5 w-2.5 rounded-full', dotClass)} />
      <span aria-hidden="true" className="hidden sm:inline">
        {label}
      </span>
    </span>
  )
}
