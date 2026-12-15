import { isTauri } from '@tauri-apps/api/core'
import { Bell, CircleUserRound, EyeOff, ListFilter, MoreHorizontal, ShieldCheck, User } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'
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

export function AccountPopover({
  onNavigate,
}: {
  onNavigate: (tab: 'privacy') => void
}) {
  const { open, setOpen, containerRef } = usePopover()

  return (
    <div ref={containerRef} className="relative">
      <Tooltip label="Workspace profile" side="bottom" disabled={open}>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Workspace profile"
          aria-expanded={open}
          aria-haspopup="dialog"
          onClick={() => setOpen((prev) => !prev)}
        >
          <CircleUserRound size={17} />
        </Button>
      </Tooltip>
      {open && (
        <div
          role="dialog"
          aria-label="Workspace profile"
          className="popover-surface fixed left-3 top-12 z-50 w-[min(92vw,310px)] overflow-hidden rounded-2xl md:absolute md:left-0 md:top-10"
        >
          <div className="flex items-center gap-3 p-4">
            <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-secondary text-foreground">
              <User size={18} />
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold">Candidate</p>
              <p className="truncate text-xs text-muted-foreground">Local workspace · No account</p>
            </div>
            <span className="rounded-md border bg-secondary px-2 py-0.5 text-[11px] font-medium text-muted-foreground">
              Offline
            </span>
          </div>

          <div className="border-t px-4 py-3">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-medium">Local meeting briefs</p>
                <p className="text-[11px] text-muted-foreground">{isTauri() ? 'Saved on this device' : 'Cleared on reload'}</p>
              </div>
              <span className="inline-flex items-center gap-1 rounded-lg bg-secondary px-2.5 py-1.5 text-[11px] font-medium">
                <EyeOff size={12} /> Safe mode
              </span>
            </div>
          </div>

          <div className="border-t p-1.5">
            <button
              type="button"
              onClick={() => {
                onNavigate('privacy')
                setOpen(false)
              }}
              className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-xs font-medium transition-colors hover:bg-[var(--bg-hover)]"
            >
              <ShieldCheck size={14} className="text-muted-foreground" />
              Privacy &amp; safety rules
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export function NotificationsPopover() {
  const { open, setOpen, containerRef } = usePopover()

  return (
    <div ref={containerRef} className="relative">
      <Tooltip label="Notifications" side="bottom" disabled={open}>
        <Button
          variant="ghost"
          size="icon"
          aria-label="Notifications"
          aria-expanded={open}
          aria-haspopup="dialog"
          onClick={() => setOpen((prev) => !prev)}
        >
          <Bell size={16} />
        </Button>
      </Tooltip>
      {open && (
        <div
          role="dialog"
          aria-label="Notifications"
          className={cn(
            'popover-surface fixed right-3 top-12 z-50 w-[min(92vw,340px)] rounded-2xl p-5 md:absolute md:right-0 md:top-10',
          )}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Notifications</h2>
            <div className="flex items-center gap-1 text-muted-foreground">
              <span className="rounded p-1"><ListFilter size={14} /></span>
              <span className="rounded p-1"><MoreHorizontal size={14} /></span>
            </div>
          </div>

          <div className="my-8 flex flex-col items-center text-center">
            <div className="mb-3 flex size-12 items-center justify-center rounded-full border bg-card text-muted-foreground">
              <Bell size={18} />
            </div>
            <p className="text-sm font-semibold">You&apos;re all caught up!</p>
            <p className="mt-1 max-w-[220px] text-xs leading-5 text-muted-foreground">
              Local capture alerts and preflight reminders will appear here.
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
