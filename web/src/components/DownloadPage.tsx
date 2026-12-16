import { ArrowUpRight, ChevronDown, Download } from 'lucide-react'
import { releaseUrl } from '../data/sidenote'
import type { useRelease } from '../data/release'

const help = [
  ['How do I install Sidenote?', 'Open the installer and follow the Windows prompts. Setup downloads about 570 MB of local models plus runtime files. Keep your internet connection active until setup finishes.'],
  ['How do I upgrade from v0.3.0?', 'Run the latest installer once. Starting with v0.4.0, the desktop app checks for new releases and asks before installing a signed update. You can also check manually in About.'],
  ['Do I need an API key?', 'Local AI works without a key once setup finishes. For Cloud AI, add your own Groq key under Preferences, then Models & API keys. Groq limits and charges may apply.'],
]

export function DownloadPage({ release, failed, retry }: ReturnType<typeof useRelease>) {
  return (
    <div className="panel-enter mx-auto max-w-[620px] px-6 py-12 sm:py-20">
      <section className="text-center">
        <img src="/sidenote.svg" alt="" width="68" height="68" className="mx-auto mb-6" />
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-[42px] sm:leading-tight">Sidenote for Windows</h1>
        <p className="mt-3 text-sm text-muted">Windows 11 &middot; 64-bit &middot; No sign-up required</p>
        <div className="mt-8" aria-live="polite">
          {release ? <>
            <a href={release.download} className="inline-flex items-center justify-center gap-2.5 rounded-lg bg-primary px-6 py-3.5 text-base font-semibold text-primary-fg transition-colors hover:bg-primary-hover">
              <Download size={18} /> Download for Windows
            </a>
            <p className="mt-4 text-sm tabular-nums text-muted">{release.tag} &middot; {release.size} &middot; {release.date}</p>
            <div className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-[13px] font-medium">
              <a className="inline-flex items-center gap-1 hover:text-primary" href={release.notes} target="_blank" rel="noreferrer">Release notes <ArrowUpRight size={14} /></a>
              <a className="inline-flex items-center gap-1 hover:text-primary" href={release.checksum}>SHA-256 checksum <Download size={13} /></a>
            </div>
          </> : failed ? <div className="space-y-3 text-sm">
            <p>We couldn't load the latest installer.</p>
            <button className="mr-5 underline" onClick={retry}>Try again</button>
            <a className="font-semibold text-primary" href={releaseUrl + '/latest'}>Open GitHub Releases</a>
          </div> : <p className="py-5 text-sm text-muted">Checking the latest release...</p>}
        </div>
        <p className="mx-auto mt-6 max-w-md text-xs leading-5 text-muted">Windows may show an unknown publisher warning. Verify the unsigned installer against its SHA-256 checksum before running it.</p>
      </section>
      <section className="mt-12 border-t" aria-label="Installation help">
        {help.map(([title, body]) => <details key={title} className="group border-b">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 py-4 text-sm font-semibold text-foreground">
            {title}<ChevronDown size={16} className="shrink-0 text-muted transition-transform group-open:rotate-180" />
          </summary>
          <p className="pb-5 text-sm leading-6 text-muted">{body}</p>
        </details>)}
      </section>
    </div>
  )
}
