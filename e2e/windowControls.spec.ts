import { expect, test } from '@playwright/test'

test('window controls remain usable when a native action rejects', async ({ page }) => {
  const commands = new Map([
    ['Minimize window', 'plugin:window|minimize'],
    ['Maximize window', 'plugin:window|toggle_maximize'],
    ['Close window', 'plugin:window|close'],
  ])
  const attempts = new Map<string, number>()
  const errors: string[] = []
  page.on('pageerror', error => errors.push(error.message))

  await page.exposeFunction('mockWindowInvoke', (command: string) => {
    if (command === 'workspace_load') return { meetings: [], preferences: null }
    if (command === 'plugin:window|is_maximized') return false
    if ([...commands.values()].includes(command)) {
      const count = (attempts.get(command) ?? 0) + 1
      attempts.set(command, count)
      if (count === 1) throw new Error('Window action unavailable: ' + command)
    }
    return null
  })
  await page.addInitScript(() => {
    Object.assign(window, {
      isTauri: true,
      __TAURI_INTERNALS__: {
        metadata: { currentWindow: { label: 'main' } },
        transformCallback: () => 1,
        invoke: Reflect.get(window, 'mockWindowInvoke'),
      },
      __TAURI_EVENT_PLUGIN_INTERNALS__: { unregisterListener: () => {} },
    })
  })
  await page.goto('/')
  for (const [name, command] of commands) {
    const button = page.getByRole('button', { name, exact: true })
    await button.click()
    await button.click()
    await expect.poll(() => attempts.get(command)).toBe(2)
  }
  expect(errors).toEqual([])
})
