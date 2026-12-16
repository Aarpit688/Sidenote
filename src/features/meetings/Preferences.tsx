import { useState } from 'react'
import { fonts, loadAppearance, saveAppearance, type Appearance } from './appearance'
import { OverlaySettings } from './OverlaySettings'
import { CloudKeys } from './CloudKeys'

export function Preferences() {
  const [models, setModels] = useState(false)
  const [style, setStyle] = useState(loadAppearance)
  function change(patch: Partial<Appearance>) {
    const next = { ...style, ...patch }
    setStyle(next)
    saveAppearance(next)
  }
  return (
    <section className="mx-auto max-w-3xl space-y-6">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Preferences</h2>
        <div className="mt-4 flex gap-1 rounded-xl bg-secondary p-1 w-fit">
          {['Overlay', 'Models & API keys'].map((label, i) => (
            <button key={label} aria-pressed={models === !!i} onClick={() => setModels(!!i)}
              className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground aria-pressed:bg-[var(--bg-active-pill)] aria-pressed:text-[color:var(--fg-active-pill)] aria-pressed:shadow-sm">{label}</button>
          ))}
        </div>
      </div>
      {models ? <CloudKeys /> : <>
      <div className="preview-backdrop grid place-items-center rounded-xl p-5">
        <div aria-label="Overlay preview" className="w-full overflow-y-auto break-words" style={{
          maxWidth: style.width, maxHeight: style.maxHeight, borderRadius: style.radius,
          border: style.border ? '1px solid #ffffff45' : 'none',
          padding: style.padding, backgroundColor: style.background + Math.round(style.opacity * 2.55).toString(16).padStart(2, '0'),
          fontFamily: fonts[style.font], color: style.answer,
        }}>
          {style.showRole && <div className="mb-3 font-sans text-xs font-medium">Overlay preview</div>}
          {!style.answerOnly && <p className="mb-2" style={{ color: style.question, fontSize: style.questionSize }}>What do you enjoy about your work?</p>}
          <p style={{ fontSize: style.textSize, lineHeight: style.lineHeight, fontWeight: style.weight,
            borderLeft: style.marker ? '2px solid ' + style.accent : 'none', paddingLeft: style.marker ? 12 : 0,
            textAlign: style.centered ? 'center' : 'left' }}>
            I enjoy turning a difficult problem into something simple that my team can use every day.
          </p>
        </div>
      </div>
      <div className="preferences-panel">
        <OverlaySettings value={style} update={change} />
      </div>
      </> }
    </section>
  )
}
