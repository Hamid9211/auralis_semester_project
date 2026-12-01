import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/Card'

interface PagePlaceholderProps {
  title: string
  description: string
  owner: string
}

/** Temporary content for a page until its owner builds it. */
export function PagePlaceholder({ title, description, owner }: PagePlaceholderProps) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-slate-500">Coming soon. Owner: {owner}.</p>
      </CardContent>
    </Card>
  )
}
