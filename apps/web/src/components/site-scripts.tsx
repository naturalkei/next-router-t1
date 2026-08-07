import { AnalyticsStub } from '@/src/components/analytics-stub'
import { JsonLd } from '@/src/components/json-ld'
import { buildOrganizationJsonLd } from '@/src/lib/json-ld'

// Page-only: layouts that wrap error/not-found would keep these on 404/500 (S9 / R7).
export function SiteScripts() {
  return (
    <>
      <JsonLd data={buildOrganizationJsonLd()} />
      <AnalyticsStub />
    </>
  )
}
