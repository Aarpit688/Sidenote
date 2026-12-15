import { isTauri } from '@tauri-apps/api/core'
import { getCurrentWindow } from '@tauri-apps/api/window'
import { Copy, Minus, Square, X } from 'lucide-react'
import { useEffect, useState } from 'react'
import { Tooltip } from './ui/tooltip'

export function WindowControls() {
  const [maximized, setMaximized] = useState(false)

  useEffect(() => {
    if (!isTauri()) return
    const appWindow = getCurrentWindow()
    let active = true
    let unlisten: (() => void) | undefined

    appWindow.isMaximized().then((value) => {
      if (active) setMaximized(value)
    }).catch(() => {})

    appWindow.onResized(() => {
      appWindow.isMaximized().then((value) => {
        if (active) setMaximized(value)
      }).catch(() => {})
    }).then((fn) => {
      if (active) {
        unlisten = fn
      } else {
        fn()
      }
    }).catch(() => {})

    return () => {
      active = false
      unlisten?.()
    }
  }, [])

  if (!isTauri()) return null

  const appWindow = getCurrentWindow()

  return (
    <div className="ml-1 flex items-center border-l pl-1">
      <Tooltip label="Minimize" side="bottom">
        <button
          type="button"
          aria-label="Minimize window"
          onClick={() => void appWindow.minimize()}
          className="flex h-8 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-[var(--bg-hover)] hover:text-foreground"
        >
          <Minus size={14} />
        </button>
      </Tooltip>
      <Tooltip label={maximized ? 'Restore' : 'Maximize'} side="bottom">
        <button
          type="button"
          aria-label={maximized ? 'Restore window' : 'Maximize window'}
          onClick={() => void appWindow.toggleMaximize()}
          className="flex h-8 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-[var(--bg-hover)] hover:text-foreground"
        >
          {maximized ? <Copy size={12} /> : <Square size={12} />}
        </button>
      </Tooltip>
      <Tooltip label="Close" side="bottom">
        <button
          type="button"
          aria-label="Close window"
          onClick={() => void appWindow.close()}
          className="flex h-8 w-9 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-red-500/15 hover:text-red-400"
        >
          <X size={14} />
        </button>
      </Tooltip>
    </div>
  )
}
