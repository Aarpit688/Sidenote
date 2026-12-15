import { useEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

type Side = 'top' | 'bottom' | 'right'

export function Tooltip({
  label,
  shortcut,
  side = 'bottom',
  disabled = false,
  fullWidth = false,
  children,
}: {
  label: string
  shortcut?: string
  side?: Side
  disabled?: boolean
  fullWidth?: boolean
  children: ReactNode
}) {
  const triggerRef = useRef<HTMLSpanElement>(null)
  const [open, setOpen] = useState(false)
  const [coords, setCoords] = useState<{ top: number; left: number } | null>(null)
  const timerRef = useRef<number | undefined>(undefined)

  const clearTimer = () => {
    if (timerRef.current !== undefined) {
      window.clearTimeout(timerRef.current)
      timerRef.current = undefined
    }
  }

  const show = (delay: number) => {
    if (disabled) return
    clearTimer()
    if (delay === 0) {
      setOpen(true)
      return
    }
    timerRef.current = window.setTimeout(() => setOpen(true), delay)
  }

  const hide = () => {
    clearTimer()
    setOpen(false)
  }

  useEffect(() => () => clearTimer(), [])

  useEffect(() => {
    if (!open || disabled || !triggerRef.current) return
    const updatePosition = () => {
      const rect = triggerRef.current?.getBoundingClientRect()
      if (!rect) return
      const margin = 8
      if (side === 'right') {
        setCoords({
          top: Math.max(margin, Math.min(window.innerHeight - 36, rect.top + rect.height / 2)),
          left: Math.min(window.innerWidth - margin, rect.right + 8),
        })
      } else if (side === 'top') {
        setCoords({
          top: Math.max(margin, rect.top - 8),
          left: Math.max(margin, Math.min(window.innerWidth - margin, rect.left + rect.width / 2)),
        })
      } else {
        setCoords({
          top: Math.min(window.innerHeight - margin, rect.bottom + 8),
          left: Math.max(margin, Math.min(window.innerWidth - margin, rect.left + rect.width / 2)),
        })
      }
    }
    updatePosition()

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (timerRef.current !== undefined) {
          window.clearTimeout(timerRef.current)
          timerRef.current = undefined
        }
        setOpen(false)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('resize', updatePosition)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('resize', updatePosition)
    }
  }, [open, disabled, side])

  const transform =
    side === 'right'
      ? 'translateY(-50%)'
      : side === 'top'
        ? 'translate(-50%, -100%)'
        : 'translateX(-50%)'

  return (
    <>
      <span
        ref={triggerRef}
        className={fullWidth ? 'flex w-full shrink-0' : 'inline-flex shrink-0'}
        onMouseEnter={() => show(180)}
        onMouseLeave={hide}
        onFocusCapture={() => show(0)}
        onBlurCapture={hide}
        onPointerDownCapture={hide}
      >
        {children}
      </span>
      {open && !disabled && coords && typeof document !== 'undefined' &&
        createPortal(
          <span
            role="tooltip"
            style={{ top: coords.top, left: coords.left, transform }}
            className="popover-surface pointer-events-none fixed z-[60] flex max-w-[260px] items-center gap-2 rounded-lg px-2.5 py-1.5 text-[11.5px] font-medium whitespace-nowrap text-foreground"
          >
            <span>{label}</span>
            {shortcut && (
              <kbd className="rounded border bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
                {shortcut}
              </kbd>
            )}
          </span>,
          document.body,
        )}
    </>
  )
}
