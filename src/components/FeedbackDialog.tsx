import * as Dialog from '@radix-ui/react-dialog'
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  CornerDownLeft,
  Loader2,
  RotateCw,
} from 'lucide-react'
import { useEffect, useRef, useState, type FormEvent } from 'react'
import { feedbackConfigured } from '@/features/feedback/endpoint'
import { useFeedback, type Category } from '@/features/feedback/outbox'

const categories: Array<{ value: Category; label: string }> = [
  { value: 'bug', label: 'Bug' },
  { value: 'idea', label: 'Idea' },
  { value: 'other', label: 'Other' },
]

function categoryLabel(value: Category) {
  return categories.find(item => item.value === value)?.label ?? 'Other'
}

function errorMessage(code?: string) {
  switch (code) {
    case 'rate_limited':
      return 'Too many submissions today. Please try again later.'
    case 'discussions_unavailable':
      return 'GitHub Discussions is unavailable right now.'
    case 'rejected':
      return 'GitHub rejected this submission. Check the endpoint permissions.'
    case 'not_configured':
      return 'Feedback is not configured yet.'
    case 'server':
      return 'The feedback service hit an error. Retrying automatically.'
    default:
      return 'Unable to reach the feedback service right now.'
  }
}

export function FeedbackDialog({ open, onOpenChange }: {
  open: boolean
  onOpenChange: (open: boolean) => void
}) {
  const [message, setMessage] = useState('')
  const [category, setCategory] = useState<Category>('bug')
  const [menuOpen, setMenuOpen] = useState(false)
  const [consent, setConsent] = useState(false)
  const [lastId, setLastId] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const textareaRef = useRef<HTMLTextAreaElement>(null)
  const menuRef = useRef<HTMLDivElement>(null)
  const items = useFeedback(state => state.items)
  const enqueue = useFeedback(state => state.enqueue)
  const retry = useFeedback(state => state.retry)
  const remove = useFeedback(state => state.remove)
  const last = items.find(item => item.id === lastId)
  const pending = items.filter(item => item.status !== 'sent').length
  const activeCategory = categories.find(item => item.value === category) ?? categories[0]
  const formIsBug = category === 'bug'

  useEffect(() => {
    if (!menuOpen) return
    const onPointerDown = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [menuOpen])

  function submit(event?: FormEvent) {
    event?.preventDefault()
    const trimmed = message.trim()
    if (!trimmed) {
      textareaRef.current?.focus()
      return
    }
    if (!consent) {
      setError('Confirm the privacy check before sending.')
      return
    }
    if (!feedbackConfigured()) {
      setError('Feedback is not set up yet. Ask the maintainer to configure the endpoint.')
      return
    }
    setError(null)
    const id = enqueue(category, trimmed)
    setLastId(id)
    setMessage('')
    setConsent(false)
  }

  function handleOpenChange(next: boolean) {
    onOpenChange(next)
    if (!next) {
      setError(null)
      setLastId(null)
      setMenuOpen(false)
    }
  }

  function selectCategory(next: Category) {
    setCategory(next)
    setMenuOpen(false)
  }

  const lastIsBug = last?.category === 'bug'
  const lastTarget = lastIsBug ? 'issue' : 'discussion'
  const lastTargetName = lastIsBug ? 'GitHub Issue' : 'GitHub Discussion'

  return (
    <Dialog.Root open={open} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="modal-backdrop fixed inset-0 z-50 bg-black/40" />
        <Dialog.Content
          onEscapeKeyDown={event => {
            if (!menuOpen) return
            event.preventDefault()
            setMenuOpen(false)
          }}
          className="modal-surface fixed left-1/2 top-1/2 z-50 flex min-h-[260px] w-[min(92vw,480px)] -translate-x-1/2 -translate-y-1/2 flex-col justify-between rounded-[12px] p-5 focus:outline-none"
        >
          <Dialog.Title className="sr-only">Send feedback</Dialog.Title>
          <Dialog.Description className="sr-only">
            Bug reports open a public GitHub Issue; ideas and other feedback post to GitHub Discussions after you confirm no private data is included.
          </Dialog.Description>

          {last ? (
            <div className="flex flex-1 flex-col justify-between gap-5">
              <div className="space-y-4 pt-1">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 shrink-0">
                    {last.status === 'sent' ? (
                      <CheckCircle2 size={18} className="text-[var(--ready)]" />
                    ) : last.status === 'sending' ? (
                      <Loader2 size={18} className="text-muted-foreground motion-safe:animate-spin" />
                    ) : last.status === 'failed' ? (
                      <AlertCircle size={18} className="text-red-400" />
                    ) : (
                      <Clock size={18} className="text-muted-foreground" />
                    )}
                  </span>
                  <div className="min-w-0">
                    <h2 className="text-[15px] font-medium leading-5 tracking-[-0.015em] text-foreground">
                      {last.status === 'sent'
                        ? lastIsBug ? 'Issue submitted' : 'Posted to Discussions'
                        : last.status === 'sending'
                          ? 'Sending feedback…'
                          : last.status === 'failed'
                            ? 'Couldn’t send yet'
                            : 'Saved to send'}
                    </h2>
                    <p className="mt-1 text-[12px] leading-[1.55] text-muted-foreground">
                      {last.status === 'sent'
                        ? `Thanks for sharing. Your note is now public as a ${lastTargetName}.`
                        : last.status === 'sending'
                          ? `Posting your note as a public ${lastTargetName}.`
                          : last.status === 'failed'
                            ? `${errorMessage(last.error)} Your text stays on this device until delivery succeeds.`
                            : `Queued locally. Sidenote will post it as a ${lastTargetName} shortly.`}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-[8px] border border-[var(--border-strong)] bg-workspace px-3.5 py-2.5">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="rounded-[4px] border border-[var(--border-popover)] px-1.5 py-[1px] text-[10.5px] font-medium text-foreground/90">
                      {categoryLabel(last.category)}
                    </span>
                    <span className="truncate text-[12px] font-medium tabular-nums text-foreground">
                      {last.status === 'sent' && last.issueNumber
                        ? `${lastTargetName} #${last.issueNumber}`
                        : last.status === 'failed'
                          ? 'Pending retry'
                          : last.status === 'sending'
                            ? `Posting to ${lastTargetName}…`
                            : `Queued for ${lastTargetName}`}
                    </span>
                  </div>

                  {last.status === 'sent' && last.issueUrl ? (
                    <a
                      href={last.issueUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="surface-btn inline-flex h-7 shrink-0 items-center gap-1 rounded-[6px] px-2.5 text-[11.5px] font-medium text-foreground"
                    >
                      <span>View {lastTarget}</span>
                      <ArrowUpRight size={12} />
                    </a>
                  ) : last.status === 'failed' ? (
                    <button
                      type="button"
                      onClick={() => retry(last.id)}
                      className="surface-btn inline-flex h-7 shrink-0 items-center gap-1.5 rounded-[6px] px-2.5 text-[11.5px] font-medium text-foreground"
                    >
                      <RotateCw size={11} />
                      <span>Retry now</span>
                    </button>
                  ) : null}
                </div>

                {pending > 1 && (
                  <p className="text-[11px] tabular-nums text-muted-foreground">
                    {pending} notes waiting to send in your local queue.
                  </p>
                )}
              </div>

              <div className="flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                {last.status === 'sent' ? (
                  <button
                    type="button"
                    onClick={() => setLastId(null)}
                    className="h-8 rounded-[6px] px-2.5 text-[12px] font-medium text-muted-foreground transition-colors hover:bg-[var(--bg-hover)] hover:text-foreground"
                  >
                    Send another
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      remove(last.id)
                      setLastId(null)
                    }}
                    className="h-8 rounded-[6px] px-2.5 text-[12px] font-medium text-muted-foreground transition-colors hover:bg-[var(--bg-hover)] hover:text-foreground"
                  >
                    Discard
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => handleOpenChange(false)}
                  className="primary-btn inline-flex h-8 items-center rounded-[6px] px-3.5 text-[12px] font-medium"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={event => submit(event)} className="flex flex-1 flex-col justify-between gap-3">
              <textarea
                ref={textareaRef}
                autoFocus
                value={message}
                maxLength={2000}
                aria-label="Feedback"
                placeholder="What’s on your mind?"
                onChange={event => setMessage(event.target.value)}
                onKeyDown={event => {
                  if ((event.ctrlKey || event.metaKey) && event.key === 'Enter') {
                    event.preventDefault()
                    submit()
                  }
                }}
                className="min-h-[144px] w-full flex-1 resize-none bg-transparent p-0.5 text-[13px] leading-[1.55] text-foreground outline-none placeholder:text-muted-foreground"
              />

              <div className="space-y-3 border-t border-[var(--border-subtle)] pt-3">
                <div className="flex items-center justify-between gap-3">
                  <div ref={menuRef} className="relative">
                    <button
                      type="button"
                      aria-label="Feedback category"
                      aria-haspopup="listbox"
                      aria-expanded={menuOpen}
                      onClick={() => setMenuOpen(prev => !prev)}
                      onKeyDown={event => {
                        if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
                          event.preventDefault()
                          if (!menuOpen) {
                            setMenuOpen(true)
                            return
                          }
                          const idx = categories.findIndex(item => item.value === category)
                          const next = event.key === 'ArrowDown'
                            ? (idx + 1) % categories.length
                            : (idx - 1 + categories.length) % categories.length
                          setCategory(categories[next].value)
                        }
                      }}
                      className="surface-btn inline-flex h-7 min-w-[92px] items-center justify-between gap-2 rounded-[6px] px-2.5 text-[12px] font-medium text-foreground hover:bg-[var(--bg-secondary-hover)]"
                    >
                      <span>{activeCategory.label}</span>
                      <ChevronDown
                        size={12}
                        className={`text-muted-foreground transition-transform duration-150 ease-[var(--ease-out)] motion-reduce:transition-none ${menuOpen ? 'rotate-180' : ''}`}
                      />
                    </button>

                    {menuOpen && (
                      <div
                        role="listbox"
                        aria-label="Feedback categories"
                        style={{ transformOrigin: 'bottom left' }}
                        className="popover-surface absolute bottom-8 left-0 z-10 w-[132px] space-y-0.5 rounded-[8px] p-1"
                      >
                        {categories.map(item => {
                          const selected = item.value === category
                          return (
                            <button
                              key={item.value}
                              type="button"
                              role="option"
                              aria-selected={selected}
                              onClick={() => selectCategory(item.value)}
                              className={
                                selected
                                  ? 'flex h-7 w-full items-center justify-between rounded-[5px] bg-[var(--accent-blue)] px-2 text-left text-[12px] font-medium text-white'
                                  : 'flex h-7 w-full items-center justify-between rounded-[5px] px-2 text-left text-[12px] font-medium text-foreground transition-colors hover:bg-[var(--bg-hover)]'
                              }
                            >
                              <span>{item.label}</span>
                              {selected && <Check size={12} strokeWidth={2.2} />}
                            </button>
                          )
                        })}
                      </div>
                    )}
                  </div>

                  <span className="text-[11px] text-muted-foreground">
                    {formIsBug ? 'Posts as a GitHub Issue' : 'Posts to GitHub Discussions'}
                  </span>
                </div>

                <label className="group flex cursor-pointer items-start gap-2.5 rounded-[6px] py-0.5 select-none">
                  <span className="relative mt-[2px] grid size-[15px] shrink-0 place-items-center">
                    <input
                      type="checkbox"
                      checked={consent}
                      onChange={event => {
                        setConsent(event.target.checked)
                        if (event.target.checked) setError(null)
                      }}
                      className="peer size-[15px] cursor-pointer appearance-none rounded-[4px] border border-[var(--border-popover)] bg-workspace transition-[background-color,border-color] duration-120 group-hover:border-foreground/45 checked:border-[var(--accent-toggle)] checked:bg-[var(--accent-toggle)] focus-visible:outline-[1.5px] focus-visible:outline-offset-2 focus-visible:outline-[var(--accent-toggle)]"
                    />
                    {consent && (
                      <Check
                        size={11}
                        strokeWidth={2.6}
                        aria-hidden="true"
                        className="pointer-events-none absolute text-white"
                      />
                    )}
                  </span>
                  <span className="text-[11.5px] leading-[1.5] text-muted-foreground transition-colors group-hover:text-foreground/85">
                    No private data included (audio, transcripts, résumé, or credentials). Safe to post publicly.
                  </span>
                </label>

                {error && <p role="alert" className="text-[11.5px] text-red-400">{error}</p>}

                <div className="flex items-center justify-end pt-0.5">
                  <button
                    type="submit"
                    disabled={!consent}
                    className="primary-btn inline-flex h-8 items-center gap-2 rounded-[6px] px-3.5 text-[12px] font-medium disabled:opacity-45"
                  >
                    <span>Send feedback</span>
                    <span className="inline-flex items-center gap-0.5 text-[11px] font-normal opacity-60">
                      Ctrl + <CornerDownLeft size={10} />
                    </span>
                  </button>
                </div>
              </div>
            </form>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
