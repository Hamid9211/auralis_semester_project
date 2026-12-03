import { useEffect, useState } from 'react'
import { searchFoods, type Food } from '../api/meals'
import { PagePlaceholder } from '../components/PagePlaceholder'
import { Button } from '../components/ui/Button'
import { Input } from '../components/ui/Input'
import { ApiError } from '../lib/apiError'
import {
  MAX_PORTION,
  MAX_SEARCH_LENGTH,
  MAX_SUGGESTIONS,
  MIN_PORTION,
  SEARCH_DELAY_MS,
  stepPortion,
  toSearchQuery,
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

// M3 Meal and Nutrition Logging page (owner: Ahmad Uzair Shah). Only the owner edits this file.
export function MealsPage() {
  return (
    <PagePlaceholder
      title="Meals"
      description="Log meals, see daily carbs and calories, and how meals affect glucose."
      owner="Ahmad Uzair Shah"
    />
  )
}
