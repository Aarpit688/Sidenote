import * as Dialog from '@radix-ui/react-dialog'
import { Channel, invoke, isTauri } from "@tauri-apps/api/core"
import { useAudio } from "@/features/audio/audio"
import { ArrowDownToLine, CircleHelp, X } from 'lucide-react'
import { useEffect, useState, useRef, useCallback } from 'react'
import { getRuntimeInfo } from '@/lib/runtime'
import { Button } from './ui/button'
import { NotificationsPopover } from './Popovers'
import { Tooltip } from './ui/tooltip'

type UpdateInfo = { published?: string; latest: string; available: boolean; configured: boolean }

export function About() {
  const [open, setOpen] = useState(false)
  const [info, setInfo] = useState<UpdateInfo>()
  const [phase, setPhase] = useState<'idle' | 'checking' | 'failed' | 'installing' | 'retry'>('idle')
  const [percent, setPercent] = useState(0)
  const capturing = useAudio(state => state.phase !== 'idle')
  const installing = phase === 'installing'
  const checking = useRef(false)
  const check = useCallback(async () => {
    if (checking.current) return
    checking.current = true
    setPhase('checking')
    try {
      const result = await invoke<UpdateInfo>('check_update')
      if (!result?.latest) throw Error()
      setInfo(result)
      setPhase('idle')
    } catch { setPhase('failed') } finally { checking.current = false }
  }, [])
  useEffect(() => {
    if (!isTauri() || installing) return
    const initial = info ? undefined : window.setTimeout(() => void check(), 1500)
    const interval = window.setInterval(() => void check(), 6 * 60 * 60 * 1000)
    return () => { clearTimeout(initial); clearInterval(interval) }
  }, [check, installing, info])
  async function install() {
    if (!info?.available || capturing || installing) return
    setPercent(0)
    setPhase('installing')
    const progress = new Channel<number>()
    progress.onmessage = setPercent
    try { await invoke('install_update', { version: info.latest, progress }) }
    catch { setPhase('retry') }
  }
  const [runtime, setRuntime] = useState('Checking version…')
  useEffect(() => {
    getRuntimeInfo()
      .then((info) => setRuntime(info ? `${info.platform === 'windows' ? 'Windows' : info.platform} · v${info.version}` : 'Browser preview'))
      .catch(() => setRuntime('Version unavailable'))
  }, [])
  return (
    <Dialog.Root open={open} onOpenChange={value => { if (!installing) setOpen(value) }}>
      <NotificationsPopover release={info} runtime={runtime} phase={phase} refresh={check} review={() => setOpen(true)} />
      {info?.available && <Button size="sm" variant="secondary" onClick={() => setOpen(true)}><ArrowDownToLine />Update to v{info.latest}</Button>}
      <Tooltip label="About Sidenote" side="bottom">
        <Dialog.Trigger asChild>
          <Button variant="ghost" size="icon" aria-label="About Sidenote">
            <CircleHelp />
          </Button>
        </Dialog.Trigger>
      </Tooltip>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/55" />
        <Dialog.Content className="popover-surface fixed left-1/2 top-1/2 z-50 max-h-[90dvh] w-[min(92vw,360px)] overflow-y-auto text-center -translate-x-1/2 -translate-y-1/2 rounded-2xl p-6">
          <img src="/sidenote.svg" alt="" width={52} height={52} className="mx-auto mb-3" />
          <Dialog.Title className="text-xl font-semibold tracking-tight"><span className="sr-only">About </span>Sidenote</Dialog.Title>
          <Dialog.Description className="mt-1 text-sm text-muted-foreground">Published by hemanshulabs</Dialog.Description>
          <p className="mt-3 text-xs font-medium tabular-nums">{runtime}</p>
          {isTauri() && <div className="mt-5 flex flex-col items-center gap-3 border-t pt-4 text-sm">
            <p role="status" className="text-muted-foreground">
              {installing ? (percent === 100 ? 'Installing and restarting...' : 'Downloading update...')
                : phase === 'checking' ? 'Checking for updates...'
                : phase === 'failed' ? 'Unable to check for updates. Try again later.'
                : phase === 'retry' ? 'Update failed. Your current version is unchanged.'
                : info?.available ? 'Version ' + info.latest + ' is available.'
                : info ? 'Your app is up to date.' : 'Updates are checked automatically.'}
            </p>
            {installing ? <progress className="w-full" max={100} value={percent || undefined} aria-label="Download progress" /> : <>
              {info?.available && (info.configured ? <>
                <p className="text-xs">{capturing ? 'Stop audio capture before updating.' : 'Sidenote will close and restart after installation.'}</p>
                <Button disabled={capturing || phase === 'checking'} onClick={() => void install()}>Update and restart</Button>
              </> : <p>In-app installation is unavailable in this build.</p>)}
              <Button variant="ghost" size="sm" disabled={phase === 'checking'} onClick={() => void check()}>Check for updates</Button>
            </>}
          </div>}
          <Dialog.Close asChild>
            <Button disabled={installing} className="absolute top-3 right-3" variant="ghost" size="icon" aria-label="Close">
              <X />
            </Button>
          </Dialog.Close>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
