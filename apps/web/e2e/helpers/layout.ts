import type { Page } from '@playwright/test'
import { expect } from '@playwright/test'

export async function expectShopShell(page: Page) {
  await expect(page.getByTestId('site-header')).toBeVisible()
  await expect(page.getByTestId('site-footer')).toBeVisible()
}

export async function expectNoShopShell(page: Page) {
  await expect(page.getByTestId('site-header')).toHaveCount(0)
  await expect(page.getByTestId('site-footer')).toHaveCount(0)
}

export async function expectLabNestedShell(page: Page) {
  await expect(page.getByTestId('lab-nested-shell')).toBeVisible()
}
