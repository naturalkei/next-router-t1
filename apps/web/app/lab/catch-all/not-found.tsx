import type { Metadata } from 'next'
import Link from 'next/link'
import { DocumentErrorBoundaryMarker } from '@/src/components/document-error-boundary-marker'
import { ERROR_BOUNDARY_ATTR, ErrorBoundaryKind } from '@/src/lib/error-boundary'

export const metadata: Metadata = {
  title: 'Catch-all lab not found',
  description: 'Forced not-found via catch-all segment.',
  robots: {
    index: false,
    follow: false,
  },
}

export default function CatchAllNotFound() {
  return (
    <main
      className="mx-auto max-w-5xl space-y-4 px-6 py-16"
      {...{ [ERROR_BOUNDARY_ATTR]: ErrorBoundaryKind.NotFound }}
    >
      <DocumentErrorBoundaryMarker kind={ErrorBoundaryKind.NotFound} />
      <h1 className="text-3xl font-semibold tracking-tight">Catch-all not found</h1>
      <p className="text-ink/75">Matched by lab/catch-all/not-found.tsx</p>
      <Link href="/lab" data-testid="not-found-home" className="text-sm text-accent underline-offset-4 hover:underline">
        Back to lab
      </Link>
    </main>
  )
}
