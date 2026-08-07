import { expect, test } from '@playwright/test'
import { getTitle } from './helpers/seo'

test.describe('S3 unmatched / S10 global-not-found behavior', () => {
  test('unmatched url renders global-not-found in next 16.3', async ({ page }) => {
    const response = await page.goto('/this-does-not-exist')
    expect(response?.status()).toBe(404)
    // Research note: with app/global-not-found.tsx present, unmatched routes use it
    // even when experimental.globalNotFound is not explicitly enabled in this version.
    await expect(page.getByRole('heading', { name: 'Global not found' })).toBeVisible()
    expect(await getTitle(page)).toMatch(/Global not found/i)
    await expect(page.getByTestId('not-found-home')).toBeVisible()
  })
})
