import type { Metadata } from 'next'
import Link from 'next/link'
import { DocumentErrorBoundaryMarker } from '@/src/components/document-error-boundary-marker'
import { ERROR_BOUNDARY_ATTR, ErrorBoundaryKind } from '@/src/lib/error-boundary'

export const metadata: Metadata = {
  title: 'Nested lab not found',
  description: 'Missing lab resource with nested not-found metadata.',
  robots: {
    index: false,
    follow: false,
  },
}

export default function NestedLabNotFound() {
  return (
    <main
      className="space-y-4 py-8"
      {...{ [ERROR_BOUNDARY_ATTR]: ErrorBoundaryKind.NotFound }}
    >
      <DocumentErrorBoundaryMarker kind={ErrorBoundaryKind.NotFound} />
      <h1 className="text-3xl font-semibold tracking-tight">Nested lab not found</h1>
      <p className="text-ink/75">Rendered by lab/nested/not-found.tsx</p>
      <Link href="/lab" data-testid="not-found-home" className="text-sm text-accent underline-offset-4 hover:underline">
        Back to lab
      </Link>
    </main>
  )
}
