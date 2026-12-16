import { Eye, EyeOff, GripVertical, MessageCircle, MicOff, Minus, Plus } from 'lucide-react'
import { useState } from 'react'

const scenarios = [
  {
    id: 'technical',
    label: 'Technical',
    role: 'Backend engineer',
    source: 'Sample interview',
    question: 'How would you debug a slow API endpoint under load?',
    answer:
      'I’d compare slow traces against normal requests first to see whether time goes to serialization, network calls, or database queries. On my last service, inspecting the query plan surfaced a missing index and cut p95 latency.',
  },
  {
    id: 'behavioral',
    label: 'Behavioral',
    role: 'Platform engineer',
    source: 'Sample interview',
    question: 'Tell me about a time you led an infrastructure rollout.',
    answer:
      'I led zero-downtime cluster upgrades across staging and production by automating pre-flight checks and rolling out one availability zone at a time.',
  },
  {
    id: 'design',
    label: 'System design',
    role: 'Data engineer',
    source: 'Sample interview',
    question: 'How do you keep a pipeline accurate when events arrive late?',
    answer:
      'I built idempotent SQL stages keyed by event timestamp so late arrivals re-aggregate cleanly without duplicating downstream metrics.',
  },
] as const

export function OverlayPreview() {
  const [scenarioIdx, setScenarioIdx] = useState(0)
  const [hidden, setHidden] = useState(false)
  const [answerOnly, setAnswerOnly] = useState(false)
  const [fontSize, setFontSize] = useState(16)

  const item = scenarios[scenarioIdx]

  return (
    <div className="rounded-lg border bg-elevated p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b pb-4">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-2 rounded-md border bg-muted-bg px-2.5 py-1 font-medium text-foreground">
            <span className="size-2 rounded-full bg-ready" />
            {item.source}
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-md border bg-background px-2.5 py-1 text-muted">
            <MicOff size={12} /> Mic off
          </span>
        </div>

        <div className="inline-flex rounded-md border bg-background p-0.5">
          {scenarios.map((sc, idx) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => setScenarioIdx(idx)}
              className={
                idx === scenarioIdx
                  ? 'rounded-sm bg-elevated px-3 py-1 text-xs font-semibold text-foreground transition-colors'
                  : 'rounded-sm px-3 py-1 text-xs font-medium text-muted transition-colors hover:text-foreground'
              }
            >
              {sc.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-5">
        <div
          className="mx-auto max-w-2xl overflow-hidden rounded-lg border border-[#303030] bg-[#141414] text-[#f5f5f5]"
          aria-label="Interactive Sidenote overlay preview"
        >
          <div className="flex items-center justify-between gap-3 border-b border-white/10 px-3.5 py-2.5 text-xs">
            <div className="flex min-w-0 items-center gap-2 text-[#dcdbd8]">
              <GripVertical size={14} className="shrink-0 text-[#8c8b88]" />
              <span className="truncate font-medium">
                {hidden ? 'Overlay hidden' : item.role}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              {!hidden && (
                <>
                  <button
                    type="button"
                    onClick={() => setAnswerOnly(prev => !prev)}
                    className={`rounded px-2 py-1 text-[11px] font-medium transition-colors ${
                      answerOnly
                        ? 'bg-[#ffb35a] text-[#181511]'
                        : 'border border-white/15 text-[#dcdbd8] hover:text-white'
                    }`}
                  >
                    Answer only
                  </button>
                  <div className="hidden items-center rounded border border-white/15 sm:inline-flex">
                    <button
                      type="button"
                      aria-label="Decrease preview text size"
                      onClick={() => setFontSize(s => Math.max(14, s - 2))}
                      className="grid size-6 place-items-center text-[#dcdbd8] hover:text-white"
                    >
                      <Minus size={11} />
                    </button>
                    <span className="px-1.5 font-mono text-[10.5px] text-[#9e9d9a]">{fontSize}px</span>
                    <button
                      type="button"
                      aria-label="Increase preview text size"
                      onClick={() => setFontSize(s => Math.min(20, s + 2))}
                      className="grid size-6 place-items-center text-[#dcdbd8] hover:text-white"
                    >
                      <Plus size={11} />
                    </button>
                  </div>
                </>
              )}

              <button
                type="button"
                onClick={() => setHidden(prev => !prev)}
                className="inline-flex items-center gap-1.5 rounded border border-white/18 px-2.5 py-1 text-[11px] font-medium text-[#f5f5f5] hover:bg-white/10"
              >
                {hidden ? <Eye size={12} /> : <EyeOff size={12} />}
                {hidden ? 'Show' : 'Hide'}
              </button>
            </div>
          </div>

          <div
            className={`grid transition-[grid-template-rows,opacity] duration-200 ease-out ${
              hidden ? 'grid-rows-[0fr] opacity-0' : 'grid-rows-[1fr] opacity-100'
            }`}
          >
            <div className="min-h-0 overflow-hidden">
              <div key={`${item.id}-${answerOnly}`} className="panel-enter space-y-3.5 p-5">
                {!answerOnly && (
                  <div className="flex items-start gap-2.5 text-sm leading-relaxed text-[#c9c8c4]">
                    <MessageCircle size={15} className="mt-1 shrink-0 text-[#9e9d9a]" />
                    <p>{item.question}</p>
                  </div>
                )}

                <p
                  style={{ fontSize: `${fontSize}px` }}
                  className="border-l-[3px] border-[#ffb35a] pl-3.5 leading-relaxed font-medium text-[#f5f5f5] transition-[font-size] duration-150"
                >
                  {item.answer}
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-3.5 text-center text-xs text-muted">
          Try a sample question, adjust the text size or hide the overlay. This demo uses no audio.
        </p>
      </div>
    </div>
  )
}
