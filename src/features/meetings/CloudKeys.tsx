import { invoke, isTauri } from '@tauri-apps/api/core'
import { useState } from 'react'
import { Button } from '@/components/ui/button'

import { useSlots } from './useSlots'

export function CloudKeys() {
  const { slots, error, setError, refresh } = useSlots()
  const [busy, setBusy] = useState(false)
  const [remove, setRemove] = useState<number>()
  if (!isTauri()) return null

  async function change(args: {slot: number} | {key: string}) {
    setBusy(true)
    setError('')
    try {
      await invoke('slot' in args ? 'groq_remove' : 'groq_add', args)
      setRemove(undefined)
      await refresh()
    } catch (code) {
      setError(code === 'duplicate_key' ? 'This key is already saved.' : 'Could not update your keys. Check the key and try again.')
    } finally { setBusy(false) }
  }

  return (
    <section className="space-y-3 border-t pt-5 text-sm">
      <h3 className="font-semibold">Answer models</h3>
      <p className="text-muted-foreground">Local by default. Add a Groq key to use GPT-OSS 20B with permission for individual meetings. Your Groq plan determines limits and charges.</p>
      <p className="text-xs leading-5 text-muted-foreground">Keys stay in Windows Credential Manager. Use one key per independently authorized organization. Keys in the same organization share limits.</p>
      {slots.map(slot => (
        <div className="flex items-center justify-between gap-2" key={slot}>
          <span>{remove === slot ? 'Remove this key from this device?' : 'Groq key ' + slot}</span>
          <div>
            {remove === slot && <Button size="sm" variant="ghost" onClick={() => setRemove(undefined)}>Cancel</Button>}
            <Button size="sm" variant="secondary" disabled={busy} onClick={() => remove === slot ? void change({slot}) : setRemove(slot)}>
              {remove === slot ? 'Confirm removal' : 'Remove'}
            </Button>
          </div>
        </div>
      ))}
      {slots.length < 5 && <form className="flex gap-2" autoComplete="off" onSubmit={event => {
        event.preventDefault()
        const input = event.currentTarget.elements.namedItem('credential') as HTMLInputElement
        const key = input.value.trim()
        input.value = ''
        void change({key})
      }}>
        <input name="credential" type="password" autoComplete="new-password" required minLength={16} maxLength={512}
          aria-label="Groq API key" placeholder="Groq API key" className="min-w-0 flex-1 rounded-lg border bg-card px-3" />
        <Button disabled={busy}>Add key</Button>
      </form>}
      {error && <p role="alert">{error}</p>}
    </section>
  )
}
