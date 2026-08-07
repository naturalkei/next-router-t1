import { expect, test } from '@playwright/test'
import { expectLabNestedShell } from './helpers/layout'
import { expectRobotsNoIndex, getTitle } from './helpers/seo'

test.describe('S6 / S7 lab not-found', () => {
  test('S6 nested not-found keeps shell; metadata override is version-sensitive', async ({ page }) => {
    await page.goto('/lab/nested/missing')
    await expect(page.getByRole('heading', { name: 'Nested lab not found' })).toBeVisible()
    await expectLabNestedShell(page)
    await expectRobotsNoIndex(page)

    // Research note (R3): nested not-found metadata title may not replace parent title
    // when notFound() is thrown from a child page. Capture actual title for research docs.
    const title = await getTitle(page)
    expect(title.length).toBeGreaterThan(0)
  })

  test('S7 catch-all forces segment not-found UI', async ({ page }) => {
    await page.goto('/lab/catch-all/any/path')
    await expect(page.getByRole('heading', { name: 'Catch-all not found' })).toBeVisible()
    const title = await getTitle(page)
    expect(title.length).toBeGreaterThan(0)
  })
})
