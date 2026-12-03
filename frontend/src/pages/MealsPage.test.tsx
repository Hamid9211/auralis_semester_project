import { act, fireEvent, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse, stubApi, type MockRequest } from '../test/apiMock'
import { FoodSearch, PortionStepper } from './MealsPage'

const FOODS = [
  { id: 1, name: 'Boiled rice', serving_description: '1 cup (158 g)', carbs_g: 45, calories_kcal: 200 },
  { id: 2, name: 'Apple', serving_description: '1 medium (182 g)', carbs_g: 25, calories_kcal: 95 },
  { id: 3, name: 'Chapati', serving_description: '1 piece (40 g)', carbs_g: 18, calories_kcal: 120 },
]

function searchFoods({ url }: MockRequest) {
  const q = (url.searchParams.get('q') ?? '').toLowerCase()
  return jsonResponse(200, FOODS.filter((f) => f.name.toLowerCase().includes(q)))
}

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
