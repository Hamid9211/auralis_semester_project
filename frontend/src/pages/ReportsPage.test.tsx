import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { jsonResponse, stubApi, type Route } from '../test/apiMock'
import { ReportsPage } from './ReportsPage'

const MIB = 1024 * 1024

function pendingReport(id: number, filename = 'lab.pdf') {
  return {
    id,
    filename,
    status: 'pending',
    uploaded_at: '2026-12-04T10:00:00+00:00',
    explanation: null,
    explanation_source: null,
    error_message: null,
    values: [],
  }
}

/** Every reports endpoint; the list is empty unless a test overrides a route. */
function stubReportsApi(routes: Record<string, Route> = {}) {
  return stubApi({
    'GET /reports': () => jsonResponse(200, []),
    'POST /reports': () => jsonResponse(202, pendingReport(1)),
    'GET /reports/:id': ({ url }) => jsonResponse(200, { ...pendingReport(Number(url.pathname.split('/').pop())), status: 'done' }),
    ...routes,
  })
}

function pdf(name = 'lab.pdf', content = '%PDF-1.4 sample'): File {
  return new File([content], name, { type: 'application/pdf' })
}

function sized(file: File, size: number): File {
  Object.defineProperty(file, 'size', { value: size })
  return file
}

/** userEvent ignores files that do not match the input's accept attribute unless told not to. */
function setupUser() {
  return userEvent.setup({ applyAccept: false })
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('ReportsPage upload checks (FR-RA-01, NFR-06)', () => {
  it.each([
    ['a non-PDF file', new File(['hello'], 'notes.txt', { type: 'text/plain' }), 'Only PDF files can be uploaded.'],
    ['an empty file', pdf('empty.pdf', ''), 'The file is empty.'],
    ['a file over 5 MiB', sized(pdf('big.pdf'), 5 * MIB + 1), 'The file is larger than 5 MiB.'],
  ])('rejects %s before sending it', async (_case, file, message) => {
    const api = stubReportsApi()
    const user = setupUser()
    render(<ReportsPage />)

    await user.upload(screen.getByLabelText('Lab report (PDF)'), file)
    await user.click(screen.getByRole('button', { name: 'Upload' }))

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(api.calls('POST', '/reports')).toHaveLength(0)
  })

  it('asks for a file when Upload is pressed without one', async () => {
    const api = stubReportsApi()
    const user = setupUser()
    render(<ReportsPage />)

    await user.click(screen.getByRole('button', { name: 'Upload' }))

    expect(await screen.findByText('Choose a PDF file first.')).toBeInTheDocument()
    expect(api.calls('POST', '/reports')).toHaveLength(0)
  })

  it('sends a valid PDF as the multipart field "file"', async () => {
    const api = stubReportsApi()
    const user = setupUser()
    render(<ReportsPage />)
    const file = pdf('march.pdf')

    await user.upload(screen.getByLabelText('Lab report (PDF)'), file)
    await user.click(screen.getByRole('button', { name: 'Upload' }))

    await waitFor(() => expect(api.calls('POST', '/reports')).toHaveLength(1))
    const form = api.calls('POST', '/reports')[0].body as FormData
    expect((form.get('file') as File).name).toBe('march.pdf')
  })

  it('clears the message when a valid file is chosen after an invalid one', async () => {
    stubReportsApi()
    const user = setupUser()
    render(<ReportsPage />)
    const input = screen.getByLabelText('Lab report (PDF)')

    await user.upload(input, new File(['x'], 'notes.txt', { type: 'text/plain' }))
    expect(await screen.findByText('Only PDF files can be uploaded.')).toBeInTheDocument()
    await user.upload(input, pdf())

    expect(screen.queryByText('Only PDF files can be uploaded.')).not.toBeInTheDocument()
  })
})

const FAST_POLL_MS = 10

function report(id: number, status: string, filename = `report-${id}.pdf`) {
  return { ...pendingReport(id, filename), status }
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/** A GET /reports/:id route that answers with the given statuses in turn, then repeats the last. */
function statusSequence(...statuses: string[]): Route {
  let call = 0
  return ({ url }) => {
    const id = Number(url.pathname.split('/').pop())
    const status = statuses[Math.min(call, statuses.length - 1)]
    call += 1
    return jsonResponse(200, report(id, status))
  }
}

describe('ReportsPage list and polling (FR-RA-02, FR-RA-05)', () => {
  it('lists reports newest first with status badges', async () => {
    stubReportsApi({
      'GET /reports': () => jsonResponse(200, [report(2, 'done', 'april.pdf'), report(1, 'failed', 'march.pdf')]),
    })
    render(<ReportsPage pollIntervalMs={FAST_POLL_MS} />)

    const items = await screen.findAllByRole('listitem')
    expect(items.map((item) => within(item).getByText(/\.pdf$/).textContent)).toEqual(['april.pdf', 'march.pdf'])
    expect(within(items[0]).getByText('Done')).toBeInTheDocument()
    expect(within(items[1]).getByText('Failed')).toBeInTheDocument()
  })

  it('does not poll reports that are already done or failed', async () => {
    const api = stubReportsApi({
      'GET /reports': () => jsonResponse(200, [report(2, 'done'), report(1, 'failed')]),
    })
    render(<ReportsPage pollIntervalMs={FAST_POLL_MS} />)
    await screen.findAllByRole('listitem')
    await sleep(FAST_POLL_MS * 5)

    expect(api.calls('GET', '/reports/2')).toHaveLength(0)
    expect(api.calls('GET', '/reports/1')).toHaveLength(0)
  })

  it('polls a pending report until it is done, then stops', async () => {
    const api = stubReportsApi({
      'GET /reports': () => jsonResponse(200, [report(5, 'pending')]),
      'GET /reports/:id': statusSequence('processing', 'done'),
    })
    render(<ReportsPage pollIntervalMs={FAST_POLL_MS} />)

    expect(await screen.findByText('Done')).toBeInTheDocument()
    const calls = api.calls('GET', '/reports/5').length
    await sleep(FAST_POLL_MS * 5)
    expect(api.calls('GET', '/reports/5')).toHaveLength(calls)
    expect(calls).toBe(2)
  })

  it('stops polling when a report fails', async () => {
    const api = stubReportsApi({
      'GET /reports': () => jsonResponse(200, [report(5, 'processing')]),
      'GET /reports/:id': statusSequence('failed'),
    })
    render(<ReportsPage pollIntervalMs={FAST_POLL_MS} />)

    expect(await screen.findByText('Failed')).toBeInTheDocument()
    await sleep(FAST_POLL_MS * 5)
    expect(api.calls('GET', '/reports/5')).toHaveLength(1)
  })

  it('stops polling when the page unmounts', async () => {
    const api = stubReportsApi({
      'GET /reports': () => jsonResponse(200, [report(5, 'pending')]),
      'GET /reports/:id': statusSequence('processing'),
    })
    const { unmount } = render(<ReportsPage pollIntervalMs={FAST_POLL_MS} />)
    await waitFor(() => expect(api.calls('GET', '/reports/5').length).toBeGreaterThan(0))

    unmount()
    const calls = api.calls('GET', '/reports/5').length
    await sleep(FAST_POLL_MS * 5)
    expect(api.calls('GET', '/reports/5')).toHaveLength(calls)
  })

  it('adds an uploaded report to the top of the list and polls it', async () => {
    const api = stubReportsApi({
      'GET /reports': () => jsonResponse(200, [report(1, 'done', 'old.pdf')]),
      'POST /reports': () => jsonResponse(202, report(2, 'pending', 'new.pdf')),
      'GET /reports/:id': () => jsonResponse(200, report(2, 'done', 'new.pdf')),
    })
    const user = setupUser()
    render(<ReportsPage pollIntervalMs={FAST_POLL_MS} />)
    await screen.findByText('old.pdf')

    await user.upload(screen.getByLabelText('Lab report (PDF)'), pdf('new.pdf'))
    await user.click(screen.getByRole('button', { name: 'Upload' }))

    await waitFor(() => expect(api.calls('GET', '/reports/2')).toHaveLength(1))
    const items = screen.getAllByRole('listitem')
    expect(within(items[0]).getByText('new.pdf')).toBeInTheDocument()
    expect(within(items[0]).getByText('Done')).toBeInTheDocument()
  })

  it('polls with the 2-second default when no interval is given', async () => {
    const api = stubReportsApi({
      'GET /reports': () => jsonResponse(200, [report(5, 'pending')]),
    })
    render(<ReportsPage />)
    await screen.findByText('Pending')
    await sleep(100)

    expect(api.calls('GET', '/reports/5')).toHaveLength(0)
  })
})

const HBA1C = {
  test_name: 'hba1c',
  display_name: 'HbA1c',
  value: 6.8,
  unit: '%',
  is_normal: false,
  normal_range: '4-5.6 %',
}
const CREATININE = {
  test_name: 'creatinine',
  display_name: 'Creatinine',
  value: 0.9,
  unit: 'mg/dL',
  is_normal: true,
  normal_range: '0.6-1.3 mg/dL',
}

function doneReport(id: number, source: 'llm' | 'template', filename = `report-${id}.pdf`) {
  return {
    ...report(id, 'done', filename),
    explanation: 'Your HbA1c is above the normal range.',
    explanation_source: source,
    values: [HBA1C, CREATININE],
  }
}

async function openReport(user: ReturnType<typeof setupUser>, filename: string) {
  await user.click(await screen.findByRole('button', { name: `View ${filename}` }))
}

describe('ReportsPage report detail (FR-RA-03, FR-RA-04, NFR-03)', () => {
  it('shows the values table with badges and normal ranges', async () => {
    stubReportsApi({ 'GET /reports': () => jsonResponse(200, [doneReport(1, 'template', 'march.pdf')]) })
    const user = setupUser()
    render(<ReportsPage pollIntervalMs={FAST_POLL_MS} />)

    await openReport(user, 'march.pdf')

    const table = screen.getByRole('table')
    const rows = within(table).getAllByRole('row').slice(1)
    expect(rows).toHaveLength(2)
    expect(within(rows[0]).getByText('HbA1c')).toBeInTheDocument()
    expect(within(rows[0]).getByText('6.8 %')).toBeInTheDocument()
    expect(within(rows[0]).getByText('Out of range')).toBeInTheDocument()
    expect(within(rows[0]).getByText('4-5.6 %')).toBeInTheDocument()
    expect(within(rows[1]).getByText('0.9 mg/dL')).toBeInTheDocument()
    expect(within(rows[1]).getByText('Normal')).toBeInTheDocument()
    expect(within(rows[1]).getByText('0.6-1.3 mg/dL')).toBeInTheDocument()
  })

  it('shows a template explanation with the Template tag', async () => {
    stubReportsApi({ 'GET /reports': () => jsonResponse(200, [doneReport(1, 'template', 'march.pdf')]) })
    const user = setupUser()
    render(<ReportsPage pollIntervalMs={FAST_POLL_MS} />)

    await openReport(user, 'march.pdf')

    expect(screen.getByText('Your HbA1c is above the normal range.')).toBeInTheDocument()
    expect(screen.getByText('Template')).toBeInTheDocument()
    expect(screen.queryByText('Generated by AI')).not.toBeInTheDocument()
  })

  it('shows an LLM explanation with the Generated by AI tag', async () => {
    stubReportsApi({ 'GET /reports': () => jsonResponse(200, [doneReport(1, 'llm', 'march.pdf')]) })
    const user = setupUser()
    render(<ReportsPage pollIntervalMs={FAST_POLL_MS} />)

    await openReport(user, 'march.pdf')

    expect(screen.getByText('Generated by AI')).toBeInTheDocument()
  })

  it('shows the error message of a failed report', async () => {
    stubReportsApi({
      'GET /reports': () => jsonResponse(200, [
        { ...report(1, 'failed', 'scan.pdf'), error_message: 'No text was found in the PDF. It may be a scanned image.' },
      ]),
    })
    const user = setupUser()
    render(<ReportsPage pollIntervalMs={FAST_POLL_MS} />)

    await openReport(user, 'scan.pdf')

    expect(screen.getByText('No text was found in the PDF. It may be a scanned image.')).toBeInTheDocument()
    expect(screen.queryByRole('table')).not.toBeInTheDocument()
  })

  it('says when a done report has no supported values', async () => {
    stubReportsApi({
      'GET /reports': () => jsonResponse(200, [{ ...doneReport(1, 'template', 'other.pdf'), values: [] }]),
    })
    const user = setupUser()
    render(<ReportsPage pollIntervalMs={FAST_POLL_MS} />)

    await openReport(user, 'other.pdf')

    expect(screen.getByText('No supported lab values were found in this report.')).toBeInTheDocument()
  })

  it('opens the detail of a report when it finishes after upload', async () => {
    stubReportsApi({
      'POST /reports': () => jsonResponse(202, report(3, 'pending', 'new.pdf')),
      'GET /reports/:id': () => jsonResponse(200, doneReport(3, 'template', 'new.pdf')),
    })
    const user = setupUser()
    render(<ReportsPage pollIntervalMs={FAST_POLL_MS} />)

    await user.upload(screen.getByLabelText('Lab report (PDF)'), pdf('new.pdf'))
    await user.click(screen.getByRole('button', { name: 'Upload' }))

    expect(await screen.findByRole('table')).toBeInTheDocument()
  })

  it.each([
    [409, 'duplicate_report', 'You already uploaded this file.'],
    [503, 'queue_full', 'Too many uploads are waiting. Try again in a minute.'],
  ])('shows a friendly message for a %i upload error', async (status, code, message) => {
    stubReportsApi({
      'POST /reports': () => jsonResponse(status, { error: { code, message: 'server text' } }),
    })
    const user = setupUser()
    render(<ReportsPage pollIntervalMs={FAST_POLL_MS} />)

    await user.upload(screen.getByLabelText('Lab report (PDF)'), pdf())
    await user.click(screen.getByRole('button', { name: 'Upload' }))

    expect(await screen.findByText(message)).toBeInTheDocument()
    expect(screen.queryByText('server text')).not.toBeInTheDocument()
  })

  it('always shows that the page is not medical advice', async () => {
    stubReportsApi()
    render(<ReportsPage pollIntervalMs={FAST_POLL_MS} />)

    expect(
      await screen.findByText('This is not medical advice. Discuss your results with your doctor.'),
    ).toBeInTheDocument()
  })
})
