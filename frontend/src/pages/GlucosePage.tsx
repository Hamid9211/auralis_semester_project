import { ReadingForm } from '../components/glucose/ReadingForm'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../components/ui/Card'

// M1 Glucose Logging page (owner: Muhammad Abubakar). Only the owner edits this file.
export function GlucosePage() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Log a glucose reading</CardTitle>
          <CardDescription>Type the value and press Enter. Time defaults to now.</CardDescription>
        </CardHeader>
        <CardContent>
          <ReadingForm />
        </CardContent>
      </Card>
    </div>
  )
}
