import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'

const OPEN_DELAY_MS = 320
const WARM_WINDOW_MS = 320
const EXIT_MS = 95
const VIEWPORT_MARGIN = 8
const OFFSET_Y = 7

let lastClosedAt = 0
let dismissActive: (() => void) | null = null

export function Tooltip({
  label,
  shortcut,
  children,
}: {
  label: string
  shortcut?: string
  children: ReactNode
}) {
  const id = useId()
  const triggerRef = useRef<HTMLSpanElement>(null)
  const tooltipRef = useRef<HTMLSpanElement>(null)
  const openTimerRef = useRef<number | undefined>(undefined)
  const exitTimerRef = useRef<number | undefined>(undefined)

  const [mounted, setMounted] = useState(false)
  const [open, setOpen] = useState(false)
  const [layout, setLayout] = useState<{ top: number; left: number; origin: string } | null>(null)

  const clearTimers = useCallback(() => {
    if (openTimerRef.current !== undefined) {
      window.clearTimeout(openTimerRef.current)
      openTimerRef.current = undefined
    }
    if (exitTimerRef.current !== undefined) {
      window.clearTimeout(exitTimerRef.current)
      exitTimerRef.current = undefined
    }
  }, [])

  const unmountNow = useCallback(() => {
    clearTimers()
    setOpen(false)
    setMounted(false)
    setLayout(null)
  }, [clearTimers])

  const openNow = useCallback(() => {
    if (dismissActive && dismissActive !== unmountNow) dismissActive()
    dismissActive = unmountNow
    setMounted(true)
    setOpen(true)
  }, [unmountNow])

  const show = (immediate = false) => {
    clearTimers()
    if (immediate || Date.now() - lastClosedAt < WARM_WINDOW_MS) {
      openNow()
      return
    }
    openTimerRef.current = window.setTimeout(openNow, OPEN_DELAY_MS)
  }

  const hide = (instant = false) => {
    clearTimers()
    if (!mounted && !open) return
    lastClosedAt = Date.now()
    if (dismissActive === unmountNow) dismissActive = null
    if (instant) {
      unmountNow()
      return
    }
    setOpen(false)
    exitTimerRef.current = window.setTimeout(() => {
      setMounted(false)
      setLayout(null)
    }, EXIT_MS)
  }

  useEffect(() => () => {
    clearTimers()
    if (dismissActive === unmountNow) dismissActive = null
  }, [clearTimers, unmountNow])

  useLayoutEffect(() => {
    if (!mounted || !triggerRef.current || !tooltipRef.current) return

    const updatePosition = () => {
      const triggerEl = triggerRef.current
      const tipEl = tooltipRef.current
      if (!triggerEl || !tipEl) return

      const rect = triggerEl.getBoundingClientRect()
      const tipWidth = tipEl.offsetWidth
      const tipHeight = tipEl.offsetHeight
      const vw = window.innerWidth
      const vh = window.innerHeight

      const fitsBottom = rect.bottom + OFFSET_Y + tipHeight + VIEWPORT_MARGIN <= vh
      const top = fitsBottom
        ? rect.bottom + OFFSET_Y
        : Math.max(VIEWPORT_MARGIN, rect.top - OFFSET_Y - tipHeight)
      const left = Math.max(
        VIEWPORT_MARGIN,
        Math.min(vw - tipWidth - VIEWPORT_MARGIN, rect.left + rect.width / 2 - tipWidth / 2),
      )
      const originX = Math.max(6, Math.min(tipWidth - 6, rect.left + rect.width / 2 - left))
      const origin = `${originX}px ${fitsBottom ? 0 : tipHeight}px`
      const next = { top: Math.round(top), left: Math.round(left), origin }
      setLayout(prev =>
        prev && prev.top === next.top && prev.left === next.left && prev.origin === next.origin
          ? prev
          : next,
      )
    }

    updatePosition()

    const onEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') unmountNow()
    }
    window.addEventListener('keydown', onEscape)
    window.addEventListener('resize', updatePosition)
    window.addEventListener('scroll', unmountNow, true)
    return () => {
      window.removeEventListener('keydown', onEscape)
      window.removeEventListener('resize', updatePosition)
      window.removeEventListener('scroll', unmountNow, true)
    }
  }, [mounted, label, shortcut, unmountNow])

  return (
    <>
      <span
        ref={triggerRef}
        className="inline-flex shrink-0"
        onMouseEnter={() => show(false)}
        onMouseLeave={() => hide(false)}
        onFocusCapture={() => show(true)}
        onBlurCapture={() => hide(true)}
        onPointerDownCapture={() => hide(true)}
      >
        {children}
      </span>
      {mounted && typeof document !== 'undefined' &&
        createPortal(
          <span
            ref={tooltipRef}
            id={id}
            role="tooltip"
            data-state={open ? 'open' : 'closed'}
            style={{
              top: layout?.top ?? 0,
              left: layout?.left ?? 0,
              transformOrigin: layout?.origin ?? 'center',
              visibility: layout ? 'visible' : 'hidden',
            }}
            className="tooltip-surface pointer-events-none fixed z-[60] flex max-w-[260px] items-center gap-1.5 rounded-[6px] px-2 py-[4.5px] text-[11px] font-medium leading-[14px] tracking-[-0.005em] whitespace-nowrap"
          >
            <span>{label}</span>
            {shortcut && (
              <kbd className="tooltip-kbd rounded-[4px] px-[4px] py-[1px] font-sans text-[10px] font-medium leading-[13px] tracking-[0.01em]">
                {shortcut}
              </kbd>
            )}
          </span>,
          document.body,
        )}
    </>
  )
}
