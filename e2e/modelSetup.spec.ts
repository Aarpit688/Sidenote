import { test, expect } from '@playwright/test'

test('retry setup, show progress, then enable local AI in the open meeting', async ({ page }) => {
  let phase = 'offline'
  await page.exposeFunction('modelTest', (cmd: string) => {
    if (cmd === 'workspace_load') return { meetings: [], preferences: null }
    if (cmd === 'setup_models') phase = 'installing'
    if (cmd === 'model_status') return {
      speech: phase !== 'offline', answers: phase === 'ready', progress: 52, running: phase === 'installing',
    }
    return null
  })
  await page.addInitScript(() => {
    Object.assign(window, {
      isTauri: true,
      __TAURI_INTERNALS__: {
        metadata: { currentWindow: { label: 'main' } },
        transformCallback: () => 1,
        invoke: Reflect.get(window, 'modelTest'),
      },
      __TAURI_EVENT_PLUGIN_INTERNALS__: { unregisterListener: () => {} },
    })
  })
  await page.goto('/')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('Retry setup').click()
  await expect(page.getByText(/Current package 52%/)).toBeVisible()
  await button('New meeting').click()
  for (const [label, value] of Object.entries({
    'Job role': 'Analyst', 'Job description': 'Reporting', 'Required skills': 'SQL',
    'Required experience': 'Three years', 'Resume': 'Built reports.',
  })) await page.getByLabel(label, { exact: true }).fill(value)
  await button('Save meeting').click()
  const ai = page.getByRole('dialog').getByRole('checkbox')
  await expect(ai).toBeDisabled()
  phase = 'ready'
  await expect(ai).toBeChecked()
  await expect(ai).toBeEnabled()
  await ai.uncheck()
  await expect(ai).not.toBeChecked()
  await page.keyboard.press('Escape')
  await button('Preferences').click()
  await expect(page.getByText('Local models ready')).toBeVisible()
})
