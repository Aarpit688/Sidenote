import * as Dialog from '@radix-ui/react-dialog'
import { CircleHelp, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getRuntimeInfo } from '@/lib/runtime'
import { Button } from './ui/button'

export function About() {
  const [runtime, setRuntime] = useState('Checking runtime…')
  useEffect(() => {
    getRuntimeInfo()
      .then((info) => setRuntime(info ? `Desktop · ${info.platform} · v${info.version}` : 'Browser preview'))
      .catch(() => setRuntime('Runtime unavailable'))
  }, [])
  return (
    <Dialog.Root>
      <Dialog.Trigger asChild>
        <Button variant="ghost" size="icon" aria-label="About Sidenote"><CircleHelp /></Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 bg-black/65" />
        <Dialog.Content className="fixed left-1/2 top-1/2 w-[min(90vw,420px)] -translate-1/2 rounded-2xl border bg-card p-7 shadow-2xl">
          <Dialog.Title className="text-xl font-semibold">About Sidenote</Dialog.Title>
          <Dialog.Description className="my-4 text-sm leading-6 text-muted-foreground">
            This offline demo uses built-in questions and sample answers. No microphone, meeting audio or AI service is connected. Practice progress clears when you leave a session.
          </Dialog.Description>
          <p className="text-xs text-primary">{runtime}</p>
          <Dialog.Close asChild>
            <Button className="absolute top-4 right-4" variant="ghost" size="icon" aria-label="Close"><X /></Button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
