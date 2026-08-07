import { expect, test } from '@playwright/test'

test.describe('S9 analytics stubs', () => {
  test('shop happy path renders SiteScripts after footer', async ({ page }) => {
    await page.goto('/products/1')
    await expect(page.getByTestId('site-scripts-debug-status')).toHaveText('RENDERED')
    await expect(page.getByTestId('site-scripts-debug-reason')).toContainText('happy-path')
    await expect(page.locator('script#ga4-stub')).toHaveAttribute('data-analytics', 'ga4-stub')
    await expect(page.locator('script#ecommerce-pixel-stub')).toHaveAttribute(
      'data-analytics',
      'ecommerce-pixel-stub',
    )
  })

  test('product not-found suppresses SiteScripts with debug window', async ({ page }) => {
    await page.goto('/products/999')
    await expect(page.getByTestId('site-scripts-suppress')).toHaveAttribute(
      'data-site-scripts-suppress',
      'not-found',
    )
    await expect(page.getByTestId('site-scripts-debug-status')).toHaveText('SUPPRESSED')
    await expect(page.getByTestId('site-scripts-debug-reason')).toContainText('not-found')
    await expect(page.locator('script#ga4-stub')).toHaveCount(0)
    await expect(page.locator('script#ecommerce-pixel-stub')).toHaveCount(0)
  })

  test('product segment error suppresses SiteScripts with debug window', async ({ page }) => {
    await page.goto('/products/boom')
    await expect(page.getByTestId('site-scripts-suppress')).toHaveAttribute(
      'data-site-scripts-suppress',
      'error',
    )
    await expect(page.getByTestId('site-scripts-debug-status')).toHaveText('SUPPRESSED')
    await expect(page.getByTestId('site-scripts-debug-reason')).toContainText('error')
    await expect(page.locator('script#ga4-stub')).toHaveCount(0)
  })

  test('lab page error skips shop SiteScripts tree', async ({ page }) => {
    await page.goto('/lab/nested/boom')
    await expect(page.getByTestId('site-scripts-debug')).toHaveCount(0)
    await expect(page.locator('script#ga4-stub')).toHaveCount(0)
  })

  test('lab layout error skips shop SiteScripts tree', async ({ page }) => {
    await page.goto('/lab/error-layout')
    await expect(page.getByTestId('site-scripts-debug')).toHaveCount(0)
    await expect(page.locator('script#ga4-stub')).toHaveCount(0)
  })

  test('unmatched global-not-found skips shop SiteScripts tree', async ({ page }) => {
    await page.goto('/this-does-not-exist')
    await expect(page.getByTestId('site-scripts-debug')).toHaveCount(0)
    await expect(page.locator('script#ga4-stub')).toHaveCount(0)
  })
})
