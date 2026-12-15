import { test, expect } from '@playwright/test'

test('Groq requires consent, sends selected keys in order and falls back locally', async ({ page }) => {
  await page.addInitScript(() => {
    let calls = 0
    Object.assign(window, {
      isTauri: true,
      __TAURI_EVENT_PLUGIN_INTERNALS__: { unregisterListener: () => {} },
      __TAURI_INTERNALS__: {
        metadata: { currentWindow: { label: 'main' } },
        transformCallback: () => 1,
        invoke: async (cmd: string, args: { consent?: boolean; slots?: number[]; prompt?: unknown }) => {
          if (cmd === 'workspace_load') return { meetings: [], preferences: null }
          if (cmd === 'groq_slots') return [1, 2]
          if (cmd === 'model_status') return { answers: false, speech: true, running: false, progress: null }
          if (cmd === 'plugin:window|inner_size') return { width: 1120, height: 760 }
          if (cmd === 'plugin:window|outer_position') return { x: 0, y: 0 }
          if (cmd === 'audio_status') return { phase: 'idle', level: 0 }
          if (cmd === 'cloud_answer') {
            document.documentElement.dataset.cloudCalls = String(++calls)
            if (calls > 1 || !args.consent || args.slots?.join() !== '2,1' ||
              JSON.stringify(args.prompt) !== JSON.stringify({ question: 'SQL?', candidateFacts: ['Built SQL reports.'] })) throw Error('synthetic')
            return 'Synthetic suggestion.'
          }
          if (cmd === 'generate_answer') throw Error('synthetic')
          return null
        },
      },
    })
  })
  await page.goto('/')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await button('New meeting').click()
  for (const [label, value] of Object.entries({
    'Job role': 'Engineer', 'Job description': 'Build products', 'Required skills': 'SQL',
    'Required experience': 'Two years', 'Resume': 'Built SQL reports.\nLed onboarding.',
  })) await page.getByLabel(label, { exact: true }).fill(value)
  await button('Save meeting').click()
  const provider = page.getByRole('combobox')
  await expect(provider).toHaveValue('local')
  await provider.selectOption('cloud')
  await page.getByLabel(/Key 2/).check()
  await page.getByLabel(/Key 1/).check()
  await expect(button('Activate')).toBeDisabled()
  await page.getByLabel(/I have permission/).check()
  await button('Activate').click()
  await expect(button('Edit question')).toBeVisible()
  await expect(page.locator('html')).not.toHaveAttribute('data-cloud-calls')
  for (const question of ['SQL?', 'Other?']) {
    await button('Edit question').click()
    await page.getByRole('textbox', { name: 'Question' }).fill(question)
    await button('Apply question').click()
    await expect(page.getByText(question === 'SQL?' ? 'Synthetic suggestion.' : 'Resume only')).toBeVisible()
  }
  await expect(page.locator('html')).toHaveAttribute('data-cloud-calls', '2')
})
