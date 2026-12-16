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
  await expect(button('Local AI')).toHaveAttribute('aria-pressed', 'false')
  await expect(button('Cloud AI')).toHaveAttribute('aria-pressed', 'false')
  await expect(button('Activate')).toBeDisabled()
  await button('Local AI').click()
  await expect(page.getByText(/Until Local AI/)).toBeVisible()
  await button('Cloud AI').click()
  await expect(page.getByText(/Set up Groq in Preferences/)).toBeVisible()
  await expect(button('Activate')).toBeDisabled()
  await button('Local AI').click()
  phase = 'ready'
  await expect(page.getByText('Questions and answers stay on this device.')).toBeVisible()
  await expect(button('Activate')).toBeEnabled()
  await page.keyboard.press('Escape')
  await button('Preferences').click()
  await expect(button('Models & API keys')).toBeVisible()
  await expect(page.getByText('Local models ready')).toHaveCount(0)
  await expect(page.getByText(/English transcription ready/)).toHaveCount(0)
})
