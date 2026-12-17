import { test, expect } from '@playwright/test'

test('automatic check, deliberate installation, recovery and Groq setup link', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('sidenote.whatsNewSeen', '0.4.0')
    Object.assign(window, {
      isTauri: true,
      __TAURI_EVENT_PLUGIN_INTERNALS__: { unregisterListener: () => {} },
      __TAURI_INTERNALS__: {
        metadata: { currentWindow: { label: 'main' } }, transformCallback: () => 1,
        invoke: async (cmd: string, args: { version?: string }) => {
          if (cmd === 'workspace_load') return { meetings: [], preferences: null }
          if (cmd === 'runtime_info') return { platform: 'windows', version: '0.4.0', audioCapture: false }
          if (cmd === 'open_release') document.documentElement.dataset.release = args.version
          if (cmd === 'check_update') return { published: '2026-12-01T12:00:00Z', available: true, latest: '0.5.0', configured: true }
          if (cmd === 'install_update') {
            document.documentElement.dataset.install = args.version
            throw Error('synthetic')
          }
          if (cmd === 'open_sponsor') document.documentElement.dataset.sponsor = 'opened'
          if (cmd === 'open_groq_keys') document.documentElement.dataset.groq = 'opened'
          if (cmd === 'groq_slots') return []
          return null
        },
      },
    })
  })
  await page.goto('/')
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  await expect(button('Update to v0.5.0')).toBeVisible()
  await button('Notifications').click()
  await expect(page.getByText('Sidenote v0.5.0')).toBeVisible()
  await expect(page.locator('time')).toHaveAttribute('datetime', '2026-12-01T12:00:00Z')
  await button('Release notes').click()
  await expect(page.locator('html')).toHaveAttribute('data-release', '0.5.0')
  await button('Review update').click()
  await expect(page.getByText(/Windows.*v0.4.0/)).toBeVisible()
  await expect(page.locator('html')).not.toHaveAttribute('data-install')
  await button('Update and restart').click()
  await expect(page.locator('html')).toHaveAttribute('data-install', '0.5.0')
  await expect(page.getByText(/Update failed/)).toBeVisible()
  await page.keyboard.press('Escape')
  await page.getByRole('link', { name: 'Sponsor' }).click()
  await expect(page.locator('html')).toHaveAttribute('data-sponsor', 'opened')
  await button('Preferences').click()
  await button('Models & API keys').click()
  const link = page.getByRole('link', { name: /Create a Groq API key/ })
  await expect(link).toHaveAttribute('href', 'https://console.groq.com/keys')
  await expect(link.getByText('https://console.groq.com/keys', { exact: true })).toBeVisible()
  await expect(link).not.toContainText('&nearr;')
  await link.click()
  await expect(page.locator('html')).toHaveAttribute('data-groq', 'opened')
})
