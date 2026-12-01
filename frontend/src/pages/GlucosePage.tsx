import { useEffect, useState, type SubmitEvent } from 'react'
import { deleteReading, listReadings, type Reading } from '../api/glucose'
import { ReadingForm } from '../components/glucose/ReadingForm'
import { ReadingsList } from '../components/glucose/ReadingsList'
import { Button } from '../components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { ApiError } from '../lib/apiError'
import { toDateRange, type DateRange } from '../lib/glucose'

function messageOf(error: unknown): string {
  return error instanceof ApiError ? error.message : 'Something went wrong. Please try again.'
}

// M1 Glucose Logging page (owner: Muhammad Abubakar). Only the owner edits this file.
export function GlucosePage() {
  const [readings, setReadings] = useState<Reading[] | null>(null)
  const [range, setRange] = useState<DateRange>({})
  const [reloadKey, setReloadKey] = useState(0)
  const [listError, setListError] = useState<string | null>(null)
  const [deletingId, setDeletingId] = useState<number | null>(null)
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [filterError, setFilterError] = useState<string | null>(null)

  useEffect(() => {
    let active = true
    listReadings(range)
      .then((result) => {
        if (!active) return
        setReadings(result)
        setListError(null)
      })
      .catch((error: unknown) => {
        if (active) setListError(messageOf(error))
      })
    return () => {
      active = false
    }
  }, [range, reloadKey])

  const reload = () => setReloadKey((key) => key + 1)

  function applyFilter(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    const { range: next, error } = toDateRange(from, to)
    setFilterError(error ?? null)
    if (next) setRange(next)
  }

  function clearFilter() {
    setFrom('')
    setTo('')
    setFilterError(null)
    setRange({})
  }

  async function handleDelete(reading: Reading) {
    setDeletingId(reading.id)
    try {
      await deleteReading(reading.id)
      reload()
    } catch (error) {
      setListError(messageOf(error))
    } finally {
      setDeletingId(null)
    }
  }

  const filtered = Boolean(range.start || range.end)

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Log a glucose reading</CardTitle>
          <CardDescription>Type the value and press Enter. Time defaults to now.</CardDescription>
        </CardHeader>
        <CardContent>
          <ReadingForm onSaved={reload} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Readings</CardTitle>
          <CardDescription>Newest first.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form noValidate onSubmit={applyFilter} className="flex flex-wrap items-end gap-3">
            <Input label="From" type="date" value={from} onChange={(e) => setFrom(e.target.value)} wrapperClassName="w-44" />
            <Input label="To" type="date" value={to} onChange={(e) => setTo(e.target.value)} wrapperClassName="w-44" />
            <Button type="submit" variant="secondary">
              Apply filter
            </Button>
            <Button variant="ghost" onClick={clearFilter} disabled={!filtered && !from && !to}>
              Clear filter
            </Button>
          </form>
          {filterError && (
            <p role="alert" className="text-sm text-red-600">
              {filterError}
            </p>
          )}
          {listError && (
            <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
              {listError}
            </p>
          )}
          {readings === null ? (
            !listError && <p className="py-6 text-center text-sm text-slate-500">Loading readings…</p>
          ) : (
            <ReadingsList
              readings={readings}
              deletingId={deletingId}
              emptyText={filtered ? 'No readings in this period.' : 'No readings yet.'}
              onDelete={handleDelete}
            />
          )}
        </CardContent>
      </Card>
    </div>
  )
}
