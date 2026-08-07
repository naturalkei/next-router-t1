import { expect, test } from '@playwright/test'
import { expectLabNestedShell, expectShopShell } from './helpers/layout'

test.describe('S4 / S5 error boundaries', () => {
  test('S4 nested page error keeps nested shell', async ({ page }) => {
    await page.goto('/lab/nested/boom')
    await expect(page.getByRole('heading', { name: 'Nested lab error' })).toBeVisible()
    await expectLabNestedShell(page)
    await expect(page.getByTestId('error-retry')).toBeVisible()
  })

  test('S4 product boom keeps shop shell', async ({ page }) => {
    await page.goto('/products/boom')
    await expect(page.getByRole('heading', { name: 'Product section error' })).toBeVisible()
    await expectShopShell(page)
    await expect(page.locator('html')).toHaveAttribute('data-error-boundary', 'error')
  })

  test('S5 layout error bubbles to root error UI', async ({ page }) => {
    await page.goto('/lab/error-layout')
    await expect(page.getByRole('heading', { name: 'Something went wrong' })).toBeVisible()
    await expect(page.getByTestId('error-retry')).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('data-error-boundary', 'error')
  })
})
