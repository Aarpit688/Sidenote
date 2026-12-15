import { invoke } from '@tauri-apps/api/core'
import { CheckCircle2, ExternalLink, Headphones, Info, Monitor, Pause, Play, RefreshCw, Square } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { message, phaseLabel, sourceName, useAudio, type Source } from './audio'

export function AudioSources({ back, preflight }: { back: () => void; preflight: () => Promise<void> }) {
  const { supported, source, phase, level, speech, error, busy, control } = useAudio()
  const [available, setAvailable] = useState<Source[]>([])
  const [selected, setSelected] = useState<Source>()
  const [consent, setConsent] = useState(false)
  const [loading, setLoading] = useState(false)
  const [issue, setIssue] = useState('')
  const idle = phase === 'idle'
  const locked = !idle || busy || loading

  const hasMeet = available.some(item => item.kind === 'meet')
  const hasZoom = available.some(item => item.kind === 'zoom')

  const refresh = useCallback(async (launch = false) => {
    setLoading(true)
    setIssue('')
    setSelected(undefined)
    setConsent(false)
    try {
      if (launch) {
        await invoke('open_meet')
        await new Promise(resolve => setTimeout(resolve, 1200))
      }
      const results = await invoke<Source[]>('audio_sources')
      setAvailable(results)
      if (launch) {
        const meet = results.find(item => item.kind === 'meet')
        if (!meet) setIssue(message('launch_failed'))
        setSelected(meet)
      }
    } catch (code) {
      setAvailable([])
      setIssue(message(code))
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!supported) return
    const timer = window.setTimeout(() => void refresh(), 0)
    return () => window.clearTimeout(timer)
  }, [supported, refresh])

  const readinessHint = !selected
    ? 'Select a meeting source in Step 2 first.'
    : !consent
      ? 'Confirm permission above to enable capture.'
      : 'Ready to measure playback levels locally.'

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[22px] font-semibold tracking-tight">Audio sources</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Choose a meeting window to monitor locally, then verify your screen-share visibility.
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={back}>Back to Home</Button>
      </div>

      <section className="space-y-5 rounded-2xl border bg-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Headphones size={17} className="text-muted-foreground" />
            <div>
              <h3 className="text-sm font-semibold">Meeting playback</h3>
              <p className="text-xs text-muted-foreground">
                Measures playback from one app only — microphone stays off.
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border bg-workspace px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
              <span
                className={cn(
                  'size-1.5 rounded-full',
                  phase === 'live' ? 'bg-emerald-500' : phase === 'paused' || phase === 'starting' ? 'bg-amber-500' : 'bg-muted-foreground/50',
                )}
              />
              {phaseLabel[phase]}
            </span>
            {supported && idle && (
              <Button variant="ghost" size="sm" disabled={locked} onClick={() => void refresh()}>
                <RefreshCw className={cn(loading && 'animate-spin')} /> Refresh
              </Button>
            )}
          </div>
        </div>

        {supported === null ? (
          <p className="text-sm text-muted-foreground">Checking desktop support…</p>
        ) : !supported ? (
          <div className="rounded-xl border bg-workspace p-4 text-sm text-muted-foreground">
            <p className="font-medium text-foreground">Desktop app required for audio capture</p>
            <p className="mt-1 text-xs leading-5">
              Playback capture requires the Windows desktop app. The browser preview has no audio access.
            </p>
          </div>
        ) : idle ? (
          <div className="space-y-5">
            <div className="space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <span className="flex size-5 items-center justify-center rounded-full bg-secondary text-[11px]">1</span>
                <span>Open your meeting app</span>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="flex flex-col justify-between gap-3 rounded-xl border bg-workspace p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[13px] font-semibold">Google Meet (Chrome)</p>
                      <span className="rounded-md border bg-card px-2 py-0.5 text-[11px] text-muted-foreground">
                        {hasMeet ? 'Detected' : 'Not open'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                      Launches an isolated Chrome window so your regular browser tabs and audio stay excluded.
                    </p>
                  </div>
                  {!hasMeet && (
                    <Button variant="outline" size="sm" className="self-start" disabled={locked} onClick={() => void refresh(true)}>
                      Open Meet <ExternalLink />
                    </Button>
                  )}
                </div>

                <div className="flex flex-col justify-between gap-3 rounded-xl border bg-workspace p-4">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-[13px] font-semibold">Zoom desktop app</p>
                      <span className="rounded-md border bg-card px-2 py-0.5 text-[11px] text-muted-foreground">
                        {hasZoom ? 'Detected' : 'Not open'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-5 text-muted-foreground">
                      For Zoom, open the desktop app and choose Refresh to detect its audio stream.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                  <span className="flex size-5 items-center justify-center rounded-full bg-secondary text-[11px]">2</span>
                  <span>Select which window to monitor</span>
                </div>
                {available.length > 0 && (
                  <span className="text-xs text-muted-foreground">
                    {available.length} {available.length === 1 ? 'source found' : 'sources found'}
                  </span>
                )}
              </div>

              {available.length > 0 ? (
                <div className="space-y-2">
                  {available.map(item => {
                    const isSelected = selected === item
                    return (
                      <label
                        key={item.stamp + item.pid}
                        className={cn(
                          'flex cursor-pointer items-center justify-between gap-3 rounded-xl border bg-workspace px-4 py-3 text-[13px] transition-colors',
                          isSelected ? 'border-[var(--accent-toggle)] bg-card-elevated' : 'hover:bg-[var(--bg-hover)]',
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <input
                            type="radio"
                            name="source"
                            className="accent-[var(--accent-toggle)]"
                            disabled={locked}
                            checked={isSelected}
                            onChange={() => {
                              setSelected(item)
                              setConsent(false)
                            }}
                          />
                          <span>
                            <span className="font-medium text-foreground">{sourceName(item)}</span>
                            <span className="block text-xs text-muted-foreground">
                              {item.kind === 'meet' ? 'Isolated Chrome meeting window' : 'Zoom desktop client'}
                            </span>
                          </span>
                        </span>
                        <span
                          className={cn(
                            'rounded-md border px-2 py-0.5 font-mono text-[11px]',
                            isSelected
                              ? 'border-transparent bg-[var(--bg-active-pill)] font-semibold text-[var(--fg-active-pill)]'
                              : 'bg-card text-muted-foreground',
                          )}
                        >
                          Process {item.pid}
                        </span>
                      </label>
                    )
                  })}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed bg-workspace px-4 py-6 text-center">
                  <p className="text-sm font-medium text-foreground">No meeting windows detected</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {loading
                      ? 'Scanning for Google Meet and Zoom…'
                      : 'Click Open Meet above or launch Zoom, then click Refresh.'}
                  </p>
                </div>
              )}
            </div>

            <div className="space-y-3 rounded-xl border bg-workspace p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-foreground">
                <span className="flex size-5 items-center justify-center rounded-full bg-secondary text-[11px]">3</span>
                <span>Confirm scope &amp; start</span>
              </div>

              <div className="flex items-start gap-2 text-xs leading-5 text-muted-foreground">
                <Info size={14} className="mt-0.5 shrink-0" />
                <p>
                  Sidenote measures all sound from the selected app and its child processes, including notifications and shared media. Local English transcription runs when the speech runtime is installed. No microphone access, recordings or cloud requests.
                </p>
              </div>

              <label className={cn('flex items-center gap-2.5 text-[13px]', !selected && 'opacity-50')}>
                <input
                  type="checkbox"
                  className="accent-[var(--accent-toggle)]"
                  disabled={!selected || locked}
                  checked={consent}
                  onChange={event => setConsent(event.target.checked)}
                />
                <span>I have permission to process and locally transcribe this meeting’s audio.</span>
              </label>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Button
                  disabled={!selected || !consent || locked}
                  onClick={() => {
                    void control('start', selected, consent)
                    setConsent(false)
                  }}
                >
                  Start capture
                </Button>
                <span className="text-xs text-muted-foreground">{readinessHint}</span>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="rounded-xl border bg-workspace p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle2 size={15} className={phase === 'live' ? 'text-emerald-500' : 'text-muted-foreground'} />
                  <span className="font-medium">
                    {source ? sourceName(source) : 'Meeting audio'}
                  </span>
                  {source && (
                    <span className="rounded-md border bg-card px-2 py-0.5 font-mono text-[11px] text-muted-foreground">
                      Process {source.pid}
                    </span>
                  )}
                </div>
                <span className="font-mono text-xs text-muted-foreground">
                  {phase === 'live' ? `${level}% level` : phaseLabel[phase]}
                </span>
              </div>

              <div className="grid grid-cols-24 gap-1" aria-hidden="true">
                {Array.from({ length: 24 }, (_, index) => {
                  const threshold = ((index + 1) / 24) * 100
                  const active = level >= threshold
                  return (
                    <span
                      key={index}
                      className={cn(
                        'h-2.5 rounded-xs transition-colors duration-100',
                        active ? 'bg-emerald-500' : 'bg-secondary',
                      )}
                    />
                  )
                })}
              </div>

              <p className="text-xs leading-5 text-muted-foreground">
                {phase === 'live' && (speech ? 'Local English transcription active. Activate a meeting to see detected questions.' : 'Levels only. Local transcription is unavailable.')}
                {phase === 'paused' && 'Capture released. Resume reconnects to this source only.'}
                {phase === 'starting' && 'Connecting to the selected app…'}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(phase === 'paused' || phase === 'live') && (
                <Button
                  disabled={busy}
                  variant={phase === 'paused' ? 'primary' : 'secondary'}
                  onClick={() => void control(phase === 'paused' ? 'resume' : 'pause', undefined, true)}
                >
                  {phase === 'paused' ? <Play size={14} /> : <Pause size={14} />}
                  {phase === 'paused' ? 'Resume' : 'Pause'}
                </Button>
              )}
              <Button disabled={busy} variant="outline" onClick={() => void control('stop')}>
                <Square size={13} />
                {error ? 'Reset' : 'Stop'}
              </Button>
              <span className="text-xs text-muted-foreground">
                Stop releases audio capture and returns to source selection.
              </span>
            </div>
          </div>
        )}

        {(error || issue) && <p className="text-sm text-red-400" role="alert">{error || issue}</p>}
      </section>

      <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-6">
        <div className="max-w-lg space-y-1">
          <div className="flex items-center gap-2">
            <h3 className="text-sm font-semibold">Screen-share check</h3>
            <span className="rounded-md border bg-workspace px-2 py-0.5 text-[11px] text-muted-foreground">
              Preflight test
            </span>
          </div>
          <p className="text-xs leading-5 text-muted-foreground">
            Preview the meeting overlay with a sample answer. Ask another participant whether they can see the overlay or its timer while you share.
          </p>
          {!idle && (
            <p className="pt-1 text-xs text-muted-foreground">
              Stop active audio capture above before running the screen-share check.
            </p>
          )}
        </div>
        <Button
          disabled={locked}
          variant="outline"
          onClick={() => {
            setLoading(true)
            void preflight().catch(() => {
              setIssue('Could not open the test overlay.')
              setLoading(false)
            })
          }}
        >
          <Monitor /> Test overlay
        </Button>
      </section>
    </div>
  )
}
