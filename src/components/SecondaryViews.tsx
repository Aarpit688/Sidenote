import { EyeOff, Lock, MicOff, ShieldCheck } from 'lucide-react'
import { Button } from './ui/button'
import type { NavTab } from './Sidebar'

export function SecondaryView({
  tab,
  onReturnHome,
}: {
  tab: Exclude<NavTab, 'home' | 'meetings'>
  onReturnHome: () => void
}) {
  if (tab === 'shortcuts') {
    return (
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-[22px] font-semibold tracking-tight">Keyboard controls</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Windows overlay shortcuts work during a session even when another app has focus. Other shortcuts require Sidenote focus.
            </p>
          </div>
          <Button variant="outline" size="sm" onClick={onReturnHome}>
            Back to Home
          </Button>
        </div>
        <div className="divide-y rounded-2xl border bg-card">
          {[
            ['Ctrl + Shift + F8', 'Focus the overlay, then use Tab and Enter to operate controls'],
            ['Ctrl + Shift + F9', 'Hide or show the overlay content'],
            ['Ctrl + Shift + F10 / F11', 'Scroll the overlay up or down'],
            ['Ctrl + B', 'Toggle sidebar'],
            ['Ctrl + 1 / 2 / 3 / 4', 'Switch between Home, Audio sources, Shortcuts, and Privacy'],
            ['Tab / Shift + Tab', 'Move between controls'],
            ['Enter / Space', 'Activate the focused control'],
            ['Escape', 'Hide the focused answer overlay or dismiss a dialog'],
          ].map(([keys, desc]) => (
            <div key={keys} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <span className="text-sm text-muted-foreground">{desc}</span>
              <kbd className="rounded-md border bg-secondary px-2.5 py-1 font-mono text-xs">{keys}</kbd>
            </div>
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-[22px] font-semibold tracking-tight">Privacy &amp; safety</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Core guarantees from the Sidenote product and architecture specs.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={onReturnHome}>
          Back to Home
        </Button>
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          { icon: MicOff, title: 'No passive capture', body: 'Microphone stays off; selected source requires explicit start.' },
          { icon: EyeOff, title: 'Screen sharing', body: 'This window may be visible when sharing your screen.' },
          { icon: Lock, title: 'Local storage', body: 'Desktop saves briefs, résumés, agent profiles and preferences. Live audio, transcripts and answers are not saved.' },
        ].map(({ icon: Icon, title, body }) => (
          <div key={title} className="rounded-2xl border bg-card p-4">
            <Icon size={16} className="text-muted-foreground" />
            <p className="mt-3 text-sm font-semibold">{title}</p>
            <p className="mt-1 text-xs leading-5 text-muted-foreground">{body}</p>
          </div>
        ))}
      </div>
      <div className="flex items-center gap-2.5 rounded-2xl border bg-card p-4 text-xs text-muted-foreground">
        <ShieldCheck size={15} className="shrink-0 text-muted-foreground" />
        <span>Transcription and optional AI answers run locally. Review suggestions before using them.</span>
      </div>
    </div>
  )
}
