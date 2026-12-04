import { describe, expect, it } from 'vitest'
import { MAX_UPLOAD_BYTES, validateUploadFile } from './reports'

const PDF_ONLY = 'Only PDF files can be uploaded.'
const EMPTY = 'The file is empty.'
const TOO_LARGE = 'The file is larger than 5 MiB.'

describe('validateUploadFile (FR-RA-01, NFR-06)', () => {
  it('limits uploads to 5 MiB, as the backend does', () => {
    expect(MAX_UPLOAD_BYTES).toBe(5 * 1024 * 1024)
  })

  it.each(['lab.pdf', 'LAB.PDF', 'March results.Pdf'])('accepts the PDF name %s', (name) => {
    expect(validateUploadFile({ name, size: 1000 })).toBeNull()
  })

  it.each(['lab.txt', 'lab.pdf.exe', 'photo.png', 'lab'])('rejects the non-PDF name %s', (name) => {
    expect(validateUploadFile({ name, size: 1000 })).toBe(PDF_ONLY)
  })

  it('rejects an empty file', () => {
    expect(validateUploadFile({ name: 'lab.pdf', size: 0 })).toBe(EMPTY)
  })

  it.each([1, MAX_UPLOAD_BYTES - 1, MAX_UPLOAD_BYTES])('accepts %i bytes (up to the limit)', (size) => {
    expect(validateUploadFile({ name: 'lab.pdf', size })).toBeNull()
  })

  it('rejects one byte over the limit', () => {
    expect(validateUploadFile({ name: 'lab.pdf', size: MAX_UPLOAD_BYTES + 1 })).toBe(TOO_LARGE)
  })

  it('checks the type before the size', () => {
    expect(validateUploadFile({ name: 'lab.txt', size: 0 })).toBe(PDF_ONLY)
  })
})
