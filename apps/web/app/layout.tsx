import type { Metadata } from 'next'
import type { ReactNode } from 'react'
import { AnalyticsStub } from '@/src/components/analytics-stub'
import { JsonLd } from '@/src/components/json-ld'
import { buildOrganizationJsonLd } from '@/src/lib/json-ld'
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '@/src/lib/site'
import './globals.css'

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  openGraph: {
    type: 'website',
    locale: 'ko_KR',
    siteName: SITE_NAME,
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    url: SITE_URL,
  },
  twitter: {
    card: 'summary_large_image',
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
  },
}

type RootLayoutProps = {
  children: ReactNode
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="ko">
      <body className="min-h-screen bg-paper font-sans text-ink antialiased">
        <JsonLd data={buildOrganizationJsonLd()} />
        <AnalyticsStub />
        {children}
      </body>
    </html>
  )
}
