import { invoke, isTauri } from '@tauri-apps/api/core'
import {
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Circle,
  FileText,
  Headphones,
  Layers,
  MicOff,
  Plus,
  Search,
  Settings2,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { APP_VERSION, getRuntimeInfo } from '@/lib/runtime'
import { useMeetings, type Meeting } from '@/features/meetings/meetings'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { FeedbackDialog } from './FeedbackDialog'
import { RELEASE_HIGHLIGHTS } from '@/lib/whatsNew'
import { Tooltip } from './ui/tooltip'

export type NavTab = 'home' | 'meetings' | 'shortcuts' | 'privacy' | 'preferences'

type NavItem = {
  id: NavTab
  label: string
  shortcut: string
  icon: LucideIcon
}

const topNav: NavItem[] = [
  { id: 'home', label: 'Meetings', shortcut: 'Ctrl+1', icon: CalendarDays },
  { id: 'meetings', label: 'Audio sources', shortcut: 'Ctrl+2', icon: Headphones },
]

const workspaceNav: NavItem[] = [
  { id: 'shortcuts', label: 'Shortcuts', shortcut: 'Ctrl+3', icon: SlidersHorizontal },
  { id: 'privacy', label: 'Privacy & safety', shortcut: 'Ctrl+4', icon: ShieldCheck },
  { id: 'preferences', label: 'Preferences', shortcut: 'Ctrl+5', icon: Settings2 },
]

export type ChecklistState = {
  privacyReviewed: boolean
  audioTested: boolean
  shareVerified: boolean
}

function BrandMark() {
  return (
    <img
      src="/sidenote.svg"
      alt=""
      width={24}
      height={24}
      className="size-6 shrink-0"
    />
  )
}

export function Sidebar({
  open,
  activeTab,
  checklist,
  onSelect,
  onCloseMobile,
  onRecent,
  onNewMeeting,
  onOpenHighlights,
}: {
  open: boolean
  activeTab: NavTab
  checklist: ChecklistState
  onSelect: (tab: NavTab) => void
  onRecent: (meeting: Meeting) => void
  onNewMeeting: () => void
  onOpenHighlights: (slide: number) => void
  onCloseMobile: () => void
}) {
  const meetings = useMeetings(state => state.meetings)
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [tipsOpen, setTipsOpen] = useState(false)
  const [feedbackOpen, setFeedbackOpen] = useState(false)
  const [activeTip, setActiveTip] = useState(0)
  const [appVersion, setAppVersion] = useState(APP_VERSION)
  const [updateInfo, setUpdateInfo] = useState<{ latest: string; available: boolean } | null>(null)
  const [checkingUpdates, setCheckingUpdates] = useState(false)
  const searchRef = useRef<HTMLDivElement>(null)
  const searchPopoverRef = useRef<HTMLDivElement>(null)
  const searchInputRef = useRef<HTMLInputElement>(null)
  const tipsRef = useRef<HTMLDivElement>(null)
  const tipsPopoverRef = useRef<HTMLDivElement>(null)
  const [searchPos, setSearchPos] = useState<{ top: number; left: number } | null>(null)
  const [tipsPos, setTipsPos] = useState<{ bottom: number; left: number } | null>(null)

  const setupSteps: Array<{ label: string; done: boolean; target: NavTab }> = [
    { label: 'Review privacy & safety', done: checklist.privacyReviewed, target: 'privacy' },
    { label: 'Check meeting audio', done: checklist.audioTested, target: 'meetings' },
    { label: 'Test screen sharing', done: checklist.shareVerified, target: 'meetings' },
  ]
  const doneCount = setupSteps.filter((step) => step.done).length

  const normalizedQuery = query.trim().toLowerCase()
  const filteredMeetings = normalizedQuery
    ? meetings.filter(item =>
      item.brief.role.toLowerCase().includes(normalizedQuery) ||
      item.brief.company.toLowerCase().includes(normalizedQuery) ||
      item.brief.skills.toLowerCase().includes(normalizedQuery),
    )
    : meetings

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && !event.altKey && !event.shiftKey && event.key.toLowerCase() === 'f') {
        const target = event.target as HTMLElement | null
        if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
          return
        }
        if (document.querySelector('[role=dialog]')) return
        if (!open) return
        event.preventDefault()
        searchInputRef.current?.focus()
        setSearchOpen(true)
      } else if (event.key === 'Escape') {
        setSearchOpen(false)
        setTipsOpen(false)
      }
    }
    function onPointerDown(event: MouseEvent) {
      const target = event.target as Node
      if (
        searchRef.current &&
        !searchRef.current.contains(target) &&
        (!searchPopoverRef.current || !searchPopoverRef.current.contains(target))
      ) {
        setSearchOpen(false)
      }
      if (
        tipsRef.current &&
        !tipsRef.current.contains(target) &&
        (!tipsPopoverRef.current || !tipsPopoverRef.current.contains(target))
      ) {
        setTipsOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    document.addEventListener('mousedown', onPointerDown)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      document.removeEventListener('mousedown', onPointerDown)
    }
  }, [open])

  useLayoutEffect(() => {
    if (!searchOpen || !searchRef.current) return
    const update = () => {
      const rect = searchRef.current?.getBoundingClientRect()
      if (rect) setSearchPos({ top: rect.bottom + 6, left: rect.left })
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [searchOpen])

  useEffect(() => {
    let active = true
    void getRuntimeInfo().then(info => {
      if (active && info?.version) setAppVersion(info.version)
    }).catch(() => {})
    return () => { active = false }
  }, [])

  function refreshUpdateInfo() {
    if (!isTauri() || updateInfo || checkingUpdates) return
    setCheckingUpdates(true)
    void invoke<{ latest: string; available: boolean }>('check_update')
      .then(result => {
        if (result?.latest) setUpdateInfo({ latest: result.latest, available: result.available })
      })
      .catch(() => {})
      .finally(() => setCheckingUpdates(false))
  }

  function openChangelog(version = appVersion) {
    const clean = version.replace(/^v/, '')
    if (isTauri()) {
      void invoke('open_release', { version: clean }).catch(() => {})
      return
    }
    window.open(`https://github.com/hemanshulabs/sidenote/releases/tag/v${clean}`, '_blank', 'noopener,noreferrer')
  }

  useLayoutEffect(() => {
    if (!tipsOpen || !tipsRef.current) return
    const update = () => {
      const rect = tipsRef.current?.getBoundingClientRect()
      if (rect) setTipsPos({ bottom: window.innerHeight - rect.top + 8, left: rect.left })
    }
    update()
    window.addEventListener('resize', update)
    return () => window.removeEventListener('resize', update)
  }, [tipsOpen])

  function renderNavButton({ id, label, shortcut, icon: Icon }: NavItem) {
    const active = activeTab === id
    const showDot = id === 'meetings' && !checklist.audioTested
    return (
      <Tooltip key={id} label={label} shortcut={shortcut} side="right" disabled={open} fullWidth>
        <button
          type="button"
          onClick={() => onSelect(id)}
          aria-label={open ? undefined : label}
          aria-current={active ? 'page' : undefined}
          className={cn(
            'flex h-7 w-full items-center overflow-hidden rounded-[6px] text-[12px] font-medium motion-safe:transition-colors motion-safe:duration-140',
            active
              ? 'bg-secondary text-foreground'
              : 'text-muted-foreground hover:bg-[var(--bg-hover)] hover:text-foreground',
          )}
        >
          <span className="flex w-8 shrink-0 items-center justify-center">
            <Icon size={14} className={active ? 'text-foreground' : undefined} />
          </span>
          <span
            aria-hidden={!open}
            className={cn(
              'flex min-w-0 flex-1 items-center justify-between pr-2.5 whitespace-nowrap transition-[opacity,visibility] duration-150 motion-reduce:transition-none',
              open ? 'visible opacity-100' : 'invisible opacity-0',
            )}
          >
            <span className="truncate">{label}</span>
            {showDot && (
              <span aria-hidden="true" className="size-[5px] shrink-0 rounded-full bg-[var(--accent-dot)]" />
            )}
          </span>
        </button>
      </Tooltip>
    )
  }

  const tips: Array<{ id: string; title: string; subtitle: string; action: () => void }> =
    RELEASE_HIGHLIGHTS.map((item, idx) => {
      if (item.id === 'updates') {
        return {
          id: item.id,
          title: updateInfo?.available ? `Update to v${updateInfo.latest}` : item.title,
          subtitle: updateInfo?.available
            ? `v${updateInfo.latest} available · View notes`
            : checkingUpdates
              ? 'Checking for updates…'
              : updateInfo
                ? `Up to date · v${appVersion}`
                : item.summary,
          action: () => {
            if (updateInfo?.available) openChangelog(updateInfo.latest)
            else onOpenHighlights(idx)
          },
        }
      }
      return {
        id: item.id,
        title: item.title,
        subtitle: item.summary,
        action: () => onOpenHighlights(idx),
      }
    })

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-30 bg-black/50 transition-opacity duration-150 min-[760px]:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        aria-hidden="true"
        onClick={onCloseMobile}
      />
      <aside
        aria-label="Primary navigation"
        className={cn(
          'flex min-h-0 shrink-0 flex-col overflow-x-visible overflow-y-auto overscroll-contain border-r border-[var(--border-strong)] bg-background px-3 py-3 select-none',
          'transition-[width,transform] duration-200 ease-[var(--ease-out)] motion-reduce:transition-none',
          open
            ? 'fixed inset-y-10 left-0 z-40 w-[240px] translate-x-0 min-[760px]:static min-[760px]:inset-auto min-[760px]:w-[240px] min-[760px]:translate-x-0'
            : 'w-[56px] min-[760px]:w-[56px]',
        )}
      >
        <div className="flex flex-col">
          <div className="flex h-7 items-center justify-between px-0.5">
            <div className="flex min-w-0 items-center gap-2">
              <BrandMark />
              <span
                aria-hidden={!open}
                className={cn(
                  'truncate whitespace-nowrap text-[12px] font-medium tracking-tight text-foreground transition-[opacity,visibility] duration-150 motion-reduce:transition-none',
                  open ? 'visible opacity-100' : 'invisible opacity-0',
                )}
              >
                Sidenote
              </span>
            </div>
            {open && (
              <button
                type="button"
                onClick={onCloseMobile}
                aria-label="Close navigation"
                className="rounded-md p-1 text-muted-foreground hover:bg-[var(--bg-hover)] hover:text-foreground min-[760px]:hidden"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {open && (
            <div ref={searchRef} className="relative mt-3">
              <label
                className={cn(
                  'flex h-7 items-center gap-2 rounded-[6px] bg-secondary px-2 text-[12px] transition-colors',
                  searchOpen
                    ? 'outline outline-[1.5px] -outline-offset-[1.5px] outline-[var(--accent-toggle)]'
                    : '',
                )}
              >
                <Search size={13} className="shrink-0 text-muted-foreground" />
                <input
                  ref={searchInputRef}
                  type="search"
                  value={query}
                  aria-label="Search meetings"
                  placeholder="Search"
                  autoComplete="off"
                  spellCheck={false}
                  onFocus={() => setSearchOpen(true)}
                  onChange={event => {
                    setQuery(event.target.value)
                    setSearchOpen(true)
                  }}
                  className="min-w-0 flex-1 bg-transparent text-[12px] text-foreground outline-none placeholder:text-muted-foreground"
                />
                {!query && (
                  <kbd className="shrink-0 font-sans text-[10.5px] font-normal text-muted-foreground/80">
                    Ctrl+F
                  </kbd>
                )}
              </label>

              {searchOpen && searchPos && typeof document !== 'undefined' && createPortal(
                <div
                  ref={searchPopoverRef}
                  role="region"
                  aria-label="Recent meetings"
                  style={{ top: searchPos.top, left: searchPos.left, transformOrigin: 'top left' }}
                  className="popover-surface fixed z-50 w-[248px] rounded-[10px] p-1.5"
                >
                  <p className="px-2 py-1 text-[11px] font-medium text-muted-foreground">
                    {normalizedQuery ? 'Matches' : 'Recents'}
                  </p>
                  {filteredMeetings.length > 0 ? (
                    <div className="mt-0.5 space-y-0.5">
                      {filteredMeetings.slice(0, 5).map((meeting, index) => (
                        <button
                          key={meeting.id}
                          type="button"
                          onClick={() => {
                            setSearchOpen(false)
                            setQuery('')
                            onRecent(meeting)
                          }}
                          className={cn(
                            'flex w-full items-center gap-2.5 rounded-[6px] px-2 py-1.5 text-left transition-colors',
                            index === 0 ? 'bg-secondary' : 'hover:bg-secondary',
                          )}
                        >
                          <span className="grid size-6 shrink-0 place-items-center rounded-[5px] bg-card-inset text-[11px] font-medium text-foreground">
                            {(meeting.brief.company || meeting.brief.role)[0]?.toUpperCase()}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[12px] font-medium text-foreground">
                              {meeting.brief.role}
                            </span>
                            <span className="block truncate text-[11px] text-muted-foreground">
                              {meeting.brief.company || (meeting.ended ? 'Ended' : 'Ready')}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <p className="px-2 py-2.5 text-[12px] text-muted-foreground">
                      {normalizedQuery ? 'No matching meetings.' : 'No meetings yet.'}
                    </p>
                  )}
                </div>,
                document.body,
              )}
            </div>
          )}

          <nav className="mt-3 flex flex-col gap-0.5">
            {topNav.map(renderNavButton)}
          </nav>

          <div className="my-3 -mx-3 border-t border-[var(--border-strong)]" />

          <div>
            {open && (
              <div className="mb-1 flex h-6 items-center gap-2 px-2 text-[12px] font-medium text-foreground/95">
                <Layers size={13} className="shrink-0 text-muted-foreground" />
                <span className="truncate">Workspace</span>
                <span className="rounded-[5px] border border-[var(--border-popover)] bg-transparent px-1.5 py-[1px] text-[10px] font-medium leading-[14px] text-muted-foreground">
                  Local
                </span>
              </div>
            )}
            <nav className="flex flex-col gap-0.5">
              {workspaceNav.map(renderNavButton)}
            </nav>
          </div>

        </div>

        <div className="mt-auto space-y-3 pt-4">
          <div
            aria-hidden={!open}
            className={cn(
              'grid transition-[grid-template-rows,opacity,visibility] duration-200 ease-[var(--ease-out)] motion-reduce:transition-none',
              open ? 'visible grid-rows-[1fr] opacity-100' : 'invisible pointer-events-none grid-rows-[0fr] opacity-0',
            )}
          >
            <div className="min-h-0 overflow-hidden">
              <div className="rounded-[8px] border border-[var(--border-strong)] p-3">
                <details open={doneCount < setupSteps.length} className="group">
                  <summary className="flex cursor-pointer list-none items-center gap-1.5 text-[12px] font-medium text-foreground">
                    <span>Setup checklist</span>
                    <span className="ml-auto text-[10.5px] font-normal tabular-nums text-muted-foreground">
                      {doneCount}/{setupSteps.length}
                    </span>
                    <ChevronDown size={12} className="text-muted-foreground transition-transform duration-180 ease-[var(--ease-out)] motion-reduce:transition-none group-open:rotate-180" />
                  </summary>
                  <p className="mt-1.5 text-[11px] leading-[1.45] text-muted-foreground">
                    Check audio capture and screen sharing before your interview.
                  </p>
                  <ul className="mt-2 space-y-0.5">
                    {setupSteps.map((step) => (
                      <li key={step.label}>
                        <button
                          type="button"
                          onClick={() => onSelect(step.target)}
                          className="flex w-full items-center gap-2 rounded-[5px] px-1 py-0.5 text-left text-[11px] transition-colors hover:bg-[var(--bg-hover)]"
                        >
                          {step.done ? (
                            <CheckCircle2 size={12} className="shrink-0 text-[var(--ready)]" />
                          ) : (
                            <Circle size={12} className="shrink-0 text-muted-foreground/60" />
                          )}
                          <span className={cn(step.done ? 'text-foreground' : 'text-muted-foreground')}>
                            {step.label}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                </details>
                <button
                  type="button"
                  onClick={onNewMeeting}
                  className="surface-btn mt-2.5 flex h-7 w-full items-center justify-center gap-1.5 rounded-[6px] text-[12px] font-medium text-foreground transition-colors hover:bg-[var(--bg-secondary-hover)]"
                >
                  <Plus size={12} />
                  <span>Prepare meeting</span>
                </button>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-1">
            {open ? (
              <div ref={tipsRef} className="relative flex items-center gap-1 px-0.5 pt-0.5 text-[11px] text-muted-foreground">
                <button
                  type="button"
                  aria-expanded={tipsOpen}
                  onClick={() => {
                    setTipsOpen(prev => {
                      const next = !prev
                      if (next) refreshUpdateInfo()
                      return next
                    })
                  }}
                  className={cn(
                    'rounded-[5px] px-1.5 py-0.5 transition-colors hover:text-foreground',
                    tipsOpen && 'bg-secondary text-foreground',
                  )}
                >
                  What’s new
                </button>
                <span aria-hidden="true">·</span>
                <button
                  type="button"
                  onClick={() => setFeedbackOpen(true)}
                  className="rounded-[5px] px-1 py-0.5 transition-colors hover:text-foreground"
                >
                  Feedback
                </button>

                {tipsOpen && tipsPos && typeof document !== 'undefined' && createPortal(
                  <div
                    ref={tipsPopoverRef}
                    role="region"
                    aria-label="What's new"
                    style={{ bottom: tipsPos.bottom, left: tipsPos.left, transformOrigin: 'bottom left' }}
                    className="popover-surface fixed z-50 w-[258px] rounded-[10px] p-1.5"
                  >
                    <div className="max-h-[min(56vh,340px)] space-y-0.5 overflow-y-auto overscroll-contain">
                      {tips.map((tip, index) => (
                        <button
                          key={tip.id}
                          type="button"
                          onMouseEnter={() => setActiveTip(index)}
                          onClick={() => {
                            setTipsOpen(false)
                            tip.action()
                          }}
                          className={cn(
                            'flex w-full items-start gap-2 rounded-[6px] px-2.5 py-2 text-left transition-colors',
                            activeTip === index
                              ? 'bg-[var(--accent-blue)] text-white'
                              : 'text-foreground hover:bg-secondary',
                          )}
                        >
                          <span
                            aria-hidden="true"
                            className={cn(
                              'mt-[5px] size-1.5 shrink-0 rounded-full',
                              activeTip === index ? 'bg-white' : 'bg-muted-foreground/75',
                            )}
                          />
                          <span className="min-w-0 flex-1">
                            <span className="block text-[12.5px] font-medium leading-[16px]">{tip.title}</span>
                            <span
                              className={cn(
                                'mt-0.5 block text-[11px] leading-[15px]',
                                activeTip === index ? 'text-white/85' : 'text-muted-foreground',
                              )}
                            >
                              {tip.subtitle}
                            </span>
                          </span>
                        </button>
                      ))}
                    </div>
                    <div className="mt-1.5 space-y-0.5 border-t border-[var(--border-subtle)] pt-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setTipsOpen(false)
                          openChangelog(updateInfo?.available ? updateInfo.latest : appVersion)
                        }}
                        className="flex w-full items-center gap-2 rounded-[6px] px-2.5 py-1.5 text-left text-[12px] text-muted-foreground transition-colors hover:bg-[var(--bg-hover)] hover:text-foreground"
                      >
                        <FileText size={13} />
                        <span>Full changelog</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setTipsOpen(false)
                          onSelect('shortcuts')
                        }}
                        className="flex w-full items-center gap-2 rounded-[6px] px-2.5 py-1.5 text-left text-[12px] text-muted-foreground transition-colors hover:bg-[var(--bg-hover)] hover:text-foreground"
                      >
                        <SlidersHorizontal size={13} />
                        <span>Keyboard shortcuts</span>
                      </button>
                    </div>
                  </div>,
                  document.body,
                )}
              </div>
            ) : (
              <Tooltip label="Microphone off" side="right">
                <div
                  aria-label="Microphone off"
                  className="mt-1 flex h-8 w-9 items-center justify-center rounded-[7px] text-muted-foreground/70"
                >
                  <MicOff size={15} />
                </div>
              </Tooltip>
            )}
          </div>
        </div>
      </aside>
      <FeedbackDialog open={feedbackOpen} onOpenChange={setFeedbackOpen} />
    </>
  )
}
