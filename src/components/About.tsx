import * as Dialog from '@radix-ui/react-dialog'
import { CircleHelp, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { getRuntimeInfo } from '@/lib/runtime'
import { Button } from './ui/button'
import { Tooltip } from './ui/tooltip'

export function About() {
  const [runtime, setRuntime] = useState('Checking version…')
  useEffect(() => {
    getRuntimeInfo()
      .then((info) => setRuntime(info ? `Sidenote for ${info.platform === 'windows' ? 'Windows' : info.platform} · v${info.version}` : 'Browser preview'))
      .catch(() => setRuntime('Version unavailable'))
  }, [])
  return (
    <Dialog.Root>
      <Tooltip label="About Sidenote" side="bottom">
        <Dialog.Trigger asChild>
          <Button variant="ghost" size="icon" aria-label="About Sidenote">
            <CircleHelp />
          </Button>
        </Dialog.Trigger>
      </Tooltip>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/55" />
        <Dialog.Content className="popover-surface fixed left-1/2 top-1/2 z-50 w-[min(92vw,420px)] -translate-x-1/2 -translate-y-1/2 rounded-2xl p-6">
          <Dialog.Title className="text-lg font-semibold">About Sidenote</Dialog.Title>
          <Dialog.Description className="my-4 text-sm leading-6 text-muted-foreground">
            Sidenote uses your resume and job description to suggest interview answers. Optional transcription and AI features run on your device.
          </Dialog.Description>
          <div className="flex items-center justify-between rounded-xl border bg-card px-3.5 py-2.5 text-xs">
            <span className="text-muted-foreground">Version</span>
            <span className="font-medium text-foreground">{runtime}</span>
          </div>
          <Dialog.Close asChild>
            <Button className="absolute top-4 right-4" variant="ghost" size="icon" aria-label="Close">
              <X />
            </Button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
