import { PagePlaceholder } from '../components/PagePlaceholder'
import { Button } from '../components/ui/Button'
import { MAX_PORTION, MIN_PORTION, stepPortion } from '../lib/meals'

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
