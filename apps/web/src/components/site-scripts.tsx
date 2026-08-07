'use client'

import { useLayoutEffect, useState } from 'react'
import { AnalyticsStub } from '@/src/components/analytics-stub'
import { ERROR_BOUNDARY_ATTR } from '@/src/lib/error-boundary'
import { buildOrganizationJsonLd } from '@/src/lib/json-ld'

const ORG_JSON_LD_ID = 'organization-json-ld'

function OrganizationJsonLdStub() {
  useLayoutEffect(() => {
    document.getElementById(ORG_JSON_LD_ID)?.remove()
    const script = document.createElement('script')
    script.id = ORG_JSON_LD_ID
    script.type = 'application/ld+json'
    script.text = JSON.stringify(buildOrganizationJsonLd())
    document.body.appendChild(script)

    return () => {
      script.remove()
    }
  }, [])

  return null
}

function readErrorBoundaryKind() {
  return document.documentElement.getAttribute(ERROR_BOUNDARY_ATTR)
}

/**
 * Shop analytics + Organization JSON-LD (after footer).
 * Skips mounting when `html[data-error-boundary]` is set (segment error/not-found
 * markers, or any future ancestor/document signal). Global error/not-found skip
 * the shop layout entirely, so this tree is absent there.
 */
export function SiteScripts() {
  const [gateReady, setGateReady] = useState(false)
  const [boundaryKind, setBoundaryKind] = useState<string | null>(null)

  useLayoutEffect(() => {
    setGateReady(true)
    const html = document.documentElement
    const sync = () => {
      setBoundaryKind(readErrorBoundaryKind())
    }
    sync()

    const observer = new MutationObserver(sync)
    observer.observe(html, {
      attributes: true,
      attributeFilter: [ERROR_BOUNDARY_ATTR],
    })

    return () => {
      observer.disconnect()
    }
  }, [])

  const suppressed = boundaryKind != null
  const scriptsMounted = gateReady && !suppressed
  const status = suppressed ? 'suppressed' : 'rendered'
  const statusLabel = suppressed ? 'SUPPRESSED' : 'RENDERED'
  const reasonLabel = suppressed
    ? `data-error-boundary=${boundaryKind}`
    : 'happy-path (shop layout)'

  return (
    <div data-testid="site-scripts-root" data-site-scripts-status={status}>
      {scriptsMounted
        ? (
            <>
              <OrganizationJsonLdStub />
              <AnalyticsStub />
            </>
          )
        : null}

      <aside
        data-testid="site-scripts-debug"
        data-site-scripts-status={status}
        aria-live="polite"
        className="fixed bottom-4 right-4 z-50 w-[min(100%-2rem,20rem)] border border-ink/20 bg-ink px-4 py-3 font-mono text-xs text-paper shadow-lg"
      >
        <p className="mb-2 text-[10px] uppercase tracking-[0.18em] text-paper/55">
          SiteScripts debug
        </p>
        <p>
          <span className="text-paper/55">status</span>
          {' '}
          <span
            data-testid="site-scripts-debug-status"
            className={suppressed ? 'text-[#f0c674]' : 'text-[#b5bd68]'}
          >
            {statusLabel}
          </span>
        </p>
        <p className="mt-1 text-paper/80">
          <span className="text-paper/55">reason</span>
          {' '}
          <span data-testid="site-scripts-debug-reason">{reasonLabel}</span>
        </p>
        <p className="mt-1 text-paper/80">
          <span className="text-paper/55">scripts</span>
          {' '}
          <span data-testid="site-scripts-debug-scripts">
            {scriptsMounted ? 'org JSON-LD + analytics mounted' : 'org JSON-LD + analytics skipped'}
          </span>
        </p>
      </aside>
    </div>
  )
}
