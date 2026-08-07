import { expect, test } from '@playwright/test'

test('home scaffold renders', async ({ page }) => {
  const response = await page.goto('/')
  expect(response?.ok()).toBeTruthy()
  await expect(page.getByRole('heading', { name: /App Router practice scaffold/i })).toBeVisible()
})
