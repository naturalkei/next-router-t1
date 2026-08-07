import type { Page } from '@playwright/test'
import { expect } from '@playwright/test'

export async function getTitle(page: Page) {
  return page.title()
}

export async function getMetaContent(page: Page, name: string) {
  return page.locator(`meta[name="${name}"]`).first().getAttribute('content')
}

export async function getOgContent(page: Page, property: string) {
  return page.locator(`meta[property="${property}"]`).first().getAttribute('content')
}

export async function getJsonLdTexts(page: Page) {
  return page.locator('script[type="application/ld+json"]').allTextContents()
}

export async function expectRobotsNoIndex(page: Page) {
  const robotsValues = await page.locator('meta[name="robots"]').evaluateAll((nodes) => (
    nodes.map((node) => node.getAttribute('content') ?? '')
  ))
  expect(robotsValues.some((value) => /noindex/i.test(value))).toBeTruthy()
}
