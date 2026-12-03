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
