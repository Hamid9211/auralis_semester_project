import { render, screen, waitFor } from '@testing-library/react'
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
