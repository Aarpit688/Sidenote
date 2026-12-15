import { isTauri } from '@tauri-apps/api/core'
import * as Dialog from '@radix-ui/react-dialog'
import { ArrowRight, Paperclip } from 'lucide-react'
import { useRef, useState, type FormEvent } from 'react'
import { Button } from '@/components/ui/button'
import { emptyBrief, parseSkills, type Brief } from './agent'
import { readResume, resumeLimit } from './resume'
import { useMeetings, type Meeting } from './meetings'

const input = 'mt-1.5 block w-full rounded-lg border bg-card px-3 py-2 text-[13px] font-normal leading-5 placeholder:text-muted-foreground focus:border-[var(--border-strong)]'

export function BriefForm({ meeting, onPrepared, onCancel }: {
  meeting?: Meeting
  onPrepared: (meeting: Meeting) => void
  onCancel: () => void
}) {
  const [draft, setDraft] = useState(meeting?.brief ?? emptyBrief)
  const [error, setError] = useState('')
  const [importing, setImporting] = useState(false)
  const upload = useRef<HTMLInputElement>(null)
  const prepare = useMeetings(state => state.prepare)

  function field(key: keyof Brief) {
    return {
      value: draft[key],
      onChange: (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setDraft({ ...draft, [key]: event.target.value })
        setError('')
      },
      className: input,
      required: key !== 'company',
    }
  }

  async function importFile(file: File) {
    setImporting(true)
    setError('')
    try {
      const resume = await readResume(file)
      setDraft(previous => ({ ...previous, resume }))
    } catch {
      setError('Could not read the résumé. Use a text-based PDF up to 20 pages or a TXT file under 5 MB, or paste the text.')
    } finally {
      setImporting(false)
    }
  }

  const [saving, setSaving] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    const brief = { ...draft }
    for (const key of Object.keys(brief) as (keyof Brief)[]) {
      brief[key] = brief[key].trim()
      if (key !== 'company' && !brief[key]) return setError('Complete all required fields.')
    }
    if (!parseSkills(brief.skills).length) return setError('Enter at least one required skill.')
    if (importing || saving) return
    setSaving(true)
    try {
      onPrepared(await prepare(brief, meeting?.id))
    } catch {
      setError('Could not save this brief. Check disk access and try again.')
      setSaving(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex min-h-0 flex-col" autoComplete="off" spellCheck={false}>
      <div className="border-b px-6 py-5">
        <Dialog.Title className="text-lg font-semibold">{meeting ? 'Edit meeting' : 'New meeting'}</Dialog.Title>
        <Dialog.Description className="mt-1 text-xs leading-5 text-muted-foreground">
          Create a local interview brief. No call is scheduled. {isTauri() ? 'Your brief and résumé stay on this device until deleted.' : 'Browser previews clear on reload.'}
        </Dialog.Description>
      </div>
      <div className="grid gap-4 overflow-y-auto px-6 py-5 text-[13px] font-medium sm:grid-cols-2">
        <label>Job role<input {...field('role')} maxLength={120} placeholder="Backend engineer" /></label>
        <label>Company (optional)<input {...field('company')} maxLength={100} /></label>
        <label className="sm:col-span-2">Job description
          <textarea {...field('description')} rows={3} maxLength={20000} placeholder="Paste the responsibilities and requirements" />
        </label>
        <label>Required skills<input {...field('skills')} maxLength={800} placeholder="Python, SQL, AWS" /></label>
        <label>Required experience<input {...field('experience')} maxLength={300} placeholder="3+ years in backend development" /></label>
        <div className="sm:col-span-2">
          <div className="flex items-center justify-between">
            <label htmlFor="resume">Résumé</label>
            <input hidden type="file" aria-label="Import résumé" ref={upload} accept=".pdf,.txt"
              onChange={event => {
                const file = event.target.files?.[0]
                event.target.value = ''
                if (file) void importFile(file)
              }} />
            <Button type="button" variant="outline" size="sm" disabled={importing} onClick={() => upload.current?.click()}>
              <Paperclip /> {importing ? 'Reading file…' : 'Import PDF or TXT'}
            </Button>
          </div>
          <textarea id="resume" {...field('resume')} readOnly={importing} rows={5} maxLength={resumeLimit}
            spellCheck={false} placeholder="Paste your résumé or import a file above. Review the text before preparing." />
        </div>
      </div>
      <div className="border-t px-6 py-4">
        {error && <p role="alert" className="mb-3 text-sm text-red-400">{error}</p>}
        <div className="flex items-center justify-end gap-2">
          <Button type="button" variant="ghost" disabled={saving} onClick={onCancel}>Cancel</Button>
          <Button type="submit" disabled={importing || saving}>Prepare meeting <ArrowRight /></Button>
        </div>
      </div>
    </form>
  )
}
