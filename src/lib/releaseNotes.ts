import { invoke, isTauri } from '@tauri-apps/api/core'

export function releaseNotesUrl(version: string): string {
  return `https://github.com/hemanshulabs/sidenote/releases/tag/v${version}`
}

export async function openReleaseNotes(
  version: string,
  deps: {
    isDesktop?: () => boolean
    invokeOpen?: (version: string) => Promise<unknown>
    openExternal?: (url: string, target: string, features: string) => unknown
  } = {},
): Promise<void> {
  const isDesktop = deps.isDesktop ?? isTauri
  if (isDesktop()) {
    const invokeOpen = deps.invokeOpen ?? ((v: string) => invoke('open_release', { version: v }))
    await invokeOpen(version)
    return
  }
  const openExternal = deps.openExternal ?? ((url, target, features) => window.open(url, target, features))
  openExternal(releaseNotesUrl(version), '_blank', 'noopener,noreferrer')
}
