import { ArrowRight, Download, Moon, Search, Sparkles, Sun, X } from 'lucide-react'
import { useEffect, useState } from 'react'

export function CommandPalette({
  open,
  theme,
  onClose,
  onNavigate,
  onToggleTheme,
}: {
  open: boolean
  theme: 'dark' | 'light'
  onClose: () => void
  onNavigate: (target: 'overview' | 'features' | 'preview' | 'download') => void
  onToggleTheme: () => void
}) {
  const [query, setQuery] = useState('')

  useEffect(() => {
    if (!open) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [open, onClose])

  if (!open) return null

  const items = [
    { id: 'overview', label: 'Overview', detail: 'About Sidenote', action: () => onNavigate('overview') },
    { id: 'preview', label: 'Interactive Overlay Preview', detail: 'Explore sample questions and answers', action: () => onNavigate('preview') },
    { id: 'features', label: 'Features', detail: 'Resume matching, audio and AI options', action: () => onNavigate('features') },
    { id: 'download', label: 'Download for Windows 11', detail: 'Latest installer, checksum and setup guide', icon: Download, action: () => onNavigate('download') },
    {
      id: 'theme',
      label: theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode',
      detail: 'Toggle appearance theme',
      icon: theme === 'dark' ? Sun : Moon,
      action: onToggleTheme,
    },
  ].filter(item => {
    const q = query.trim().toLowerCase()
    return !q || item.label.toLowerCase().includes(q) || item.detail.toLowerCase().includes(q)
  })

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 px-4 pt-24"
      role="dialog"
      aria-modal="true"
      aria-label="Quick navigation"
      onClick={onClose}
    >
      <div
        className="panel-enter w-full max-w-lg overflow-hidden rounded-lg border border-border-accent bg-elevated"
        onClick={event => event.stopPropagation()}
      >
        <div className="flex items-center gap-2.5 border-b px-3.5 py-2.5">
          <Search size={16} className="shrink-0 text-muted" />
          <input
            type="text"
            value={query}
            onChange={event => setQuery(event.target.value)}
            placeholder="Type a command or jump to section…"
            aria-label="Search commands"
            autoFocus
            className="min-w-0 flex-1 bg-transparent text-sm text-foreground placeholder:text-muted focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="rounded p-1 text-muted hover:bg-[var(--bg-hover)] hover:text-foreground"
          >
            <X size={15} />
          </button>
        </div>

        <ul className="max-h-72 divide-y overflow-y-auto p-1.5">
          {items.length > 0 ? (
            items.map(item => {
              const Icon = item.icon ?? Sparkles
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    onClick={() => {
                      item.action()
                      setQuery('')
                      onClose()
                    }}
                    className="flex w-full items-center justify-between gap-3 rounded-md px-3 py-2.5 text-left transition-colors hover:bg-[var(--bg-hover)]"
                  >
                    <div className="flex min-w-0 items-center gap-3">
                      <Icon size={15} className="shrink-0 text-primary" />
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-foreground">{item.label}</p>
                        <p className="truncate text-xs text-muted">{item.detail}</p>
                      </div>
                    </div>
                    <ArrowRight size={14} className="shrink-0 text-muted" />
                  </button>
                </li>
              )
            })
          ) : (
            <li className="px-3 py-6 text-center text-xs text-muted">No matching pages or actions.</li>
          )}
        </ul>
      </div>
    </div>
  )
}
