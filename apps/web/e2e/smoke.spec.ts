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
