import { useEffect, useId, useRef, useState, type ReactNode, type SubmitEvent } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import {
  createMeal,
  getDailyTotals,
  getMealImpact,
  listMeals,
  searchFoods,
  type DailyTotal,
  type Food,
  type Meal,
  type MealImpact,
} from '../api/meals'
import { Badge } from '../components/ui/Badge'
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
  SUMMARY_DAYS,
  itemTotals,
  mealTotals,
  mealTypeLabel,
  round1,
  startOfDayIso,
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

interface Loaded<T> {
  data: T | null
  error: string | null
}

/** Load data on mount and again whenever reloadKey changes; keeps old data while reloading. */
function useLoad<T>(load: () => Promise<T>, reloadKey: number): Loaded<T> {
  const [state, setState] = useState<Loaded<T>>({ data: null, error: null })
  useEffect(() => {
    let active = true
    load()
      .then((data) => {
        if (active) setState({ data, error: null })
      })
      .catch((error: unknown) => {
        if (active) setState((current) => ({ data: current.data, error: messageOf(error) }))
      })
    return () => {
      active = false
    }
  }, [load, reloadKey])
  return state
}

// Module-level so useLoad sees the same function on every render.
const loadDailyTotals = () => getDailyTotals(SUMMARY_DAYS)
const loadMealImpact = () => getMealImpact(SUMMARY_DAYS)
const loadTodaysMeals = () => listMeals({ start: startOfDayIso() })

const CHART_HEIGHT = 260
// Size used before the container is measured, and in jsdom where nothing is measured.
const INITIAL_SIZE = { width: 640, height: CHART_HEIGHT }
// Daily totals are UTC days ("2026-12-03"), so label them in UTC too.
const DAY_FORMAT = new Intl.DateTimeFormat(undefined, { weekday: 'short', day: 'numeric', timeZone: 'UTC' })
const TIME_FORMAT = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' })
const DATE_TIME_FORMAT = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' })

function formatDay(day: string): string {
  return DAY_FORMAT.format(new Date(`${day}T00:00:00Z`))
}

/** Bar chart of carbs per day (FR-ML-04). */
function DailyCarbsChart({ totals }: { totals: DailyTotal[] }) {
  const data = totals.map((t) => ({ ...t, label: formatDay(t.day) }))
  return (
    <div className="h-[260px] w-full">
      <ResponsiveContainer width="100%" height={CHART_HEIGHT} initialDimension={INITIAL_SIZE}>
        <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke="#e2e8f0" strokeDasharray="3 3" />
          <XAxis dataKey="label" tick={{ fontSize: 12, fill: '#64748b' }} tickLine={false} />
          <YAxis unit=" g" width={56} tick={{ fontSize: 12, fill: '#64748b' }} tickLine={false} axisLine={false} />
          <Tooltip
            cursor={{ fill: '#f1f5f9' }}
            formatter={(value, _name, item) => [
              `${value} g (${(item.payload as DailyTotal).meal_count} meals)`,
              'Carbs',
            ]}
          />
          <Bar dataKey="carbs_g" fill="#0d9488" radius={[4, 4, 0, 0]} maxBarSize={48} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  )
}

/** A card that is also a named region, so each part of the page can be found by its title. */
function Section({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  const titleId = useId()
  return (
    <Card>
      <section aria-labelledby={titleId}>
        <CardHeader>
          <CardTitle id={titleId}>{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <CardContent>{children}</CardContent>
      </section>
    </Card>
  )
}

function LoadState({ loaded, label }: { loaded: Loaded<unknown>; label: string }) {
  if (loaded.error) {
    return (
      <p role="alert" className="rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
        {loaded.error}
      </p>
    )
  }
  return loaded.data === null ? <p className="py-6 text-center text-sm text-slate-500">Loading {label}…</p> : null
}

function Empty({ children }: { children: ReactNode }) {
  return <p className="py-6 text-center text-sm text-slate-500">{children}</p>
}

function TodaysMeals({ loaded }: { loaded: Loaded<Meal[]> }) {
  const meals = loaded.data
  return (
    <>
      <LoadState loaded={loaded} label="meals" />
      {meals && meals.length === 0 && <Empty>No meals logged today yet.</Empty>}
      {meals && meals.length > 0 && (
        <ul className="divide-y divide-slate-100">
          {meals.map((meal) => (
            <li key={meal.id} className="py-3">
              <div className="flex items-baseline justify-between gap-3">
                <span className="text-sm font-medium text-slate-900">{mealTypeLabel(meal.meal_type)}</span>
                <span className="text-xs text-slate-500">{TIME_FORMAT.format(new Date(meal.eaten_at))}</span>
              </div>
              <p className="text-xs text-slate-500">
                {meal.items.map((item) => `${item.food.name} × ${item.portion}`).join(', ')}
              </p>
              <p className="text-sm text-slate-700 tabular-nums">
                {round1(meal.total_carbs_g)} g carbs · {round1(meal.total_calories_kcal)} kcal
              </p>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

function MealImpactList({ loaded }: { loaded: Loaded<MealImpact[]> }) {
  const impacts = loaded.data
  return (
    <>
      <LoadState loaded={loaded} label="meal impact" />
      {impacts && impacts.length === 0 && <Empty>No meals to compare yet.</Empty>}
      {impacts && impacts.length > 0 && (
        <ul className="divide-y divide-slate-100">
          {impacts.map(({ meal, reading, is_high }) => (
            <li key={meal.id} className="flex items-start justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-slate-900">{mealTypeLabel(meal.meal_type)}</p>
                <p className="text-xs text-slate-500">
                  {DATE_TIME_FORMAT.format(new Date(meal.eaten_at))} · {round1(meal.total_carbs_g)} g carbs
                </p>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1">
                {reading ? (
                  <span className="text-sm text-slate-700 tabular-nums">{reading.value_mg_dl} mg/dL</span>
                ) : (
                  <span className="text-xs text-slate-500">No after-meal reading</span>
                )}
                {is_high && <Badge tone="danger">High after meal</Badge>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  )
}

// M3 Meal and Nutrition Logging page (owner: Ahmad Uzair Shah). Only the owner edits this file.
export function MealsPage() {
  const [reloadKey, setReloadKey] = useState(0)
  const dailyTotals = useLoad(loadDailyTotals, reloadKey)
  const todaysMeals = useLoad(loadTodaysMeals, reloadKey)
  const mealImpact = useLoad(loadMealImpact, reloadKey)
  const totals = dailyTotals.data
  const reload = () => setReloadKey((key) => key + 1)

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] lg:items-start">
        <Card>
          <CardHeader>
            <CardTitle>Log a meal</CardTitle>
            <CardDescription>Search foods, set portions, and see the total before you save. Time defaults to now.</CardDescription>
          </CardHeader>
          <CardContent>
            <MealBuilder onSaved={reload} />
          </CardContent>
        </Card>
        <Section title="Today's meals" description="Meals since midnight, newest first.">
          <TodaysMeals loaded={todaysMeals} />
        </Section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
        <Section title="Carbs per day" description={`Total carbohydrates of the last ${SUMMARY_DAYS} days.`}>
          <LoadState loaded={dailyTotals} label="daily totals" />
          {totals && !totals.some((t) => t.meal_count > 0) && <Empty>No meals in the last {SUMMARY_DAYS} days.</Empty>}
          {totals && totals.some((t) => t.meal_count > 0) && <DailyCarbsChart totals={totals} />}
        </Section>
        <Section
          title="Meal impact"
          description={`Meals of the last ${SUMMARY_DAYS} days with the after-meal reading taken within 2 hours.`}
        >
          <MealImpactList loaded={mealImpact} />
        </Section>
      </div>
    </div>
  )
}
