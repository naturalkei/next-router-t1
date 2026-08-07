import { GA4_MEASUREMENT_ID } from '@/src/lib/site'

export function AnalyticsStub() {
  return (
    <>
      <script
        id="ga4-stub"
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
      <script
        id="ecommerce-pixel-stub"
        data-analytics="ecommerce-pixel-stub"
        dangerouslySetInnerHTML={{
          __html: 'window.__ecommercePixelLoaded = true;',
        }}
      />
    </>
  )
}
