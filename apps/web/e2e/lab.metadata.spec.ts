import { expect, test } from '@playwright/test'
import { getTitle } from './helpers/seo'

test.describe('S8 metadata failure', () => {
  test('generateMetadata throw enters an error boundary', async ({ page }) => {
    await page.goto('/lab/metadata/broken')
    await expect(page.getByRole('heading', { name: /went wrong|error/i })).toBeVisible()
    expect(await getTitle(page)).toBeTruthy()
  })

  test('baseline lab metadata page works', async ({ page }) => {
    await page.goto('/lab/metadata')
    expect(await getTitle(page)).toMatch(/Lab metadata \| Next Router Lab/)
  })
})
