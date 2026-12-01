import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse, stubApi, type MockRequest } from '../test/apiMock'
import { GlucosePage } from './GlucosePage'

const OFFSET = /[+-]\d{2}:\d{2}$/

function savedReading(request: MockRequest) {
  return jsonResponse(201, { id: 41, ...(request.body as object) })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('GlucosePage logging form (NFR-05)', () => {
  it('focuses the value input when the page opens', async () => {
    stubApi({ 'GET /glucose': () => jsonResponse(200, []) })

    render(<GlucosePage />)

    expect(await screen.findByLabelText('Glucose (mg/dL)')).toHaveFocus()
    expect(screen.getByLabelText('Context')).toHaveValue('fasting')
    expect(screen.getByLabelText('Time')).not.toHaveValue('')
  })

  it('logs a reading in at most 4 interactions', async () => {
    const api = stubApi({ 'GET /glucose': () => jsonResponse(200, []), 'POST /glucose': savedReading })
    const user = userEvent.setup()
    render(<GlucosePage />)
    await screen.findByLabelText('Glucose (mg/dL)')
    let interactions = 0

    // Interaction 0: focus is automatic (autofocus), nothing to click.
    await user.keyboard('110') // 1: type the value
    interactions += 1
    await user.selectOptions(screen.getByLabelText('Context'), 'after_meal') // 2: change context
    interactions += 1
    await user.click(screen.getByRole('button', { name: 'Save reading' })) // 3: save
    interactions += 1

    expect(interactions).toBeLessThanOrEqual(4)
    await waitFor(() => expect(api.calls('POST', '/glucose')).toHaveLength(1))
    const body = api.calls('POST', '/glucose')[0].body as Record<string, unknown>
    expect(body.value_mg_dl).toBe(110)
    expect(body.context).toBe('after_meal')
    expect(body.measured_at).toMatch(OFFSET)
    expect(await screen.findByText('Reading saved.')).toBeInTheDocument()
    expect(screen.getByLabelText('Glucose (mg/dL)')).toHaveValue(null)
  })

  it('saves with the Enter key, so the default context needs only 2 interactions', async () => {
    const api = stubApi({ 'GET /glucose': () => jsonResponse(200, []), 'POST /glucose': savedReading })
    const user = userEvent.setup()
    render(<GlucosePage />)
    await screen.findByLabelText('Glucose (mg/dL)')

    await user.keyboard('95') // 1
    await user.keyboard('{Enter}') // 2

    await waitFor(() => expect(api.calls('POST', '/glucose')).toHaveLength(1))
    expect((api.calls('POST', '/glucose')[0].body as Record<string, unknown>).context).toBe('fasting')
  })

  it('shows the client check under the value input and sends nothing', async () => {
    const api = stubApi({ 'GET /glucose': () => jsonResponse(200, []), 'POST /glucose': savedReading })
    const user = userEvent.setup()
    render(<GlucosePage />)
    const input = await screen.findByLabelText('Glucose (mg/dL)')

    await user.keyboard('700{Enter}')

    expect(await screen.findByText('Glucose must be between 20 and 600 mg/dL.')).toBeInTheDocument()
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(api.calls('POST', '/glucose')).toHaveLength(0)
  })

  it('shows a server 422 field error under the value input', async () => {
    stubApi({
      'GET /glucose': () => jsonResponse(200, []),
      'POST /glucose': () =>
        jsonResponse(422, {
          error: {
            code: 'validation_error',
            message: 'Request data is invalid.',
            fields: [{ field: 'value_mg_dl', message: 'Input should be greater than or equal to 20' }],
          },
        }),
    })
    const user = userEvent.setup()
    render(<GlucosePage />)
    const input = await screen.findByLabelText('Glucose (mg/dL)')

    await user.keyboard('110{Enter}')

    const message = await screen.findByText('Input should be greater than or equal to 20')
    expect(input).toHaveAttribute('aria-invalid', 'true')
    expect(input).toHaveAttribute('aria-describedby', message.id)
  })

  it('shows a server error without fields above the form', async () => {
    stubApi({
      'GET /glucose': () => jsonResponse(200, []),
      'POST /glucose': () =>
        jsonResponse(422, {
          error: { code: 'invalid_reading', message: 'A reading cannot be dated in the future.' },
        }),
    })
    const user = userEvent.setup()
    render(<GlucosePage />)
    await screen.findByLabelText('Glucose (mg/dL)')

    await user.keyboard('110{Enter}')

    expect(await screen.findByText('A reading cannot be dated in the future.')).toBeInTheDocument()
  })
})

const READINGS = [
  { id: 8, value_mg_dl: 182, measured_at: '2026-12-02T03:30:00Z', context: 'after_meal' },
  { id: 7, value_mg_dl: 96, measured_at: '2026-12-01T02:00:00Z', context: 'fasting' },
]

describe('GlucosePage readings list', () => {
  it('lists readings newest first as the API returns them', async () => {
    stubApi({ 'GET /glucose': () => jsonResponse(200, READINGS) })

    render(<GlucosePage />)

    const list = await screen.findByRole('list', { name: 'Readings' })
    const items = within(list).getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('182 mg/dL')
    expect(items[0]).toHaveTextContent('After meal')
    expect(items[1]).toHaveTextContent('96 mg/dL')
    expect(items[1]).toHaveTextContent('Fasting')
  })

  it('says so when there are no readings', async () => {
    stubApi({ 'GET /glucose': () => jsonResponse(200, []) })

    render(<GlucosePage />)

    expect(await screen.findByText('No readings yet.')).toBeInTheDocument()
  })

  it('deletes a reading (204) and then reloads the list', async () => {
    let current = READINGS
    const api = stubApi({
      'GET /glucose': () => jsonResponse(200, current),
      'DELETE /glucose/:id': () => {
        current = READINGS.filter((r) => r.id !== 7)
        return jsonResponse(204)
      },
    })
    const user = userEvent.setup()
    render(<GlucosePage />)

    await user.click(await screen.findByRole('button', { name: 'Delete 96 mg/dL reading' }))

    await waitFor(() => expect(screen.queryByText('96 mg/dL')).not.toBeInTheDocument())
    expect(api.calls('DELETE', '/glucose/7')).toHaveLength(1)
    expect(api.calls('GET', '/glucose').length).toBeGreaterThanOrEqual(2)
    expect(screen.getByText('182 mg/dL')).toBeInTheDocument()
  })

  it('shows the error when a delete fails', async () => {
    stubApi({
      'GET /glucose': () => jsonResponse(200, READINGS),
      'DELETE /glucose/:id': () => jsonResponse(404, { error: { code: 'not_found', message: 'Reading 7 not found.' } }),
    })
    const user = userEvent.setup()
    render(<GlucosePage />)

    await user.click(await screen.findByRole('button', { name: 'Delete 96 mg/dL reading' }))

    expect(await screen.findByText('Reading 7 not found.')).toBeInTheDocument()
  })

  it('filters by start and end date and clears the filter', async () => {
    const api = stubApi({ 'GET /glucose': () => jsonResponse(200, READINGS) })
    const user = userEvent.setup()
    render(<GlucosePage />)
    await screen.findByRole('list', { name: 'Readings' })

    await user.type(screen.getByLabelText('From'), '2026-11-01')
    await user.type(screen.getByLabelText('To'), '2026-11-30')
    await user.click(screen.getByRole('button', { name: 'Apply filter' }))

    await waitFor(() => {
      const last = api.calls('GET', '/glucose').at(-1)!
      expect(last.url.searchParams.get('start')).toMatch(/^2026-11-01T00:00:00[+-]\d{2}:\d{2}$/)
      expect(last.url.searchParams.get('end')).toMatch(/^2026-11-30T23:59:59[+-]\d{2}:\d{2}$/)
    })

    await user.click(screen.getByRole('button', { name: 'Clear filter' }))

    await waitFor(() => {
      const last = api.calls('GET', '/glucose').at(-1)!
      expect(last.url.search).toBe('')
    })
    expect(screen.getByLabelText('From')).toHaveValue('')
  })

  it('does not send a filter whose start is after its end', async () => {
    const api = stubApi({ 'GET /glucose': () => jsonResponse(200, READINGS) })
    const user = userEvent.setup()
    render(<GlucosePage />)
    await screen.findByRole('list', { name: 'Readings' })
    const before = api.calls('GET', '/glucose').length

    await user.type(screen.getByLabelText('From'), '2026-12-02')
    await user.type(screen.getByLabelText('To'), '2026-12-01')
    await user.click(screen.getByRole('button', { name: 'Apply filter' }))

    expect(await screen.findByText('The start date must be on or before the end date.')).toBeInTheDocument()
    expect(api.calls('GET', '/glucose')).toHaveLength(before)
  })

  it('reloads the list after a reading is saved', async () => {
    const api = stubApi({ 'GET /glucose': () => jsonResponse(200, []), 'POST /glucose': savedReading })
    const user = userEvent.setup()
    render(<GlucosePage />)
    await screen.findByText('No readings yet.')

    await user.keyboard('110{Enter}')

    await waitFor(() => expect(api.calls('GET', '/glucose')).toHaveLength(2))
  })
})
