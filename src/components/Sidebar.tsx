import {
  CheckCircle2,
  Circle,
  ChevronDown,
  Headphones,
  CalendarDays,
  Settings2,
  MicOff,
  ShieldCheck,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { useMeetings, type Meeting } from '@/features/meetings/meetings'
import type { LucideIcon } from 'lucide-react'
import { cn } from '@/lib/utils'
import { Tooltip } from './ui/tooltip'

export type NavTab = 'home' | 'meetings' | 'shortcuts' | 'privacy' | 'preferences'

type NavItem = {
  id: NavTab
  label: string
  shortcut: string
  icon: LucideIcon
}

const primaryNav: NavItem[] = [
  { id: 'home', label: 'Meetings', shortcut: 'Ctrl+1', icon: CalendarDays },
  { id: 'meetings', label: 'Audio sources', shortcut: 'Ctrl+2', icon: Headphones },
  { id: 'shortcuts', label: 'Shortcuts', shortcut: 'Ctrl+3', icon: SlidersHorizontal },
]

const footerNav: NavItem[] = [
  { id: 'preferences', label: 'Preferences', shortcut: 'Ctrl+5', icon: Settings2 },
  { id: 'privacy', label: 'Privacy & safety', shortcut: 'Ctrl+4', icon: ShieldCheck },
]

export type ChecklistState = {
  privacyReviewed: boolean
  audioTested: boolean
  shareVerified: boolean
}

function BrandMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="shrink-0 text-primary">
      <path
        d="M5 12v4M9.5 7v10M14 5v12M18.5 9v6"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function Sidebar({
  open,
  activeTab,
  checklist,
  onSelect,
  onCloseMobile,
  onRecent,
}: {
  open: boolean
  activeTab: NavTab
  checklist: ChecklistState
  onSelect: (tab: NavTab) => void
  onRecent: (meeting: Meeting) => void
  onCloseMobile: () => void
}) {
  const meetings = useMeetings(state => state.meetings)
  const setupSteps: Array<{ label: string; done: boolean; target: NavTab }> = [
    { label: 'Review privacy & safety', done: checklist.privacyReviewed, target: 'privacy' },
    { label: 'Check meeting audio', done: checklist.audioTested, target: 'meetings' },
    { label: 'Test screen sharing', done: checklist.shareVerified, target: 'meetings' },
  ]
  const doneCount = setupSteps.filter((step) => step.done).length

  return (
    <>
      <div
        className={cn(
          'fixed inset-0 z-30 bg-black/45 transition-opacity duration-150 min-[760px]:hidden',
          open ? 'opacity-100' : 'pointer-events-none opacity-0',
        )}
        aria-hidden="true"
        onClick={onCloseMobile}
      />
      <aside
        aria-label="Primary navigation"
        className={cn(
          'flex min-h-0 shrink-0 flex-col justify-between overflow-x-hidden overflow-y-auto overscroll-contain px-[9px] py-2.5 select-none',
          'transition-[width,transform] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none',
          open
            ? 'fixed inset-y-11 left-0 z-40 w-[232px] translate-x-0 border-r bg-background px-3 py-3 min-[760px]:static min-[760px]:inset-auto min-[760px]:w-[232px] min-[760px]:translate-x-0 min-[760px]:border-r-0 min-[760px]:bg-transparent min-[760px]:px-[9px] min-[760px]:py-2.5'
            : 'w-[58px] min-[760px]:w-[58px]',
        )}
      >
        <div className="space-y-6">
          <div className="flex h-9 items-center justify-between">
            <div className="flex min-w-0 items-center">
              <span className="flex w-10 shrink-0 items-center justify-center">
                <BrandMark />
              </span>
              <span
                aria-hidden={!open}
                className={cn(
                  'flex items-center gap-2 whitespace-nowrap transition-[opacity,visibility] duration-150 motion-reduce:transition-none',
                  open ? 'visible opacity-100' : 'invisible opacity-0',
                )}
              >
                <span className="text-[17px] font-semibold tracking-tight">Sidenote</span>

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

          <nav className="flex flex-col gap-1">
            {open && <p className="mb-1 px-3 text-xs font-medium text-muted-foreground">Workspace</p>}
            {primaryNav.map(({ id, label, shortcut, icon: Icon }) => {
              const active = activeTab === id
              return (
                <Tooltip key={id} label={label} shortcut={shortcut} side="right" disabled={open} fullWidth>
                  <button
                    type="button"
                    onClick={() => onSelect(id)}
                    aria-label={open ? undefined : label}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex h-9 w-full items-center overflow-hidden rounded-lg text-[13px] font-medium motion-safe:transition-colors motion-safe:duration-160',
                      active
                        ? 'bg-secondary text-foreground [&_svg]:text-primary font-semibold'
                        : 'text-muted-foreground hover:bg-[var(--bg-hover)] hover:text-foreground',
                    )}
                  >
                    <span className="flex w-10 shrink-0 items-center justify-center">
                      <Icon size={16} />
                    </span>
                    <span
                      aria-hidden={!open}
                      className={cn(
                        'truncate whitespace-nowrap pr-3 transition-[opacity,visibility] duration-150 motion-reduce:transition-none',
                        open ? 'visible opacity-100' : 'invisible opacity-0',
                      )}
                    >
                      {label}
                    </span>
                  </button>
                </Tooltip>
              )
            })}
          </nav>
          {open && meetings.length > 0 && (
            <nav aria-label="Recent meetings" className="space-y-1">
              <p className="mb-2 px-3 text-xs font-medium text-muted-foreground">Recent</p>
              {meetings.slice(0, 3).map(meeting => (
                <button key={meeting.id} onClick={() => onRecent(meeting)}
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-[13px] hover:bg-[var(--bg-hover)]">
                  <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-primary/70" />
                  <span className="truncate">{meeting.brief.company || meeting.brief.role}</span>
                  {meeting.brief.company && <span className="sr-only">{meeting.brief.role}</span>}
                </button>
              ))}
            </nav>
          )}
        </div>

        <div className="space-y-4 pt-6">
          <div
            aria-hidden={!open}
            className={cn(
              'grid transition-[grid-template-rows,opacity,visibility] duration-200 ease-[cubic-bezier(0.2,0,0,1)] motion-reduce:transition-none',
              open ? 'visible grid-rows-[1fr] opacity-100' : 'invisible pointer-events-none grid-rows-[0fr] opacity-0',
            )}
          >
            <div className="min-h-0 overflow-hidden">
              <details open={doneCount < setupSteps.length} className="group px-3">
                <summary className="flex cursor-pointer list-none items-center gap-2 py-1 text-xs font-semibold">
                  <span>Setup checklist</span>
                  <span className="ml-auto text-[11px] font-normal text-muted-foreground">
                    {doneCount}/{setupSteps.length}
                  </span>
                  <ChevronDown size={13} className="text-muted-foreground group-open:rotate-180" />
                </summary>
                <ul className="mt-3 space-y-1">
                  {setupSteps.map((step) => (
                    <li key={step.label}>
                      <button
                        type="button"
                        onClick={() => onSelect(step.target)}
                        className="flex w-full items-center gap-2 rounded-md px-1 py-1 text-left text-[11.5px] transition-colors hover:bg-[var(--bg-hover)]"
                      >
                        {step.done ? (
                          <CheckCircle2 size={13} className="shrink-0 text-emerald-500" />
                        ) : (
                          <Circle size={13} className="shrink-0 text-muted-foreground/60" />
                        )}
                        <span className={cn(step.done ? 'text-foreground' : 'text-muted-foreground')}>
                          {step.label}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </details>
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            {footerNav.map(({ id, label, shortcut, icon: Icon }) => {
              const active = activeTab === id
              return (
                <Tooltip key={id} label={label} shortcut={shortcut} side="right" disabled={open} fullWidth>
                  <button
                    type="button"
                    onClick={() => onSelect(id)}
                    aria-label={open ? undefined : label}
                    aria-current={active ? 'page' : undefined}
                    className={cn(
                      'flex h-9 w-full items-center overflow-hidden rounded-lg text-[13px] font-medium motion-safe:transition-colors motion-safe:duration-160',
                      active
                        ? 'bg-secondary text-foreground [&_svg]:text-primary font-semibold'
                        : 'text-muted-foreground hover:bg-[var(--bg-hover)] hover:text-foreground',
                    )}
                  >
                    <span className="flex w-10 shrink-0 items-center justify-center">
                      <Icon size={16} />
                    </span>
                    <span
                      aria-hidden={!open}
                      className={cn(
                        'truncate whitespace-nowrap pr-3 transition-[opacity,visibility] duration-150 motion-reduce:transition-none',
                        open ? 'visible opacity-100' : 'invisible opacity-0',
                      )}
                    >
                      {label}
                    </span>
                  </button>
                </Tooltip>
              )
            })}
            {!open && (
              <Tooltip label="Microphone off" side="right">
                <div
                  aria-label="Microphone off"
                  className="mt-1 flex h-9 w-10 items-center justify-center rounded-lg text-muted-foreground/70"
                >
                  <MicOff size={15} />
                </div>
              </Tooltip>
            )}
          </div>
        </div>
      </aside>
    </>
  )
}
