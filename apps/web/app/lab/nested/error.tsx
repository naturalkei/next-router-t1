'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { DocumentErrorBoundaryMarker } from '@/src/components/document-error-boundary-marker'
import { ERROR_BOUNDARY_ATTR, ErrorBoundaryKind } from '@/src/lib/error-boundary'

type NestedLabErrorProps = {
  error: Error & { digest?: string }
  retry: () => void
}

export default function NestedLabError({ error, retry }: NestedLabErrorProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main
      className="space-y-4 py-8"
      {...{ [ERROR_BOUNDARY_ATTR]: ErrorBoundaryKind.Error }}
    >
      <DocumentErrorBoundaryMarker kind={ErrorBoundaryKind.Error} />
      <title>Nested lab error | Next Router Lab</title>
      <h1 className="text-3xl font-semibold tracking-tight">Nested lab error</h1>
      <p className="text-ink/75">Caught by lab/nested/error.tsx while preserving nested shell.</p>
      <button
        type="button"
        data-testid="error-retry"
        onClick={() => retry()}
        className="bg-accent px-4 py-2 text-sm font-medium text-paper"
      >
        Try again
      </button>
      <Link href="/lab" className="block text-sm text-accent underline-offset-4 hover:underline">
        Back to lab
      </Link>
    </main>
  )
}
