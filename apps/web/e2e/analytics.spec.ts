import { expect, test } from '@playwright/test'

test.describe('S9 analytics stubs', () => {
  test('normal product page loads analytics stubs', async ({ page }) => {
    await page.goto('/products/1')
    await expect(page.locator('script#ga4-stub')).toHaveAttribute('data-analytics', 'ga4-stub')
    await expect(page.locator('script#ecommerce-pixel-stub')).toHaveAttribute(
      'data-analytics',
      'ecommerce-pixel-stub',
    )
  })

  test('product not-found suppresses analytics stubs', async ({ page }) => {
    await page.goto('/products/999')
    await expect(page.locator('script#ga4-stub')).toHaveCount(0)
    await expect(page.locator('script#ecommerce-pixel-stub')).toHaveCount(0)
  })

  test('product segment error suppresses analytics stubs', async ({ page }) => {
    await page.goto('/products/boom')
    await expect(page.locator('script#ga4-stub')).toHaveCount(0)
    await expect(page.locator('script#ecommerce-pixel-stub')).toHaveCount(0)
  })

  test('lab page error suppresses analytics stubs', async ({ page }) => {
    await page.goto('/lab/nested/boom')
    await expect(page.locator('script#ga4-stub')).toHaveCount(0)
  })

  test('lab layout error suppresses analytics stubs', async ({ page }) => {
    await page.goto('/lab/error-layout')
    await expect(page.locator('script#ga4-stub')).toHaveCount(0)
  })
})
