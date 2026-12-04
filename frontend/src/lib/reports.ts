/**
 * Pure logic of the Lab reports page (M4, FR-RA-01 to FR-RA-05, NFR-06).
 * Limits mirror backend/app/services; the backend checks them again.
 */

/** 5 MiB, the backend's MAX_UPLOAD_MB default (binary megabytes). */
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024

const PDF_EXTENSION = '.pdf'

/** The parts of a File the checks need, so tests can pass plain objects. */
export interface UploadCandidate {
  name: string
  size: number
}

/** A message for the first failed check, or null when the file may be sent. */
export function validateUploadFile({ name, size }: UploadCandidate): string | null {
  if (!name.toLowerCase().endsWith(PDF_EXTENSION)) {
    return 'Only PDF files can be uploaded.'
  }
  if (size === 0) {
    return 'The file is empty.'
  }
  if (size > MAX_UPLOAD_BYTES) {
    return `The file is larger than ${MAX_UPLOAD_BYTES / (1024 * 1024)} MiB.`
  }
  return null
}
