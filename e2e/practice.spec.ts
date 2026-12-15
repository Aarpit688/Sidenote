import { test, expect } from '@playwright/test'

test('offline practice stays local and resets between questions', async ({ page, baseURL }) => {
  const externalRequests: string[] = []
  await page.route('**/*', route => {
    if (new URL(route.request().url()).origin === baseURL) return route.continue()
    externalRequests.push(route.request().resourceType())
    return route.abort()
  })
  await page.goto('/')
  const button = (name: string) => page.getByRole('button', { name })
  await button('Start practice').click()
  await button('Show sample').click()
  await expect(page.getByRole('heading', { name: 'Sample answer' })).toBeVisible()
  await button('Next question').click()
  await expect(page.getByText('Sample answer')).toHaveCount(0)
  await button('End practice').click()
  await button('How would you design a URL shortener?').click()
  await button('Finish practice').click()
  await expect(button('Start practice')).toBeVisible()
  expect(externalRequests).toEqual([])
})

test('about dialog is keyboard dismissible at the minimum desktop size', async ({ page }) => {
  await page.setViewportSize({ width: 760, height: 560 })
  await page.goto('/')
  await page.getByRole('button', { name: 'About Sidenote' }).click()
  await expect(page.getByText('Browser preview')).toBeVisible()
  await page.keyboard.press('Escape')
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(760)
})
