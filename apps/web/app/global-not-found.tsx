import type { Metadata } from 'next'
import './globals.css'

export const metadata: Metadata = {
  title: 'Global not found',
  description: 'Unmatched route handled by global-not-found (experimental).',
  robots: {
    index: false,
    follow: false,
  },
}

export default function GlobalNotFound() {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-paper font-sans text-ink antialiased">
        <main className="mx-auto flex min-h-screen max-w-3xl flex-col justify-center gap-4 px-6">
          <h1 className="text-3xl font-semibold tracking-tight">Global not found</h1>
          <p className="text-ink/75">
            Enabled only when experimental.globalNotFound is true. Bypasses normal layouts.
            Soft client navigation from this document is unreliable — home uses a hard link.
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
