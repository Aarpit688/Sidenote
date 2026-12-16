import { test, expect } from '@playwright/test'

test('Groq requires consent, uses all saved keys in order and falls back locally', async ({ page }) => {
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
          if (cmd === 'groq_slots') return [1, 3, 5]
          if (cmd === 'model_status') return { answers: false, speech: true, running: false, progress: null }
          if (cmd === 'plugin:window|inner_size') return { width: 1120, height: 760 }
          if (cmd === 'plugin:window|outer_position') return { x: 0, y: 0 }
          if (cmd === 'audio_status') return { phase: 'idle', level: 0 }
          if (cmd === 'cloud_answer') {
            document.documentElement.dataset.cloudCalls = String(++calls)
            if (calls > 1 || !args.consent || args.slots?.join() !== '1,3,5' ||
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
  await expect(button('Local AI')).toHaveAttribute('aria-pressed', 'false')
  await expect(button('Cloud AI')).toHaveAttribute('aria-pressed', 'false')
  await expect(button('Activate')).toBeDisabled()
  await button('Cloud AI').click()
  await expect(page.getByRole('dialog').getByRole('checkbox')).toHaveCount(0)
  await expect(page.getByText(/Allow Sidenote to send/)).toBeVisible()
  await button('Local AI').click()
  await expect(button('Allow & activate')).toHaveCount(0)
  await button('Cloud AI').click()
  await button('Allow & activate').click()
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
