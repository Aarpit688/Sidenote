import { invoke, isTauri } from '@tauri-apps/api/core'
import { Bell, Heart, RefreshCw, ArrowUpRight, PackageCheck } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Button } from './ui/button'
import { Tooltip } from './ui/tooltip'

function usePopover(initial = false) {
  const [open, setOpen] = useState(initial)
  const containerRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!open) return
    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false)
      }
    }
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  return { open, setOpen, containerRef }
}

export function SponsorButton() {
  const [failed, setFailed] = useState(false)
  const url = 'https://github.com/sponsors/hemanshulabs'
  return (
    <div className="relative">
      <a href={url} target="_blank" rel="noopener noreferrer"
        className="inline-flex h-7 items-center gap-1.5 rounded-lg px-2 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground focus-visible:outline-primary"
        onClick={event => {
          if (!isTauri()) return
          event.preventDefault()
          setFailed(false)
          void invoke('open_sponsor').catch(() => setFailed(true))
        }}
        onBlur={() => setFailed(false)}>
        <Heart aria-hidden="true" size={15} className="text-rose-500" />
        Sponsor
      </a>
      {failed && <p role="alert" className="popover-surface absolute left-0 top-9 z-50 w-72 select-text rounded-lg p-3 text-xs">Open {url} in your browser.</p>}
    </div>
  )
}

export function NotificationsPopover({ release, runtime, phase, refresh, review }: {
  release?: { latest: string; available: boolean; published?: string }
  runtime: string
  phase: string
  refresh: () => void
  review: () => void
}) {
  const { open, setOpen, containerRef } = usePopover()
  const [linkError, setLinkError] = useState(false)
  const checking = phase === 'checking'
  const date = release?.published ? new Date(release.published) : null
  const available = release?.available
  return (
    <div ref={containerRef} className="relative">
      <Tooltip label="Notifications" side="bottom" disabled={open}>
        <Button variant="ghost" size="icon" className="relative" aria-label="Notifications"
          aria-expanded={open} aria-haspopup="dialog" onClick={() => setOpen(prev => !prev)}>
          <Bell size={16} />
          {available && <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-primary ring-2 ring-background" />}
        </Button>
      </Tooltip>
      {open && (
        <div role="dialog" aria-label="Notifications"
          className="popover-surface fixed right-3 top-12 z-50 w-[min(92vw,350px)] rounded-2xl md:absolute md:right-0 md:top-10">
          <div className="flex items-center justify-between border-b px-4 py-2.5">
            <h2 className="text-sm font-semibold">Notifications</h2>
            {isTauri() && <Button variant="ghost" size="icon" aria-label="Refresh notifications" disabled={checking} onClick={refresh}>
              <RefreshCw className={checking ? 'motion-safe:animate-spin' : ''} />
            </Button>}
          </div>
          {release && <div className="flex items-start gap-3 p-4">
            <img src="/sidenote.svg" width={36} height={36} alt="" />
            <div className="min-w-0 flex-1 space-y-1">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">Sidenote v{release.latest}</h3>
                {date && Number.isFinite(date.getTime()) && <time dateTime={release.published} className="text-xs text-muted-foreground">
                  {date.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                </time>}
              </div>
              <p className="text-xs leading-5 text-muted-foreground">{available ? 'Update available' : 'Latest release'} &middot; {runtime}</p>
              <div className="flex flex-wrap items-center gap-3 pt-2">
                {available && <Button size="sm" onClick={() => { setOpen(false); review() }}>Review update</Button>}
                <button className="inline-flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground"
                  onClick={() => {
                    setLinkError(false)
                    void invoke('open_release', { version: release.latest }).catch(() => setLinkError(true))
                  }}>Release notes <ArrowUpRight size={13} /></button>
              </div>
              {linkError && <p role="alert" className="text-xs">Could not open release notes.</p>}
            </div>
          </div>}
          {!release && phase !== 'failed' && <div className="flex flex-col items-center gap-2 px-4 py-8 text-sm text-muted-foreground">
            <PackageCheck size={22} />
            <p role="status">{isTauri() ? 'Checking for updates...' : 'No new notifications'}</p>
          </div>}
          {phase === 'failed' && <p role="status" className="px-4 pb-4 pt-3 text-xs text-muted-foreground">Could not refresh updates. Try again later.</p>}
        </div>
      )}
    </div>
  )
}
