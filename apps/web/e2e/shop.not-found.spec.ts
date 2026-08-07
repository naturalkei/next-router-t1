import { expect, test } from '@playwright/test'
import { expectShopShell } from './helpers/layout'
import { expectRobotsNoIndex, getTitle } from './helpers/seo'

test.describe('S2 product 404', () => {
  test('missing product keeps shop shell and sets noindex metadata', async ({ page }) => {
    const response = await page.goto('/products/999')
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { name: 'Product not found' })).toBeVisible()
    await expectShopShell(page)
    await expect(page.getByTestId('not-found-home')).toBeVisible()
    expect(await getTitle(page)).toMatch(/Product not found/i)
    await expectRobotsNoIndex(page)
    await expect(page.locator('html')).toHaveAttribute('data-error-boundary', 'not-found')
    await expect(page.getByTestId('error-boundary-marker')).toHaveAttribute(
      'data-error-boundary',
      'not-found',
    )
  })
})
