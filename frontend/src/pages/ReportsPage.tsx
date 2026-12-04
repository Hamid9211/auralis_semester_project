import { useState, type ChangeEvent, type SubmitEvent } from 'react'
import { uploadReport, type Report } from '../api/reports'
import { Button } from '../components/ui/Button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'
import { Input } from '../components/ui/Input'
import { ApiError } from '../lib/apiError'
import { validateUploadFile } from '../lib/reports'

function messageOf(error: unknown): string {
  return error instanceof ApiError ? error.message : 'Something went wrong. Please try again.'
}

interface UploadFormProps {
  onUploaded: (report: Report) => void
}

/** PDF picker with the client-side checks of FR-RA-01 / NFR-06 before anything is sent. */
function UploadForm({ onUploaded }: UploadFormProps) {
  const [file, setFile] = useState<File | null>(null)
  const [fileError, setFileError] = useState<string | undefined>()
  const [formError, setFormError] = useState<string | null>(null)
  const [uploading, setUploading] = useState(false)

  function chooseFile(event: ChangeEvent<HTMLInputElement>) {
    const chosen = event.target.files?.[0] ?? null
    setFile(chosen)
    setFormError(null)
    setFileError(chosen ? (validateUploadFile(chosen) ?? undefined) : undefined)
  }

  async function submit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!file) {
      setFileError('Choose a PDF file first.')
      return
    }
    const problem = validateUploadFile(file)
    if (problem) {
      setFileError(problem)
      return
    }
    setUploading(true)
    setFormError(null)
    try {
      onUploaded(await uploadReport(file))
    } catch (error: unknown) {
      setFormError(messageOf(error))
    } finally {
      setUploading(false)
    }
  }

  return (
    <form onSubmit={submit} noValidate className="flex flex-col gap-4 sm:flex-row sm:items-start">
      <Input
        type="file"
        name="file"
        accept=".pdf,application/pdf"
        label="Lab report (PDF)"
        hint="PDF only, at most 5 MiB."
        error={fileError}
        onChange={chooseFile}
        wrapperClassName="flex-1"
      />
      <Button type="submit" disabled={uploading} className="sm:mt-6">
        {uploading ? 'Uploading…' : 'Upload'}
      </Button>
      {formError && (
        <p role="alert" className="text-sm text-red-600 sm:mt-8">
          {formError}
        </p>
      )}
    </form>
  )
}

// M4 Medical Report Analyzer page (owner: Muhammad Hamid Quyyum). Only the owner edits this file.
export function ReportsPage() {
  const [uploaded, setUploaded] = useState<Report | null>(null)

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>Lab reports</CardTitle>
          <CardDescription>Upload a lab report PDF and get a plain-language explanation.</CardDescription>
        </CardHeader>
        <CardContent>
          <UploadForm onUploaded={setUploaded} />
          {uploaded && (
            <p className="mt-3 text-sm text-slate-600">
              {uploaded.filename} was uploaded and is being processed.
            </p>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
