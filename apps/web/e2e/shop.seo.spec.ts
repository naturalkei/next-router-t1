import { expect, test } from '@playwright/test'
import { expectShopShell } from './helpers/layout'
import { getJsonLdTexts, getOgContent, getTitle } from './helpers/seo'

test.describe('S1 normal SEO', () => {
  test('home title template and organization/itemlist json-ld', async ({ page }) => {
    const response = await page.goto('/')
    expect(response?.ok()).toBeTruthy()
    await expectShopShell(page)
    expect(await getTitle(page)).toMatch(/Welcome \| Next Router Lab|Next Router Lab/)

    const jsonLd = await getJsonLdTexts(page)
    expect(jsonLd.some((item) => item.includes('Organization'))).toBeTruthy()
    expect(jsonLd.some((item) => item.includes('ItemList'))).toBeTruthy()
  })

  test('product detail metadata and product json-ld', async ({ page }) => {
    await page.goto('/products/1')
    expect(await getTitle(page)).toMatch(/Cedar Desk Lamp \| Next Router Lab/)
    expect(await getOgContent(page, 'og:title')).toMatch(/Cedar Desk Lamp/)

    const jsonLd = await getJsonLdTexts(page)
    expect(jsonLd.some((item) => item.includes('"@type":"Product"') || item.includes('"@type": "Product"'))).toBeTruthy()
  })

  test('robots and sitemap endpoints', async ({ request }) => {
    const robots = await request.get('/robots.txt')
    expect(robots.ok()).toBeTruthy()
    expect(await robots.text()).toContain('Sitemap:')

    const sitemap = await request.get('/sitemap.xml')
    expect(sitemap.ok()).toBeTruthy()
    expect(await sitemap.text()).toContain('/products/1')
  })
})
