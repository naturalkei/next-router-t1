import { expect, test } from '@playwright/test'

test('home scaffold renders shop shell', async ({ page }) => {
  const response = await page.goto('/')
  expect(response?.ok()).toBeTruthy()
  await expect(page.getByTestId('site-header')).toBeVisible()
  await expect(page.getByTestId('site-footer')).toBeVisible()
  await expect(page.getByRole('heading', { name: /Quiet goods for daily rituals/i })).toBeVisible()
})

test('product list and detail routes work', async ({ page }) => {
  await page.goto('/products')
  await expect(page.getByRole('heading', { name: 'Products' })).toBeVisible()
  await page.getByRole('link', { name: /Cedar Desk Lamp/i }).click()
  await expect(page.getByRole('heading', { name: 'Cedar Desk Lamp' })).toBeVisible()
})

test('seo baseline: title, json-ld, analytics stubs, robots and sitemap', async ({ page, request }) => {
  await page.goto('/products/1')
  await expect(page).toHaveTitle(/Cedar Desk Lamp \| Next Router Lab/)

  const jsonLd = page.locator('script[type="application/ld+json"]')
  await expect(jsonLd).toHaveCount(2)

  await expect(page.locator('script#ga4-stub')).toHaveAttribute('data-analytics', 'ga4-stub')
  await expect(page.locator('script#ecommerce-pixel-stub')).toHaveAttribute(
    'data-analytics',
    'ecommerce-pixel-stub',
  )

  const robots = await request.get('/robots.txt')
  expect(robots.ok()).toBeTruthy()
  expect(await robots.text()).toContain('Sitemap:')

  const sitemap = await request.get('/sitemap.xml')
  expect(sitemap.ok()).toBeTruthy()
  expect(await sitemap.text()).toContain('/products/1')
})

test('product not-found keeps shop shell', async ({ page }) => {
  const response = await page.goto('/products/999')
  expect(response?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Product not found' })).toBeVisible()
  await expect(page.getByTestId('site-header')).toBeVisible()
  await expect(page.getByTestId('not-found-home')).toBeVisible()
})

test('product page error shows nested error boundary', async ({ page }) => {
  await page.goto('/products/boom')
  await expect(page.getByRole('heading', { name: 'Product section error' })).toBeVisible()
  await expect(page.getByTestId('site-header')).toBeVisible()
  await expect(page.getByTestId('error-retry')).toBeVisible()
})

test('lab nested not-found and error boundaries', async ({ page }) => {
  await page.goto('/lab/nested/missing')
  await expect(page.getByRole('heading', { name: 'Nested lab not found' })).toBeVisible()
  await expect(page.getByTestId('lab-nested-shell')).toBeVisible()

  await page.goto('/lab/nested/boom')
  await expect(page.getByRole('heading', { name: 'Nested lab error' })).toBeVisible()
  await expect(page.getByTestId('lab-nested-shell')).toBeVisible()
})

test('lab catch-all forces segment not-found', async ({ page }) => {
  await page.goto('/lab/catch-all/any/path')
  await expect(page.getByRole('heading', { name: 'Catch-all not found' })).toBeVisible()
})
