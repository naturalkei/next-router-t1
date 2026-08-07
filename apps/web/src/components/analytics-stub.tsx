'use client'

import { useLayoutEffect } from 'react'
import { GA4_MEASUREMENT_ID } from '@/src/lib/site'

const GA4_STUB_ID = 'ga4-stub'
const PIXEL_STUB_ID = 'ecommerce-pixel-stub'

function upsertInlineScript(id: string, analytics: string, source: string) {
  document.getElementById(id)?.remove()
  const script = document.createElement('script')
  script.id = id
  script.setAttribute('data-analytics', analytics)
  script.text = source
  document.body.appendChild(script)
  return script
}

export function AnalyticsStub() {
  useLayoutEffect(() => {
    const ga4 = upsertInlineScript(
      GA4_STUB_ID,
      'ga4-stub',
      `
window.dataLayer = window.dataLayer || [];
window.gtag = function gtag(){window.dataLayer.push(arguments);};
window.gtag('js', new Date());
window.gtag('config', '${GA4_MEASUREMENT_ID}', { send_page_view: false });
window.__analyticsStub = { ga4: '${GA4_MEASUREMENT_ID}', ecommercePixel: true };
      `.trim(),
    )
    const pixel = upsertInlineScript(
      PIXEL_STUB_ID,
      'ecommerce-pixel-stub',
      'window.__ecommercePixelLoaded = true;',
    )

    return () => {
      ga4.remove()
      pixel.remove()
    }
  }, [])

  return null
}
