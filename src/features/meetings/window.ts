import { loadAppearance } from './appearance'
import { isTauri } from '@tauri-apps/api/core'
import { register, unregister } from '@tauri-apps/plugin-global-shortcut'
import { currentMonitor, getCurrentWindow, LogicalSize, PhysicalPosition } from '@tauri-apps/api/window'

// Reuse the main window so the résumé never crosses into a second webview.
export async function enterOverlay() {
  if (!isTauri()) return async () => {}
  const window = getCurrentWindow()
  let shadowDisabled = false
  let skipped = false
  const keys: string[] = []
  let closing = false
  const maximized = await window.isMaximized()
  if (maximized) await window.unmaximize()
  const [size, position, monitor] = await Promise.all([
    window.innerSize(), window.outerPosition(), currentMonitor(),
  ]).catch(async error => {
    if (maximized) await window.maximize()
    throw error
  })

  async function restore() {
    closing = true
    // Attempt every cleanup step even if a display has been disconnected.
    const results = await Promise.allSettled([
      window.setAlwaysOnTop(false),
      ...(skipped ? [window.setSkipTaskbar(false)] : []),
      ...keys.map(key => unregister(key)),
      shadowDisabled ? window.setShadow(true) : Promise.resolve(),
      window.setContentProtected(false),
      window.setMinSize(new LogicalSize(760, 560)),
    ])
    await window.setSize(size)
    await window.setPosition(position)
    if (maximized) await window.maximize()
    if (results.some(result => result.status === 'rejected')) throw new Error('restore')
  }

  try {
    await window.setContentProtected(true)
    // On Windows the undecorated window shadow also draws an outer frame.
    // Older running desktop builds may lack this capability until restarted.
    shadowDisabled = await window.setShadow(false).then(() => true, () => false)
    await window.setMinSize(new LogicalSize(360, 56))
    const available = monitor ? monitor.workArea.size.width / monitor.scaleFactor - 48 : 900
    await window.setSize(new LogicalSize(Math.min(loadAppearance().width, Math.max(360, available)), 200))
    if (monitor) {
      const { position, size } = monitor.workArea
      const margin = Math.round(24 * monitor.scaleFactor)
      const width = (await window.outerSize()).width
      await window.setPosition(new PhysicalPosition(
        position.x + Math.max(0, size.width - width - margin), position.y + margin,
      ))
    }
    await window.setAlwaysOnTop(true)
    // Keep the taskbar fallback when the keyboard entry point is unavailable.
    for (const action of ['focus', 'toggle', 'up', 'down'] as const) {
      const key = 'Ctrl+Shift+' + { focus: 'F8', toggle: 'F9', up: 'F10', down: 'F11' }[action]
      try {
        await register(key, event => {
          if (closing || event.state !== 'Pressed') return
          if (action === 'focus') void window.setFocus().catch(() => {})
          else globalThis.dispatchEvent(new CustomEvent('overlay-control', { detail: action }))
        })
        keys.push(key)
        if (action === 'focus') {
          await window.setSkipTaskbar(true)
          skipped = true
        }
      } catch {
        // An occupied shortcut must not block other controls.
      }
    }
    return restore
  } catch (error) {
    await restore()
    throw error
  }
}
