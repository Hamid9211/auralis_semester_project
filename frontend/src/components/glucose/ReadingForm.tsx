import { useRef, useState, type SubmitEvent } from 'react'
import { createReading, type Reading } from '../../api/glucose'
import { useFieldErrors } from '../../hooks/useFieldErrors'
import type { FieldErrorMap } from '../../lib/fieldErrors'
import {
  MAX_GLUCOSE_MG_DL,
  MIN_GLUCOSE_MG_DL,
  READING_CONTEXTS,
  defaultReadingForm,
  toLocalInputValue,
  toReadingPayload,
  validateReadingForm,
  type ReadingContext,
  type ReadingFormValues,
} from '../../lib/glucose'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Select } from '../ui/Select'

interface ReadingFormProps {
  onSaved?: (reading: Reading) => void
}

type FieldName = keyof ReadingFormValues

/**
 * Log a reading in at most 4 interactions (NFR-05): the value input has focus,
 * context defaults to fasting and time to now, and Enter or Save submits.
 */
export function ReadingForm({ onSaved }: ReadingFormProps) {
  const [values, setValues] = useState<ReadingFormValues>(() => defaultReadingForm())
  const [clientErrors, setClientErrors] = useState<FieldErrorMap>({})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const server = useFieldErrors({ inputs: ['value_mg_dl', 'context', 'measured_at'] })
  const valueInput = useRef<HTMLInputElement>(null)

  const errorFor = (name: FieldName) => clientErrors[name] ?? server.errorFor(name)

  function update(name: FieldName, value: string) {
    setValues((current) => ({ ...current, [name]: value }))
    setSaved(false)
    setClientErrors((current) => {
      const next = { ...current }
      delete next[name]
      return next
    })
    server.clear(name)
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    server.clear()
    setSaved(false)
    const errors = validateReadingForm(values)
    setClientErrors(errors)
    if (Object.keys(errors).length > 0) {
      return
    }
    setSaving(true)
    try {
      const reading = await createReading(toReadingPayload(values))
      setValues((current) => ({ ...defaultReadingForm(), context: current.context }))
      setSaved(true)
      valueInput.current?.focus()
      onSaved?.(reading)
    } catch (error) {
      server.setFromError(error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-4 sm:grid-cols-[1fr_1fr_1.3fr_auto] sm:items-start">
      {server.formError && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700 sm:col-span-4">
          {server.formError}
        </p>
      )}
      <Input
        ref={valueInput}
        label="Glucose (mg/dL)"
        name="value_mg_dl"
        type="number"
        inputMode="decimal"
        step="any"
        min={MIN_GLUCOSE_MG_DL}
        max={MAX_GLUCOSE_MG_DL}
        placeholder="e.g. 110"
        autoFocus
        value={values.value_mg_dl}
        onChange={(e) => update('value_mg_dl', e.target.value)}
        error={errorFor('value_mg_dl')}
      />
      <Select
        label="Context"
        name="context"
        value={values.context}
        onChange={(e) => update('context', e.target.value as ReadingContext)}
        error={errorFor('context')}
      >
        {READING_CONTEXTS.map((c) => (
          <option key={c.value} value={c.value}>
            {c.label}
          </option>
        ))}
      </Select>
      <Input
        label="Time"
        name="measured_at"
        type="datetime-local"
        max={toLocalInputValue(new Date())}
        value={values.measured_at}
        onChange={(e) => update('measured_at', e.target.value)}
        error={errorFor('measured_at')}
      />
      <div className="flex flex-col sm:pt-6">
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Save reading'}
        </Button>
      </div>
      {saved && (
        <p role="status" className="text-sm text-emerald-700 sm:col-span-4">
          Reading saved.
        </p>
      )}
    </form>
  )
}
