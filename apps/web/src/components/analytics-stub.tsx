import Script from 'next/script'
import { GA4_MEASUREMENT_ID } from '@/src/lib/site'

export function AnalyticsStub() {
  return (
    <>
      <Script
        id="ga4-stub"
        strategy="afterInteractive"
        data-analytics="ga4-stub"
        dangerouslySetInnerHTML={{
          __html: `
window.dataLayer = window.dataLayer || [];
window.gtag = function gtag(){window.dataLayer.push(arguments);};
window.gtag('js', new Date());
window.gtag('config', '${GA4_MEASUREMENT_ID}', { send_page_view: false });
window.__analyticsStub = { ga4: '${GA4_MEASUREMENT_ID}', ecommercePixel: true };
          `.trim(),
        }}
      />
      <Script
        id="ecommerce-pixel-stub"
        strategy="afterInteractive"
        data-analytics="ecommerce-pixel-stub"
        dangerouslySetInnerHTML={{
          __html: 'window.__ecommercePixelLoaded = true;',
        }}
      />
    </>
  )
}
