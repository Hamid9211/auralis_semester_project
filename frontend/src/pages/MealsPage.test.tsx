import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse, stubApi, type MockRequest, type Route } from '../test/apiMock'
import { FoodSearch, MealsPage, PortionStepper } from './MealsPage'

const FOODS = [
  { id: 1, name: 'Boiled rice', serving_description: '1 cup (158 g)', carbs_g: 45, calories_kcal: 200 },
  { id: 2, name: 'Apple', serving_description: '1 medium (182 g)', carbs_g: 25, calories_kcal: 95 },
  { id: 3, name: 'Chapati', serving_description: '1 piece (40 g)', carbs_g: 18, calories_kcal: 120 },
]

function searchFoods({ url }: MockRequest) {
  const q = (url.searchParams.get('q') ?? '').toLowerCase()
  return jsonResponse(200, FOODS.filter((f) => f.name.toLowerCase().includes(q)))
}

const OFFSET = /[+-]\d{2}:\d{2}$/

interface MealBody {
  meal_type: string
  eaten_at: string
  items: Array<{ food_id: number; portion: number }>
}

/** 201 Meal built from the POST body, as the backend computes it. */
function savedMeal({ body }: MockRequest) {
  const { meal_type, eaten_at, items } = body as MealBody
  const mealItems = items.map(({ food_id, portion }) => {
    const food = FOODS.find((f) => f.id === food_id)!
    return { food, portion, carbs_g: food.carbs_g * portion, calories_kcal: food.calories_kcal * portion }
  })
  return jsonResponse(201, {
    id: 7,
    meal_type,
    eaten_at,
    items: mealItems,
    total_carbs_g: mealItems.reduce((sum, i) => sum + i.carbs_g, 0),
    total_calories_kcal: mealItems.reduce((sum, i) => sum + i.calories_kcal, 0),
  })
}

/** Every meals endpoint, with empty lists unless a test overrides a route. */
function stubMealsApi(routes: Record<string, Route> = {}) {
  return stubApi({
    'GET /foods': searchFoods,
    'POST /meals': savedMeal,
    'GET /meals': () => jsonResponse(200, []),
    'GET /meals/daily-totals': () => jsonResponse(200, []),
    'GET /meals/impact': () => jsonResponse(200, []),
    ...routes,
  })
}

type User = ReturnType<typeof userEvent.setup>

/** Search for a food and pick it from the suggestions. */
async function addFood(user: User, text: string, name: string) {
  const input = screen.getByLabelText('Search food')
  await user.clear(input)
  await user.type(input, text)
  const list = await screen.findByRole('list', { name: 'Food suggestions' })
  await user.click(within(list).getByRole('button', { name: new RegExp(`^${name} `) }))
}

beforeEach(() => {
  // As in TrendsPage.test.tsx: without a ResizeObserver, Recharts keeps the chart's
  // fixed initialDimension instead of measuring 0 in jsdom, so the SVG is drawn.
  vi.stubGlobal('ResizeObserver', undefined)
})

afterEach(() => {
  vi.unstubAllGlobals()
  vi.useRealTimers()
})

describe('PortionStepper', () => {
  it('shows the portion and steps it up and down by 0.5', async () => {
    const onChange = vi.fn()
    const user = userEvent.setup()
    render(<PortionStepper label="Rice" value={1} onChange={onChange} />)

    expect(screen.getByRole('status', { name: 'Portion of Rice' })).toHaveTextContent('1 ×')
    await user.click(screen.getByRole('button', { name: 'More Rice' }))
    expect(onChange).toHaveBeenLastCalledWith(1.5)
    await user.click(screen.getByRole('button', { name: 'Less Rice' }))
    expect(onChange).toHaveBeenLastCalledWith(0.5)
  })

  it('cannot go below 0.5', () => {
    render(<PortionStepper label="Rice" value={0.5} onChange={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'Less Rice' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'More Rice' })).toBeEnabled()
  })

  it('cannot go above 3', () => {
    render(<PortionStepper label="Rice" value={3} onChange={vi.fn()} />)

    expect(screen.getByRole('button', { name: 'More Rice' })).toBeDisabled()
    expect(screen.getByRole('button', { name: 'Less Rice' })).toBeEnabled()
  })
})

// Fake-timer tests type with fireEvent: userEvent waits on a timer that Testing Library
// only advances under Jest, so it would hang under Vitest fake timers.
describe('FoodSearch (FR-ML-01)', () => {
  it('searches only after 200 ms without typing', async () => {
    vi.useFakeTimers()
    const api = stubApi({ 'GET /foods': searchFoods })
    render(<FoodSearch onSelect={vi.fn()} />)
    const input = screen.getByLabelText('Search food')

    fireEvent.change(input, { target: { value: 'ri' } })
    await act(() => vi.advanceTimersByTimeAsync(199))
    expect(api.calls('GET', '/foods')).toHaveLength(0)

    fireEvent.change(input, { target: { value: 'ric' } }) // typing again restarts the wait
    await act(() => vi.advanceTimersByTimeAsync(199))
    expect(api.calls('GET', '/foods')).toHaveLength(0)

    await act(() => vi.advanceTimersByTimeAsync(1))
    expect(api.calls('GET', '/foods')).toHaveLength(1)
    expect(api.calls('GET', '/foods')[0].url.searchParams.get('q')).toBe('ric')

    vi.useRealTimers()
    expect(await screen.findByRole('button', { name: /Boiled rice/ })).toBeInTheDocument()
  })

  it('does not search for empty or blank text', async () => {
    vi.useFakeTimers()
    const api = stubApi({ 'GET /foods': searchFoods })
    render(<FoodSearch onSelect={vi.fn()} />)

    fireEvent.change(screen.getByLabelText('Search food'), { target: { value: '   ' } })
    await act(() => vi.advanceTimersByTimeAsync(1000))

    expect(api.calls('GET', '/foods')).toHaveLength(0)
    expect(screen.queryByRole('list', { name: 'Food suggestions' })).not.toBeInTheDocument()
  })

  it('does not search for more than 50 characters and says why', async () => {
    vi.useFakeTimers()
    const api = stubApi({ 'GET /foods': searchFoods })
    render(<FoodSearch onSelect={vi.fn()} />)

    fireEvent.change(screen.getByLabelText('Search food'), { target: { value: 'r'.repeat(51) } })
    await act(() => vi.advanceTimersByTimeAsync(1000))

    expect(api.calls('GET', '/foods')).toHaveLength(0)
    expect(screen.getByText('Use at most 50 characters.')).toBeInTheDocument()
  })

  it('shows up to 10 suggestions and hands the chosen food over', async () => {
    const many = Array.from({ length: 12 }, (_, i) => ({ ...FOODS[0], id: i + 1, name: `Rice ${i + 1}` }))
    stubApi({ 'GET /foods': () => jsonResponse(200, many) })
    const onSelect = vi.fn()
    const user = userEvent.setup()
    render(<FoodSearch onSelect={onSelect} />)

    await user.type(screen.getByLabelText('Search food'), 'rice')
    const list = await screen.findByRole('list', { name: 'Food suggestions' })
    expect(list.querySelectorAll('li')).toHaveLength(10)

    await user.click(screen.getByRole('button', { name: /Rice 2 / }))
    expect(onSelect).toHaveBeenCalledWith(many[1])
    expect(screen.getByLabelText('Search food')).toHaveValue('')
    expect(screen.queryByRole('list', { name: 'Food suggestions' })).not.toBeInTheDocument()
  })

  it('says when no food matches', async () => {
    stubApi({ 'GET /foods': () => jsonResponse(200, []) })
    const user = userEvent.setup()
    render(<FoodSearch onSelect={vi.fn()} />)

    await user.type(screen.getByLabelText('Search food'), 'pizza')

    expect(await screen.findByText('No foods found.')).toBeInTheDocument()
  })

  it('shows the API error when the search fails', async () => {
    stubApi({
      'GET /foods': () => jsonResponse(422, { error: { code: 'invalid_meal', message: 'Type at least one character to search.' } }),
    })
    const user = userEvent.setup()
    render(<FoodSearch onSelect={vi.fn()} />)

    await user.type(screen.getByLabelText('Search food'), 'x')

    expect(await screen.findByRole('alert')).toHaveTextContent('Type at least one character to search.')
  })
})

describe('MealsPage meal builder (FR-ML-02, FR-ML-03)', () => {
  it('adds foods with one serving each and shows the live total', async () => {
    stubMealsApi()
    const user = userEvent.setup()
    render(<MealsPage />)

    const total = screen.getByRole('region', { name: 'Meal total' })
    expect(total).toHaveTextContent('0 g carbs')
    expect(total).toHaveTextContent('0 kcal')

    await addFood(user, 'rice', 'Boiled rice')
    expect(screen.getByRole('status', { name: 'Portion of Boiled rice' })).toHaveTextContent('1 ×')
    expect(total).toHaveTextContent('45 g carbs')
    expect(total).toHaveTextContent('200 kcal')

    await addFood(user, 'app', 'Apple')
    expect(total).toHaveTextContent('70 g carbs')
    expect(total).toHaveTextContent('295 kcal')
  })

  it('updates the live total when a portion changes or an item is removed', async () => {
    stubMealsApi()
    const user = userEvent.setup()
    render(<MealsPage />)
    await addFood(user, 'rice', 'Boiled rice')
    await addFood(user, 'app', 'Apple')
    const total = screen.getByRole('region', { name: 'Meal total' })

    await user.click(screen.getByRole('button', { name: 'More Boiled rice' }))
    expect(total).toHaveTextContent('92.5 g carbs')
    expect(total).toHaveTextContent('395 kcal')
    const rice = screen.getByRole('listitem', { name: 'Boiled rice' })
    expect(rice).toHaveTextContent('67.5 g carbs')

    await user.click(screen.getByRole('button', { name: 'Remove Boiled rice' }))
    expect(screen.queryByRole('listitem', { name: 'Boiled rice' })).not.toBeInTheDocument()
    expect(total).toHaveTextContent('25 g carbs')
    expect(total).toHaveTextContent('95 kcal')
  })

  it('defaults the time to now and saves type, time with offset and portions', async () => {
    const api = stubMealsApi()
    const user = userEvent.setup()
    render(<MealsPage />)
    expect(screen.getByLabelText('Time')).not.toHaveValue('')

    await user.selectOptions(screen.getByLabelText('Meal type'), 'lunch')
    await addFood(user, 'rice', 'Boiled rice')
    await user.click(screen.getByRole('button', { name: 'More Boiled rice' }))
    await addFood(user, 'chap', 'Chapati')
    await user.click(screen.getByRole('button', { name: 'Save meal' }))

    await waitFor(() => expect(api.calls('POST', '/meals')).toHaveLength(1))
    const body = api.calls('POST', '/meals')[0].body as MealBody
    expect(body.meal_type).toBe('lunch')
    expect(body.eaten_at).toMatch(OFFSET)
    expect(body.items).toEqual([
      { food_id: 1, portion: 1.5 },
      { food_id: 3, portion: 1 },
    ])
    expect(await screen.findByText('Meal saved.')).toBeInTheDocument()
    expect(screen.queryByRole('listitem', { name: 'Boiled rice' })).not.toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Meal total' })).toHaveTextContent('0 g carbs')
  })

  it('shows a server field error such as items.0.portion at that item', async () => {
    stubMealsApi({
      'POST /meals': () =>
        jsonResponse(422, {
          error: {
            code: 'validation_error',
            message: 'Request data is invalid.',
            fields: [{ field: 'items.1.portion', message: 'Input should be less than or equal to 3' }],
          },
        }),
    })
    const user = userEvent.setup()
    render(<MealsPage />)
    await addFood(user, 'rice', 'Boiled rice')
    await addFood(user, 'app', 'Apple')

    await user.click(screen.getByRole('button', { name: 'Save meal' }))

    const apple = screen.getByRole('listitem', { name: 'Apple' })
    expect(await within(apple).findByRole('alert')).toHaveTextContent('Input should be less than or equal to 3')
    expect(within(screen.getByRole('listitem', { name: 'Boiled rice' })).queryByRole('alert')).not.toBeInTheDocument()
    expect(screen.queryByText('Meal saved.')).not.toBeInTheDocument()
  })

  it('shows a server error without fields above the form', async () => {
    stubMealsApi({
      'POST /meals': () =>
        jsonResponse(422, { error: { code: 'invalid_meal', message: 'A meal cannot be dated in the future.' } }),
    })
    const user = userEvent.setup()
    render(<MealsPage />)
    await addFood(user, 'rice', 'Boiled rice')

    await user.click(screen.getByRole('button', { name: 'Save meal' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('A meal cannot be dated in the future.')
  })

  it('does not send a meal without foods', async () => {
    const api = stubMealsApi()
    const user = userEvent.setup()
    render(<MealsPage />)

    await user.click(screen.getByRole('button', { name: 'Save meal' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Add at least one food.')
    expect(api.calls('POST', '/meals')).toHaveLength(0)
  })
})

const DAILY_TOTALS = [
  { day: '2026-11-27', carbs_g: 180, calories_kcal: 1500, meal_count: 3 },
  { day: '2026-11-28', carbs_g: 210.5, calories_kcal: 1700, meal_count: 4 },
  { day: '2026-11-29', carbs_g: 95, calories_kcal: 900, meal_count: 2 },
  { day: '2026-11-30', carbs_g: 160, calories_kcal: 1450, meal_count: 3 },
  { day: '2026-12-01', carbs_g: 230, calories_kcal: 1900, meal_count: 4 },
  { day: '2026-12-02', carbs_g: 140, calories_kcal: 1200, meal_count: 3 },
  { day: '2026-12-03', carbs_g: 67.5, calories_kcal: 300, meal_count: 1 },
]

function meal(id: number, mealType: string, eatenAt: string, portion = 1.5) {
  const food = FOODS[0]
  const carbs = food.carbs_g * portion
  const calories = food.calories_kcal * portion
  return {
    id,
    meal_type: mealType,
    eaten_at: eatenAt,
    items: [{ food, portion, carbs_g: carbs, calories_kcal: calories }],
    total_carbs_g: carbs,
    total_calories_kcal: calories,
  }
}

function reading(id: number, value: number, measuredAt: string) {
  return { id, value_mg_dl: value, measured_at: measuredAt, context: 'after_meal' }
}

describe('MealsPage daily totals and meal impact (FR-ML-04, FR-ML-05)', () => {
  it('draws the 7-day bar chart of daily carbs, one bar per day', async () => {
    const api = stubMealsApi({ 'GET /meals/daily-totals': () => jsonResponse(200, DAILY_TOTALS) })

    const { container } = render(<MealsPage />)

    const chart = await screen.findByRole('region', { name: 'Carbs per day' })
    await waitFor(() => expect(chart.querySelectorAll('.recharts-bar-rectangle')).toHaveLength(7))
    expect(chart.querySelector('svg.recharts-surface')).not.toBeNull()
    expect(container.querySelectorAll('svg.recharts-surface')).toHaveLength(1)
    expect(api.calls('GET', '/meals/daily-totals')[0].url.searchParams.get('days')).toBe('7')
  })

  it('shows a message and no chart when no meals were logged in 7 days', async () => {
    const empty = DAILY_TOTALS.map((d) => ({ ...d, carbs_g: 0, calories_kcal: 0, meal_count: 0 }))
    stubMealsApi({ 'GET /meals/daily-totals': () => jsonResponse(200, empty) })

    render(<MealsPage />)

    const chart = await screen.findByRole('region', { name: 'Carbs per day' })
    expect(await within(chart).findByText('No meals in the last 7 days.')).toBeInTheDocument()
    expect(chart.querySelector('svg.recharts-surface')).toBeNull()
  })

  it("lists today's meals from local midnight with their totals", async () => {
    const api = stubMealsApi({
      'GET /meals': () => jsonResponse(200, [meal(5, 'lunch', new Date().toISOString())]),
    })

    render(<MealsPage />)

    const today = await screen.findByRole('region', { name: "Today's meals" })
    expect(await within(today).findByText('Lunch')).toBeInTheDocument()
    expect(today).toHaveTextContent('Boiled rice × 1.5')
    expect(today).toHaveTextContent('67.5 g carbs')
    expect(today).toHaveTextContent('300 kcal')
    const start = api.calls('GET', '/meals')[0].url.searchParams.get('start')
    expect(start).toMatch(/T00:00:00[+-]\d{2}:\d{2}$/)
  })

  it('shows a red "High after meal" badge only for is_high meals', async () => {
    const api = stubMealsApi({
      'GET /meals/impact': () =>
        jsonResponse(200, [
          { meal: meal(1, 'lunch', '2026-12-03T08:00:00Z'), reading: reading(11, 212, '2026-12-03T09:30:00Z'), is_high: true },
          { meal: meal(2, 'breakfast', '2026-12-03T03:00:00Z'), reading: reading(12, 140, '2026-12-03T04:30:00Z'), is_high: false },
          { meal: meal(3, 'snack', '2026-12-02T11:00:00Z'), reading: null, is_high: false },
        ]),
    })

    render(<MealsPage />)

    const impact = await screen.findByRole('region', { name: 'Meal impact' })
    const items = await within(impact).findAllByRole('listitem')
    expect(items).toHaveLength(3)

    const badge = within(items[0]).getByText('High after meal')
    expect(badge).toHaveClass('bg-red-50', 'text-red-700')
    expect(items[0]).toHaveTextContent('212 mg/dL')

    expect(within(items[1]).queryByText('High after meal')).not.toBeInTheDocument()
    expect(items[1]).toHaveTextContent('140 mg/dL')
    expect(within(items[2]).queryByText('High after meal')).not.toBeInTheDocument()
    expect(items[2]).toHaveTextContent('No after-meal reading')

    expect(screen.getAllByText('High after meal')).toHaveLength(1)
    expect(api.calls('GET', '/meals/impact')[0].url.searchParams.get('days')).toBe('7')
  })

  it('reloads the chart and both lists after a meal is saved', async () => {
    const api = stubMealsApi()
    const user = userEvent.setup()
    render(<MealsPage />)
    await waitFor(() => expect(api.calls('GET', '/meals/impact')).toHaveLength(1))

    await addFood(user, 'rice', 'Boiled rice')
    await user.click(screen.getByRole('button', { name: 'Save meal' }))

    await waitFor(() => expect(api.calls('GET', '/meals/daily-totals')).toHaveLength(2))
    expect(api.calls('GET', '/meals')).toHaveLength(2)
    expect(api.calls('GET', '/meals/impact')).toHaveLength(2)
  })

  it('shows the API error when the totals cannot be loaded', async () => {
    stubMealsApi({
      'GET /meals/daily-totals': () =>
        jsonResponse(422, { error: { code: 'invalid_meal', message: 'The period must be 1 to 30 days.' } }),
    })

    render(<MealsPage />)

    const chart = await screen.findByRole('region', { name: 'Carbs per day' })
    expect(await within(chart).findByRole('alert')).toHaveTextContent('The period must be 1 to 30 days.')
  })
})
