'use client'

import Link from 'next/link'
import { useEffect } from 'react'
import { DocumentErrorBoundaryMarker } from '@/src/components/document-error-boundary-marker'
import { SuppressSiteScripts } from '@/src/components/suppress-site-scripts'
import { ERROR_BOUNDARY_ATTR, ErrorBoundaryKind } from '@/src/lib/error-boundary'

type ProductsErrorProps = {
  error: Error & { digest?: string }
  retry: () => void
}

export default function ProductsError({ error, retry }: ProductsErrorProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <main
      className="mx-auto flex max-w-3xl flex-col gap-4 px-6 py-16"
      {...{ [ERROR_BOUNDARY_ATTR]: ErrorBoundaryKind.Error }}
    >
      <DocumentErrorBoundaryMarker kind={ErrorBoundaryKind.Error} />
      <SuppressSiteScripts reason="error" />
      <title>Product error | Next Router Lab</title>
      <h1 className="text-3xl font-semibold tracking-tight">Product section error</h1>
      <p className="text-ink/75">
        The products segment hit an error boundary. Shop chrome should still be visible.
        SiteScripts stays in the layout but is exception-handled (suppressed).
      </p>
      {error.digest ? (
        <p className="text-sm text-ink/50">Digest: {error.digest}</p>
      ) : null}
      <div className="flex gap-3">
        <button
          type="button"
          data-testid="error-retry"
          onClick={() => retry()}
          className="bg-accent px-4 py-2 text-sm font-medium text-paper"
        >
          Try again
        </button>
        <Link href="/products" className="px-4 py-2 text-sm text-accent underline-offset-4 hover:underline">
          Back to products
        </Link>
      </div>
    </main>
  )
}
