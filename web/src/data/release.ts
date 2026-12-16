import { useEffect, useState } from 'react'
import { releaseUrl } from './sidenote'

type Asset = { name: string; size: number; state: string; browser_download_url: string }
type Release = { tag_name: string; draft: boolean; prerelease: boolean; published_at: string; assets: Asset[] }

async function latest(signal: AbortSignal) {
  const response = await fetch('https://api.github.com/repos/hemanshulabs/sidenote/releases/latest', {
    signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-cache',
  })
  if (!response.ok) throw Error()
  const data: Release = await response.json()
  const tag = data.tag_name
  const date = new Date(data.published_at)
  if (data.draft || data.prerelease || !/^v\d+\.\d+\.\d+$/.test(tag) || !Number.isFinite(date.getTime())) throw Error()
  const file = 'Sidenote_' + tag.slice(1) + '_x64-setup.exe'
  function asset(name: string) {
    const url = releaseUrl + '/download/' + tag + '/' + name
    const item = data.assets.find(a => a.name === name && a.browser_download_url === url && a.state === 'uploaded')
    if (!item || !Number.isSafeInteger(item.size) || item.size <= 0) throw Error()
    return item
  }
  const installer = asset(file)
  return {
    tag, date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'UTC' }),
    size: (installer.size / 1_048_576).toFixed(2) + ' MiB',
    download: installer.browser_download_url, checksum: asset(file + '.sha256').browser_download_url,
    notes: releaseUrl + '/tag/' + tag,
  }
}

export function useRelease() {
  const [release, setRelease] = useState<Awaited<ReturnType<typeof latest>>>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 12000)
    let active = true
    void latest(controller.signal).then(value => {
      if (active) setRelease(value)
    }).catch(() => {
      if (active) { setRelease(undefined); setFailed(true) }
    }).finally(() => clearTimeout(timeout))
    const timer = setInterval(() => setAttempt(n => n + 1), 30 * 60 * 1000)
    return () => { active = false; clearTimeout(timeout); clearInterval(timer); controller.abort() }
  }, [attempt])
  return { release, failed, retry: () => { setFailed(false); setAttempt(n => n + 1) } }
}
