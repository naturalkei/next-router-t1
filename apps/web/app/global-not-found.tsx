import type { Metadata } from 'next'
import { ERROR_BOUNDARY_ATTR, ErrorBoundaryKind } from '@/src/lib/error-boundary'
import './globals.css'

export const metadata: Metadata = {
  title: 'Global not found',
  description: 'Unmatched route handled by global-not-found (experimental in Next.js 16).',
  robots: {
    index: false,
    follow: false,
  },
}

export default function GlobalNotFound() {
  return (
    <html
      lang="ko"
      {...{ [ERROR_BOUNDARY_ATTR]: ErrorBoundaryKind.GlobalNotFound }}
    >
      <body className="min-h-screen bg-paper font-sans text-ink antialiased">
        <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-4 px-6">
          <h1 className="text-3xl font-semibold tracking-tight">Global not found</h1>
          <p className="text-ink/75">
            global-not-found remains experimental in Next.js 16 (enable via
            experimental.globalNotFound). Bypasses normal layouts and owns this document.
            Soft client navigation from this surface is unreliable — home uses a hard link.
          </p>
          <a
            href="/"
            data-testid="not-found-home"
            className="w-fit text-accent underline-offset-4 hover:underline"
          >
            Return home
          </a>
        </main>
      </body>
    </html>
  )
}
