import * as Dialog from '@radix-ui/react-dialog'
import { AudioLines, Check, ChevronDown, Cloud, FileText, Laptop, ShieldCheck, Pencil, PictureInPicture2, Trash2, X } from 'lucide-react'
import { useState } from 'react'
import { useModelSetup } from './modelSetup'
import { Button } from '@/components/ui/button'
import { BriefForm } from './BriefForm'
import { Context } from './Context'
import { useAudio } from '../audio/audio'
import { useSlots } from './useSlots'
import { useMeetings, type Meeting } from './meetings'

export function MeetingDialog({ initial, close, activate, edit }: {
  edit?: boolean
  initial: Meeting | null
  close: () => void
  activate: (meeting: Meeting) => Promise<void>
}) {
  const [meeting, setMeeting] = useState(initial)
  const [editing, setEditing] = useState(!initial || !!edit)
  const [deleteError, setDeleteError] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const available = useModelSetup(state => !!state.status?.answers)
  const { slots, error: keyError } = useSlots()
  const [provider, setProvider] = useState<'local' | 'cloud' | null>(null)
  const cloud = provider === 'cloud'
  const live = useAudio(state => state.phase === 'live')
  const blocked = provider === null || (cloud && (!!keyError || slots.length === 0))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const remove = useMeetings(state => state.remove)

  async function start(selected: Meeting) {
    if (blocked) return
    setBusy(true)
    setError(false)
    try {
      await activate({ ...selected, localAI: available, cloudSlots: cloud ? slots : undefined })
    } catch {
      setBusy(false)
      setError(true)
    }
  }

  return (
    <Dialog.Root open onOpenChange={open => { if (!open && !busy) close() }}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/55" />
        <Dialog.Content className="popover-surface fixed left-1/2 top-1/2 z-50 flex max-h-[92dvh] w-[min(92vw,620px)] -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-2xl"
          style={{ maxWidth: editing ? 620 : 512 }}
          onPointerDownOutside={event => { if (editing || busy) event.preventDefault() }}>
          {editing || !meeting ? (
            <BriefForm meeting={meeting ?? undefined} onCancel={() => meeting ? setEditing(false) : close()}
              onPrepared={prepared => { setMeeting(prepared); setEditing(false); setError(false) }} />
          ) : (
            <>
              <div className="min-h-0 overflow-y-auto px-6 pb-5 pt-6">
                <header className="pr-9">
                  <Dialog.Title className="break-words text-[22px] font-semibold leading-7 tracking-tight">{meeting.brief.role}</Dialog.Title>
                  <Dialog.Description className="mt-1 break-words text-sm text-muted-foreground">
                    {meeting.brief.company || 'Interview session'}
                  </Dialog.Description>
                </header>

                <details className="group my-5 border-y">
                  <summary className="flex cursor-pointer list-none items-center gap-2.5 py-3 text-[13px] font-medium hover:text-primary">
                    <FileText size={16} className="text-muted-foreground" />
                    Meeting brief
                    <span className="ml-auto text-xs font-normal text-muted-foreground">Job &amp; resume</span>
                    <ChevronDown size={15} className="text-muted-foreground transition-transform group-open:rotate-180" />
                  </summary>
                  <div className="pb-4"><Context meeting={meeting} /></div>
                </details>

                <div role="group" aria-labelledby="model-label">
                  <h3 id="model-label" className="mb-3 text-sm font-semibold">Choose an AI model</h3>
                  <div className="grid grid-cols-2 gap-3">
                    {([
                      { id: 'local', label: 'Local AI', Icon: Laptop, detail: 'On this device' },
                      { id: 'cloud', label: 'Cloud AI', Icon: Cloud, detail: 'Powered by Groq' },
                    ] as const).map(({ id, label, Icon, detail }) => (
                      <button key={id} type="button" disabled={busy || confirmDelete} aria-label={label}
                        aria-pressed={provider === id} onClick={() => setProvider(id)}
                        className="group flex min-w-0 flex-col items-start rounded-xl border border-[var(--border-strong)] bg-card p-3.5 text-left transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:outline-primary aria-pressed:border-primary aria-pressed:bg-primary/5">
                        <span className="mb-3 flex w-full items-center justify-between">
                          <Icon size={19} className="group-aria-pressed:text-primary" />
                          <span className="grid size-4 place-items-center rounded-full border border-[var(--border-strong)] group-aria-pressed:border-primary group-aria-pressed:bg-primary">
                            {provider === id && <Check size={12} strokeWidth={3} className="text-primary-foreground" />}
                          </span>
                        </span>
                        <span className="text-sm font-medium">{label}</span>
                        <span className="mt-0.5 text-xs text-muted-foreground">{detail}</span>
                      </button>
                    ))}
                  </div>
                  {provider && <p id="answer-permission" role="status" className="mt-3 text-xs leading-5 text-muted-foreground">
                    {cloud ? keyError || (blocked
                      ? 'Set up Groq in Preferences under Models & API keys.'
                      : 'Allow Sidenote to send questions and matching resume excerpts to Groq for this meeting? Audio stays on this device. Charges may apply.')
                      : available ? 'Questions and answers stay on this device.' : 'Until Local AI is ready, answers use your resume only.'}
                  </p>}
                </div>

                <div className="mt-5 space-y-2 text-xs leading-4 text-muted-foreground">
                  <p className="flex items-start gap-2"><AudioLines size={15} className={live ? 'text-[var(--ready)]' : 'shrink-0'} />
                    {live ? 'Audio capture is active.' : 'For live questions, start capture in Audio sources first.'}
                  </p>
                  <p className="flex items-start gap-2"><ShieldCheck size={15} className="shrink-0" />
                    Get permission before use. Screen sharing may reveal the overlay.
                  </p>
                </div>
              </div>
              <div className="shrink-0 border-t px-6 py-4">
                {confirmDelete ? (
                  <div className="flex flex-wrap items-center justify-end gap-2">
                    <span className="mr-auto text-sm">Permanently delete this meeting and its saved resume?</span>
                    {deleteError && <p role="alert">We couldn’t delete this meeting. Please try again.</p>}
                    <Button variant="ghost" disabled={busy} onClick={() => setConfirmDelete(false)}>Cancel</Button>
                    <Button variant="secondary" disabled={busy} onClick={async () => {
                      setBusy(true)
                      try {
                        await remove(meeting.id)
                        close()
                      } catch {
                        setDeleteError(true)
                        setBusy(false)
                      }
                    }}>Delete meeting</Button>
                  </div>
                ) : (
                  <>
                    {error && <p role="alert" className="mb-3 text-sm text-red-400">We couldn’t open the overlay. Your meeting is saved. Try again.</p>}
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon" aria-label="Delete" disabled={busy} onClick={() => setConfirmDelete(true)}><Trash2 /></Button>
                      <Button variant="secondary" disabled={busy} onClick={() => { setProvider(null); setEditing(true) }}><Pencil /> Edit</Button>
                      <Button className="ml-auto" aria-describedby={cloud ? "answer-permission" : undefined} disabled={busy || blocked} onClick={() => void start(meeting)}>
                        <PictureInPicture2 /> {busy ? 'Opening…' : cloud && !blocked ? 'Allow & activate' : 'Activate'}
                      </Button>
                    </div>
                  </>
                )}
              </div>
            </>
          )}
          <Dialog.Close asChild>
            <Button variant="ghost" size="icon" className="absolute right-3 top-3" disabled={busy} aria-label="Close"><X /></Button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
