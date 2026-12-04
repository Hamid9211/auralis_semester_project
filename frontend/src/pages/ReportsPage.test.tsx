import { render, screen, waitFor } from '@testing-library/react'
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
