import { isTauri } from '@tauri-apps/api/core'
import { currentMonitor, getCurrentWindow, LogicalSize, PhysicalPosition } from '@tauri-apps/api/window'
import { Check, Eye, EyeOff, GripVertical, MessageCircle, Pencil, X } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type FormEvent, type ReactNode } from 'react'
import { useAudio } from '@/features/audio/audio'
import { CaptureControls } from '@/features/audio/CaptureControls'
import { answerForQuestion, openingQuestion } from './answer'
import type { Meeting } from './meetings'
import { fonts, loadAppearance, saveAppearance, type Appearance } from './appearance'
import { useLocalAnswer } from './localAnswer'
import { OverlaySettings } from './OverlaySettings'
import { AnswerContent } from './AnswerContent'
import './overlay.css'

type OverlayProps = {
  meeting: Pick<Meeting, 'brief' | 'agent' | 'localAI' | 'cloudSlots'>
  title?: ReactNode
  onEnd: () => void | Promise<void>
}

export function Overlay({ meeting, title, onEnd }: OverlayProps) {
  const [hidden, setHidden] = useState(false)
  const [ending, setEnding] = useState(false)
  const phase = useAudio(state => state.phase)
  const [manualSession] = useState(phase === 'idle')
  const detected = useAudio(state => !title && state.phase === 'live' ? state.question : null)
  const [previous, setPrevious] = useState(detected)
  const [question, setQuestion] = useState(() => detected || openingQuestion(meeting))
  const [editing, setEditing] = useState(false)
  const [draftQuestion, setDraftQuestion] = useState(question)
  const [adjusting, setAdjusting] = useState(false)
  const [appearance, setAppearance] = useState(loadAppearance)
  const { answerOnly, opacity, textSize, width, maxHeight } = appearance
  const previousWidth = useRef(width)
  const [customAnswer, setCustomAnswer] = useState('')
  const [answerDraft, setAnswerDraft] = useState<string | null>(null)
  const editingAnswer = answerDraft !== null
  const answerButton = useRef<HTMLButtonElement>(null)
  const header = useRef<HTMLElement>(null)
  const scroll = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const editButton = useRef<HTMLButtonElement>(null)
  const settingsButton = useRef<HTMLButtonElement>(null)
  const collapsed = hidden || ending
  if (previous !== detected && (!editing && !editingAnswer || !detected)) {
    setPrevious(detected)
    setQuestion(detected || openingQuestion(meeting))
    setCustomAnswer('')
    setDraftQuestion('')
    setAnswerDraft(null)
    setEditing(false)
  }
  const slots = question === openingQuestion(meeting) ? undefined : meeting.cloudSlots
  const generated = useLocalAnswer(meeting, question, (!!meeting.localAI || !!slots?.length) && !title && !collapsed &&
    !editing && !editingAnswer && !customAnswer && previous === detected &&
    (phase === 'live' || (manualSession && phase === 'idle')), slots)
  const answer = customAnswer || generated?.text || (generated?.phase === 'writing' ? '…' : answerForQuestion(meeting, question))
  const heightLimit = adjusting ? Math.max(480, maxHeight) : maxHeight

  function updateAppearance(patch: Partial<Appearance>) {
    const next = { ...appearance, ...patch }
    setAppearance(next)
    saveAppearance(next)
  }

  useLayoutEffect(() => {
    if (!isTauri() || ending || previousWidth.current === width) return
    const desktop = getCurrentWindow()
    let cancelled = false
    // Preserve a dragged position unless the new width would extend past the monitor.
    void Promise.all([currentMonitor(), desktop.outerPosition()]).then(async ([monitor, position]) => {
      if (cancelled) return
      const scale = monitor?.scaleFactor ?? 1
      const area = monitor?.workArea
      const target = area ? Math.min(width, Math.max(360, area.size.width / scale - 48)) : width
      if (area) {
        const right = area.position.x + area.size.width
        const x = Math.max(area.position.x, right - Math.round((target + 24) * scale))
        if (position.x > x) await desktop.setPosition(new PhysicalPosition(x, position.y))
      }
      if (cancelled) return
      await desktop.setSize(new LogicalSize(target, window.innerHeight))
      previousWidth.current = width
    }).catch(() => {})
    return () => { cancelled = true }
  }, [width, ending])

  useLayoutEffect(() => {
    if (!isTauri() || ending || !header.current) return
    // Measure the unscrolled content, including changes after fonts load.
    const desktop = getCurrentWindow()
    function resize() {
      const height = (header.current?.offsetHeight ?? 0) + (content.current?.offsetHeight ?? 0) + 2
      const target = Math.min(heightLimit, Math.max(56, height))
      if (window.innerHeight !== target) {
        void desktop.setSize(new LogicalSize(window.innerWidth, target)).catch(() => {})
      }
    }
    const observer = new ResizeObserver(resize)
    observer.observe(header.current)
    if (content.current) observer.observe(content.current)
    return () => observer.disconnect()
  }, [collapsed, ending, heightLimit])

  useLayoutEffect(() => {
    scroll.current?.scrollTo({ top: 0 })
  }, [question, editing, answerOnly, editingAnswer])

  function finishEditing() {
    setEditing(false)
    requestAnimationFrame(() => editButton.current?.focus())
  }

  function finishAnswer() {
    setAnswerDraft(null)
    requestAnimationFrame(() => answerButton.current?.focus())
  }

  function hide() {
    setAnswerDraft(null)
    setHidden(true)
    setEditing(false)
    setAdjusting(false)
  }

  useEffect(() => {
    function control(event: Event) {
      if (ending) return
      const action = (event as CustomEvent).detail
      if (action === 'toggle') {
        if (hidden) setHidden(false)
        else hide()
      } else if (action === 'up' || action === 'down') {
        scroll.current?.scrollBy({ top: action === 'up' ? -100 : 100 })
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.repeat) return
      if (editingAnswer) {
        finishAnswer()
      } else if (editing) {
        finishEditing()
      } else if (adjusting) {
        setAdjusting(false)
        settingsButton.current?.focus()
      } else {
        hide()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('overlay-control', control)
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('overlay-control', control)
    }
  }, [editing, adjusting, editingAnswer, hidden, ending])

  function saveQuestion(event: FormEvent) {
    event.preventDefault()
    const next = draftQuestion.trim()
    if (!next) return
    if (next !== question) setCustomAnswer('')
    setQuestion(next)
    finishEditing()
  }

  const panel = {
    backgroundColor: `rgb(${appearance.background.slice(1).match(/../g)?.map(hex => parseInt(hex, 16)).join(' ')} / ${opacity}%)`,
    borderRadius: appearance.radius,
    '--overlay-width': width + 'px',
    '--overlay-height': heightLimit + 'px',
    '--overlay-font': fonts[appearance.font],
    '--overlay-accent': appearance.accent,
    '--overlay-padding': appearance.padding + 'px',
  } as CSSProperties

  return (
    <div className="overlay-stage" data-desktop={isTauri()}>
      <main
        aria-label="Meeting overlay"
        className="overlay-card meeting-overlay"
        style={panel}
        data-border={appearance.border}
        data-marker={appearance.marker}
        data-shaded={opacity < 60 || appearance.background !== '#0d0e10'}
        data-hidden={collapsed}
      >
        <header ref={header} data-tauri-drag-region>
          <div className="overlay-bar" data-tauri-drag-region>
            <div className="overlay-grip" title="Drag to move" data-tauri-drag-region>
              <GripVertical size={17} />
              <span data-tauri-drag-region>{collapsed ? 'Overlay hidden' : appearance.showRole && (title ?? meeting.brief.role)}</span>
            </div>
            {generated && <span className="overlay-ai-status text-xs" role="status">
              {generated.cloud ? (generated.phase === 'writing' ? 'Groq…' : 'Groq draft')
                : generated.phase === 'fallback' ? 'Resume only'
                : generated.phase === 'writing' ? 'Local…' : 'Local draft'}
            </span>}
            <CaptureControls compact />
            <div className="overlay-actions">
              {!collapsed && (
                <button
                  ref={settingsButton}
                  type="button"
                  aria-label="Reading settings"
                  aria-expanded={adjusting}
                  title="Customize text, colors and layout"
                  onClick={() => {
                    setAnswerDraft(null)
                    setEditing(false)
                    setAdjusting(!adjusting)
                  }}
                >
                  Aa
                </button>
              )}
              <button
                type="button"
                aria-label={hidden ? 'Show overlay' : 'Hide overlay'}
                title={hidden ? 'Show overlay' : 'Hide overlay (Esc)'}
                disabled={ending}
                onClick={() => hidden ? setHidden(false) : hide()}
              >
                {hidden ? <><Eye size={16} /> Show</> : <EyeOff size={16} />}
              </button>
              <button
                type="button"
                className="overlay-end"
                title="End meeting"
                disabled={ending}
                onClick={() => {
                  setEnding(true)
                  void onEnd()
                }}
              >
                End
              </button>
            </div>
          </div>
          {adjusting && !collapsed && (
            <OverlaySettings value={appearance} update={updateAppearance} />
          )}
        </header>

        {!collapsed && (
          <div ref={scroll} className="overlay-scroll">
            <div ref={content} className="overlay-content">
              {!answerOnly && (editing ? (
                <form onSubmit={saveQuestion} className="overlay-edit-form">
                  <input
                    type="text"
                    aria-label="Question"
                    value={draftQuestion}
                    onChange={event => setDraftQuestion(event.target.value)}
                    autoFocus
                    maxLength={800}
                  />
                  <button type="submit" aria-label="Apply question" disabled={!draftQuestion.trim()}>
                    <Check size={17} />
                  </button>
                  <button type="button" aria-label="Cancel edit" onClick={finishEditing}>
                    <X size={16} />
                  </button>
                </form>
              ) : (
                <button
                  ref={editButton}
                  className="overlay-question"
                  style={{ color: appearance.question, fontSize: appearance.questionSize }}
                  aria-label="Edit question"
                  aria-describedby="overlay-question"
                  title="Edit question"
                  type="button"
                  onClick={() => {
                    setAdjusting(false)
                    setAnswerDraft(null)
                    setDraftQuestion(question)
                    setEditing(true)
                  }}
                >
                  <MessageCircle size={16} />
                  <span id="overlay-question">{question}</span>
                  <Pencil size={14} />
                </button>
              ))}
              {answerDraft !== null ? (
                <form className="overlay-edit-form" onSubmit={event => {
                  event.preventDefault()
                  setCustomAnswer(answerDraft.trim())
                  finishAnswer()
                }}>
                  <textarea autoFocus rows={6} aria-label="Answer" value={answerDraft} maxLength={8000}
                    onChange={event => setAnswerDraft(event.target.value)} />
                  <button type="submit" aria-label="Apply answer" disabled={!answerDraft.trim()}>
                    <Check size={17} />
                  </button>
                  <button type="button" aria-label="Cancel answer edit" onClick={finishAnswer}><X size={16} /></button>
                </form>
              ) : (
                <div className="overlay-response">
                  <div className="overlay-answer" aria-live="polite" aria-busy={generated?.phase === 'writing'} style={{
                    fontSize: textSize, fontWeight: appearance.weight, lineHeight: appearance.lineHeight,
                    color: appearance.answer, textAlign: appearance.centered ? 'center' : 'left',
                  }}>
                    <AnswerContent text={answer} question={question} writing={generated?.phase === 'writing'} />
                  </div>
                  <button ref={answerButton} type="button" aria-label="Edit answer" title="Edit answer"
                    onClick={() => {
                      setEditing(false)
                      setAdjusting(false)
                      setAnswerDraft(answer)
                    }}><Pencil size={14} /></button>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
