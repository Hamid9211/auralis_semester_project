import type { Reading } from '../../api/glucose'
import { contextLabel } from '../../lib/glucose'
import { Badge } from '../ui/Badge'
import { Button } from '../ui/Button'

interface ReadingsListProps {
  readings: Reading[]
  deletingId: number | null
  emptyText: string
  onDelete: (reading: Reading) => void
}

const TIME_FORMAT = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

export function ReadingsList({ readings, deletingId, emptyText, onDelete }: ReadingsListProps) {
  if (readings.length === 0) {
    return <p className="py-6 text-center text-sm text-slate-500">{emptyText}</p>
  }
  return (
    <ul aria-label="Readings" className="divide-y divide-slate-100">
      {readings.map((reading) => (
        <li key={reading.id} className="flex items-center justify-between gap-3 py-3">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <span className="text-base font-semibold tabular-nums text-slate-900">{reading.value_mg_dl} mg/dL</span>
            <Badge>{contextLabel(reading.context)}</Badge>
            <time dateTime={reading.measured_at} className="text-sm text-slate-500">
              {TIME_FORMAT.format(new Date(reading.measured_at))}
            </time>
          </div>
          <Button
            variant="ghost"
            size="sm"
            aria-label={`Delete ${reading.value_mg_dl} mg/dL reading`}
            disabled={deletingId === reading.id}
            onClick={() => onDelete(reading)}
            className="text-red-600 hover:bg-red-50"
          >
            Delete
          </Button>
        </li>
      ))}
    </ul>
  )
}
