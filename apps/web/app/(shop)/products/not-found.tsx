import type { Metadata } from 'next'
import Link from 'next/link'
import { DocumentErrorBoundaryMarker } from '@/src/components/document-error-boundary-marker'
import { SuppressSiteScripts } from '@/src/components/suppress-site-scripts'
import { ERROR_BOUNDARY_ATTR, ErrorBoundaryKind } from '@/src/lib/error-boundary'

export const metadata: Metadata = {
  title: 'Product not found',
  description: 'The requested product does not exist in the dummy catalog.',
  robots: {
    index: false,
    follow: false,
  },
}

export default function ProductsNotFound() {
  return (
    <main
      className="mx-auto flex max-w-3xl flex-col gap-4 px-6 py-16"
      {...{ [ERROR_BOUNDARY_ATTR]: ErrorBoundaryKind.NotFound }}
    >
      <DocumentErrorBoundaryMarker kind={ErrorBoundaryKind.NotFound} />
      <SuppressSiteScripts reason="not-found" />
      <h1 className="text-3xl font-semibold tracking-tight">Product not found</h1>
      <p className="text-ink/75">
        No matching product id. Nested not-found keeps the shop shell layout.
        SiteScripts stays in the layout but is exception-handled (suppressed).
      </p>
      <Link
        href="/products"
        data-testid="not-found-home"
        className="w-fit text-sm text-accent underline-offset-4 hover:underline"
      >
        Browse products
      </Link>
    </main>
  )
}
