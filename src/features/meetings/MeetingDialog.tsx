import * as Dialog from '@radix-ui/react-dialog'
import { Pencil, PictureInPicture2, Trash2, X } from 'lucide-react'
import { invoke, isTauri } from '@tauri-apps/api/core'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { BriefForm } from './BriefForm'
import { Context } from './Context'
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
  const [available, setAvailable] = useState(false)
  const [localAI, setLocalAI] = useState(false)
  useEffect(() => {
    if (isTauri()) void invoke<boolean>('answers_ready').then(setAvailable).catch(() => setAvailable(false))
  }, [])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(false)
  const remove = useMeetings(state => state.remove)

  async function start(selected: Meeting) {
    setBusy(true)
    setError(false)
    try {
      await activate({ ...selected, localAI: available && localAI })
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
          onPointerDownOutside={event => { if (editing || busy) event.preventDefault() }}>
          {editing || !meeting ? (
            <BriefForm meeting={meeting ?? undefined} onCancel={() => meeting ? setEditing(false) : close()}
              onPrepared={prepared => { setMeeting(prepared); setEditing(false); setError(false) }} />
          ) : (
            <>
              <div className="border-b px-6 py-5 pr-12">
                <Dialog.Title className="break-words text-lg font-semibold">{meeting.brief.role}</Dialog.Title>
                <Dialog.Description className="mt-1 break-words text-xs leading-5 text-muted-foreground">
                  {meeting.brief.company && meeting.brief.company + ' · '}Select Activate to open the overlay. For live questions, start capture in Audio sources first.
                </Dialog.Description>
              </div>
              <div className="overflow-y-auto px-6 py-5">
                <Context meeting={meeting} />
              </div>
              <div className="border-t px-6 py-4">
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
                    {isTauri() && (
                      <label className="mb-3 flex items-center gap-2 text-xs">
                        <input type="checkbox" disabled={!available} checked={localAI}
                          onChange={event => setLocalAI(event.target.checked)} />
                        {available ? 'Use local AI to draft answers for this meeting. Review them for accuracy.' : 'The local AI model isn’t installed. You can still use answers based on your resume.'}
                      </label>
                    )}
                    <p className="mb-3 text-xs text-muted-foreground">Only use Sidenote with permission. Others may see the overlay when you share your screen.</p>
                    {error && <p role="alert" className="mb-3 text-sm text-red-400">We couldn’t open the overlay. Your meeting is saved. Try again.</p>}
                    <div className="flex items-center gap-2">
                      <Button variant="ghost" size="icon" aria-label="Delete" disabled={busy} onClick={() => setConfirmDelete(true)}><Trash2 /></Button>
                      <Button variant="secondary" disabled={busy} onClick={() => setEditing(true)}><Pencil /> Edit</Button>
                      <Button className="ml-auto" disabled={busy} onClick={() => void start(meeting)}>
                        <PictureInPicture2 /> {busy ? 'Opening…' : 'Activate'}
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
