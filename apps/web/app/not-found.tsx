import type { Metadata } from 'next'
import Link from 'next/link'
import { DocumentErrorBoundaryMarker } from '@/src/components/document-error-boundary-marker'
import { ERROR_BOUNDARY_ATTR, ErrorBoundaryKind } from '@/src/lib/error-boundary'

export const metadata: Metadata = {
  title: 'Not found',
  description: 'The requested page could not be found.',
  robots: {
    index: false,
    follow: false,
  },
}

export default function NotFoundPage() {
  return (
    <main
      className="mx-auto flex max-w-3xl flex-col gap-4 px-6 py-16"
      {...{ [ERROR_BOUNDARY_ATTR]: ErrorBoundaryKind.NotFound }}
    >
      <DocumentErrorBoundaryMarker kind={ErrorBoundaryKind.NotFound} />
      <h1 className="text-3xl font-semibold tracking-tight">Page not found</h1>
      <p className="text-ink/75">
        This URL does not match a route, or a segment called notFound().
      </p>
      <Link
        href="/"
        data-testid="not-found-home"
        className="w-fit text-sm text-accent underline-offset-4 hover:underline"
      >
        Return home
      </Link>
    </main>
  )
}
