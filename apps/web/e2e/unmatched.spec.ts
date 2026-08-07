import { expect, test } from '@playwright/test'
import { expectShopShell } from './helpers/layout'
import { getTitle } from './helpers/seo'

test.describe('S3 unmatched / S10 global-not-found behavior', () => {
  test('unmatched url renders global-not-found in next 16.3', async ({ page }) => {
    const response = await page.goto('/this-does-not-exist')
    expect(response?.status()).toBe(404)
    await expect(page.getByRole('heading', { name: 'Global not found' })).toBeVisible()
    expect(await getTitle(page)).toMatch(/Global not found/i)
    await expect(page.getByTestId('not-found-home')).toBeVisible()
    await expect(page.locator('html')).toHaveAttribute('data-error-boundary', 'global-not-found')
  })

  test('global-not-found home CTA hard-navigates to shop welcome', async ({ page }) => {
    await page.goto('/this-does-not-exist')
    await page.getByTestId('not-found-home').click()
    await expect(page).toHaveURL('/')
    await expectShopShell(page)
    await expect(page.getByRole('heading', { name: 'Quiet goods for daily rituals' })).toBeVisible()
    expect(await getTitle(page)).toMatch(/Welcome \| Next Router Lab|Next Router Lab/)
    await expect(page.locator('html')).not.toHaveAttribute('data-error-boundary')
  })
})
