'use client'

import { useEffect } from 'react'
import { ERROR_BOUNDARY_ATTR, ErrorBoundaryKind } from '@/src/lib/error-boundary'
import './globals.css'

type GlobalErrorProps = {
  error: Error & { digest?: string }
  retry: () => void
}

export default function GlobalError({ error, retry }: GlobalErrorProps) {
  useEffect(() => {
    console.error(error)
  }, [error])

  return (
    <html
      lang="ko"
      {...{ [ERROR_BOUNDARY_ATTR]: ErrorBoundaryKind.GlobalError }}
    >
      <body className="min-h-screen bg-paper font-sans text-ink antialiased">
        <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-4 px-6">
          <title>Application error | Next Router Lab</title>
          <h1 className="text-3xl font-semibold tracking-tight">Application error</h1>
          <p className="text-ink/75">
            A critical error escaped the root layout. Styles are loaded locally because this
            boundary replaces the document. global-error has been stable since Next.js 13.1.
          </p>
          {error.digest ? (
            <p className="text-sm text-ink/50">Digest: {error.digest}</p>
          ) : null}
          <button
            type="button"
            data-testid="error-retry"
            onClick={() => retry()}
            className="w-fit bg-accent px-4 py-2 text-sm font-medium text-paper"
          >
            Try again
          </button>
        </main>
      </body>
    </html>
  )
}
