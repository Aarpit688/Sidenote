import { test, expect } from '@playwright/test'

test('the overlay preserves code and safely renders mixed answer formats', async ({ page }) => {
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await page.goto('/')
  await page.getByRole('main').getByRole('button', { name: 'Audio sources' }).click()
  await button('Test overlay').click()
  const overlay = page.getByRole('main', { name: 'Meeting overlay' })
  const example = [
    'I would check the boundary first.',
    '```python', 'def check(x):', '    return x < 10', '```',
    '| Case | Result |', '| --- | --- |', '| 9 | True |', '| 10 | False |',
    '- Check **negative** values', '- Check zero', '',
    '1. Read the input', '2. Check the result',
    '<img src="/fake" onerror="alert(1)">',
  ].join('\n')
  await button('Edit answer').click()
  await page.getByRole('textbox', { name: 'Answer' }).fill(example)
  await button('Apply answer').click()
  await expect(overlay.locator('pre code')).toHaveJSProperty('textContent', 'def check(x):\n    return x < 10')
  await expect(overlay.getByRole('columnheader')).toHaveCount(2)
  await expect(overlay.getByRole('cell', { name: 'False' })).toBeAttached()
  await expect(overlay.locator('ul li')).toHaveCount(2)
  await expect(overlay.locator('ol li')).toHaveCount(2)
  await expect(overlay.locator('img')).toHaveCount(0)
  await expect(overlay.locator('strong')).toHaveText('negative')
  await button('Edit answer').click()
  await expect(page.getByRole('textbox', { name: 'Answer' })).toHaveValue(example)
})
