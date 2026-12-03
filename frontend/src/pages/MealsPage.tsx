import { useEffect, useRef, useState, type SubmitEvent } from 'react'
import { createMeal, searchFoods, type Food, type Meal } from '../api/meals'
import { Button } from '../components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { Select } from '../components/ui/Select'
import { useFieldErrors } from '../hooks/useFieldErrors'
import { ApiError } from '../lib/apiError'
import type { FieldErrorMap } from '../lib/fieldErrors'
import { toLocalInputValue } from '../lib/glucose'
import {
  DEFAULT_PORTION,
  MAX_ITEMS_PER_MEAL,
  MAX_PORTION,
  MAX_SEARCH_LENGTH,
  MAX_SUGGESTIONS,
  MEAL_TYPES,
  MIN_PORTION,
  SEARCH_DELAY_MS,
  itemTotals,
  mealTotals,
  stepPortion,
  toMealPayload,
  toSearchQuery,
  validateMealForm,
  type MealType,
} from '../lib/meals'

function messageOf(error: unknown): string {
  return error instanceof ApiError ? error.message : 'Something went wrong. Please try again.'
}

interface SearchResult {
  query: string
  foods: Food[]
  error?: string
}

interface FoodSearchProps {
  onSelect: (food: Food) => void
  disabled?: boolean
}

/** Food autocomplete: searches 200 ms after the last key press (FR-ML-01). */
export function FoodSearch({ onSelect, disabled }: FoodSearchProps) {
  const [text, setText] = useState('')
  const [result, setResult] = useState<SearchResult | null>(null)
  const query = toSearchQuery(text)

  useEffect(() => {
    if (!query) {
      return undefined
    }
    let active = true
    const timer = setTimeout(() => {
      searchFoods(query)
        .then((foods) => {
          if (active) setResult({ query, foods: foods.slice(0, MAX_SUGGESTIONS) })
        })
        .catch((error: unknown) => {
          if (active) setResult({ query, foods: [], error: messageOf(error) })
        })
    }, SEARCH_DELAY_MS)
    return () => {
      active = false
      clearTimeout(timer)
    }
  }, [query])

  // Only show results for the text that is in the box now.
  const current = query && result?.query === query ? result : null
  const tooLong = text.trim().length > MAX_SEARCH_LENGTH

  function choose(food: Food) {
    onSelect(food)
    setText('')
  }

  return (
    <div className="relative">
      <Input
        label="Search food"
        type="search"
        autoComplete="off"
        placeholder="e.g. rice, apple, chapati"
        value={text}
        disabled={disabled}
        onChange={(e) => setText(e.target.value)}
        // Enter picks a food with the mouse or Tab, so it must not submit the meal form.
        onKeyDown={(e) => e.key === 'Enter' && e.preventDefault()}
        error={tooLong ? `Use at most ${MAX_SEARCH_LENGTH} characters.` : undefined}
      />
      {current?.error && (
        <p role="alert" className="mt-2 text-sm text-red-600">
          {current.error}
        </p>
      )}
      {current && !current.error && current.foods.length === 0 && (
        <p className="mt-2 text-sm text-slate-500">No foods found.</p>
      )}
      {current && current.foods.length > 0 && (
        <ul
          aria-label="Food suggestions"
          className="absolute z-10 mt-1 max-h-72 w-full overflow-auto rounded-md border border-slate-200 bg-white py-1 shadow-lg"
        >
          {current.foods.map((food) => (
            <li key={food.id}>
              <button
                type="button"
                className="flex w-full items-baseline justify-between gap-3 px-3 py-2 text-left text-sm hover:bg-teal-50 focus:bg-teal-50 focus:outline-none"
                onClick={() => choose(food)}
              >
                <span>
                  <span className="font-medium text-slate-900">{food.name}</span>{' '}
                  <span className="text-slate-500">{food.serving_description}</span>
                </span>{' '}
                <span className="shrink-0 text-xs text-slate-500 tabular-nums">
                  {food.carbs_g} g carbs · {food.calories_kcal} kcal
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

interface PortionStepperProps {
  /** Food name, used in the accessible names of the buttons. */
  label: string
  value: number
  onChange: (portion: number) => void
}

/** Portion in servings, 0.5 to 3 in steps of 0.5 (FR-ML-02, NFR-06). */
export function PortionStepper({ label, value, onChange }: PortionStepperProps) {
  return (
    <div className="inline-flex items-center gap-1">
      <Button
        variant="secondary"
        size="sm"
        aria-label={`Less ${label}`}
        disabled={value <= MIN_PORTION}
        onClick={() => onChange(stepPortion(value, -1))}
      >
        −
      </Button>
      <output aria-label={`Portion of ${label}`} className="w-14 text-center text-sm font-medium tabular-nums">
        {value} ×
      </output>
      <Button
        variant="secondary"
        size="sm"
        aria-label={`More ${label}`}
        disabled={value >= MAX_PORTION}
        onClick={() => onChange(stepPortion(value, 1))}
      >
        +
      </Button>
    </div>
  )
}

function withoutKey(map: FieldErrorMap, key: string): FieldErrorMap {
  if (!(key in map)) return map
  const next = { ...map }
  delete next[key]
  return next
}

interface DraftItem {
  key: number
  food: Food
  portion: number
}

/** Paths the backend may name in 422 fields, e.g. "items.0.portion". */
function fieldInputs(itemCount: number): string[] {
  const inputs = ['meal_type', 'eaten_at', 'items']
  for (let i = 0; i < itemCount; i += 1) {
    inputs.push(`items.${i}`, `items.${i}.food_id`, `items.${i}.portion`)
  }
  return inputs
}

/** Build a meal from foods and portions, with a live total, and save it (FR-ML-02, FR-ML-03). */
function MealBuilder({ onSaved }: { onSaved?: (meal: Meal) => void }) {
  const [mealType, setMealType] = useState<MealType>('breakfast')
  const [eatenAt, setEatenAt] = useState(() => toLocalInputValue(new Date()))
  const [items, setItems] = useState<DraftItem[]>([])
  const [clientErrors, setClientErrors] = useState<FieldErrorMap>({})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const nextKey = useRef(1)
  const server = useFieldErrors({ inputs: fieldInputs(items.length) })
  const totals = mealTotals(items)

  const errorFor = (name: string) => clientErrors[name] ?? server.errorFor(name)
  const itemError = (index: number) =>
    errorFor(`items.${index}.portion`) ?? errorFor(`items.${index}.food_id`) ?? errorFor(`items.${index}`)

  /** Item positions shift on add and remove, so old item errors no longer apply. */
  function changeItems(update: (current: DraftItem[]) => DraftItem[]) {
    setItems(update)
    setSaved(false)
    server.clear()
    setClientErrors((current) => withoutKey(current, 'items'))
  }

  function addItem(food: Food) {
    const key = nextKey.current
    nextKey.current += 1
    changeItems((current) => [...current, { key, food, portion: DEFAULT_PORTION }])
  }

  function setPortion(key: number, portion: number) {
    changeItems((current) => current.map((item) => (item.key === key ? { ...item, portion } : item)))
  }

  function removeItem(key: number) {
    changeItems((current) => current.filter((item) => item.key !== key))
  }

  function changeEatenAt(value: string) {
    setEatenAt(value)
    setSaved(false)
    server.clear('eaten_at')
    setClientErrors((current) => withoutKey(current, 'eaten_at'))
  }

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    server.clear()
    setSaved(false)
    const errors = validateMealForm({ eaten_at: eatenAt, itemCount: items.length })
    setClientErrors(errors)
    if (Object.keys(errors).length > 0) {
      return
    }
    setSaving(true)
    try {
      const meal = await createMeal(toMealPayload(mealType, eatenAt, items))
      setItems([])
      setEatenAt(toLocalInputValue(new Date()))
      setSaved(true)
      onSaved?.(meal)
    } catch (error) {
      server.setFromError(error)
    } finally {
      setSaving(false)
    }
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="space-y-4">
      {server.formError && (
        <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
          {server.formError}
        </p>
      )}
      <div className="grid gap-4 sm:grid-cols-2">
        <Select
          label="Meal type"
          name="meal_type"
          value={mealType}
          onChange={(e) => {
            setMealType(e.target.value as MealType)
            setSaved(false)
          }}
          error={errorFor('meal_type')}
        >
          {MEAL_TYPES.map((t) => (
            <option key={t.value} value={t.value}>
              {t.label}
            </option>
          ))}
        </Select>
        <Input
          label="Time"
          name="eaten_at"
          type="datetime-local"
          max={toLocalInputValue(new Date())}
          value={eatenAt}
          onChange={(e) => changeEatenAt(e.target.value)}
          error={errorFor('eaten_at')}
        />
      </div>

      <FoodSearch onSelect={addItem} disabled={items.length >= MAX_ITEMS_PER_MEAL} />

      {items.length === 0 ? (
        <p className="rounded-md border border-dashed border-slate-300 px-3 py-6 text-center text-sm text-slate-500">
          No foods yet. Search above to add one.
        </p>
      ) : (
        <ul aria-label="Meal items" className="divide-y divide-slate-100 rounded-md border border-slate-200">
          {items.map((item, index) => {
            const values = itemTotals(item)
            const error = itemError(index)
            return (
              <li key={item.key} aria-label={item.food.name} className="px-3 py-2.5">
                <div className="flex flex-wrap items-center gap-3">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-slate-900">{item.food.name}</p>
                    <p className="text-xs text-slate-500 tabular-nums">
                      {item.food.serving_description} · {values.carbs_g} g carbs · {values.calories_kcal} kcal
                    </p>
                  </div>
                  <PortionStepper
                    label={item.food.name}
                    value={item.portion}
                    onChange={(portion) => setPortion(item.key, portion)}
                  />
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Remove ${item.food.name}`}
                    onClick={() => removeItem(item.key)}
                  >
                    Remove
                  </Button>
                </div>
                {error && (
                  <p role="alert" className="mt-1 text-xs text-red-600">
                    {error}
                  </p>
                )}
              </li>
            )
          })}
        </ul>
      )}
      {errorFor('items') && (
        <p role="alert" className="text-sm text-red-600">
          {errorFor('items')}
        </p>
      )}

      <section
        aria-label="Meal total"
        className="flex flex-wrap items-baseline justify-between gap-2 rounded-lg bg-teal-50 px-4 py-3 text-teal-900"
      >
        <span className="text-sm font-medium">Meal total</span>
        <span className="tabular-nums">
          <span className="text-lg font-semibold">{totals.carbs_g} g carbs</span>
          <span className="text-sm text-teal-800"> · {totals.calories_kcal} kcal</span>
        </span>
      </section>

      <div className="flex items-center gap-3">
        <Button type="submit" disabled={saving}>
          {saving ? 'Saving…' : 'Save meal'}
        </Button>
        {saved && (
          <p role="status" className="text-sm text-emerald-700">
            Meal saved.
          </p>
        )}
      </div>
    </form>
  )
}

// M3 Meal and Nutrition Logging page (owner: Ahmad Uzair Shah). Only the owner edits this file.
export function MealsPage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Log a meal</CardTitle>
          <CardDescription>Search foods, set portions, and see the total before you save. Time defaults to now.</CardDescription>
        </CardHeader>
        <CardContent>
          <MealBuilder />
        </CardContent>
      </Card>
    </div>
  )
}
