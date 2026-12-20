import { describe, expect, it, vi } from 'vitest'
import { openReleaseNotes, releaseNotesUrl } from './releaseNotes'

describe('openReleaseNotes', () => {
  it('opens the GitHub release tag in a new tab outside Tauri', async () => {
    const invokeOpen = vi.fn().mockResolvedValue(undefined)
    const openExternal = vi.fn()

    await openReleaseNotes('0.5.1', {
      isDesktop: () => false,
      invokeOpen,
      openExternal,
    })

    expect(invokeOpen).not.toHaveBeenCalled()
    expect(openExternal).toHaveBeenCalledWith(
      releaseNotesUrl('0.5.1'),
      '_blank',
      'noopener,noreferrer',
    )
    expect(releaseNotesUrl('0.5.1')).toBe(
      'https://github.com/hemanshulabs/sidenote/releases/tag/v0.5.1',
    )
  })

  it('invokes open_release through Tauri on desktop', async () => {
    const invokeOpen = vi.fn().mockResolvedValue(undefined)
    const openExternal = vi.fn()

    await openReleaseNotes('0.5.1', {
      isDesktop: () => true,
      invokeOpen,
      openExternal,
    })

    expect(invokeOpen).toHaveBeenCalledWith('0.5.1')
    expect(openExternal).not.toHaveBeenCalled()
  })

  it('propagates Tauri invocation failure so the alert error state is shown', async () => {
    const invokeOpen = vi.fn().mockRejectedValue(new Error('tauri failed'))

    await expect(
      openReleaseNotes('0.5.1', {
        isDesktop: () => true,
        invokeOpen,
      }),
    ).rejects.toThrow('tauri failed')
  })
})
