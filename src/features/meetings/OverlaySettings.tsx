import { Minus, Plus, RotateCcw } from 'lucide-react'
import { useState } from 'react'
import { defaultAppearance, fonts, limits, type Appearance } from './appearance'

type SettingsProps = {
  value: Appearance
  update: (patch: Partial<Appearance>) => void
}

const themes = {
  Graphite: ['#0d0e10', '#ffffff', '#e5e5e4', '#f5f3ee'],
  Paper: ['#fffaf0', '#181816', '#403b32', '#9d5625'],
  Midnight: ['#0d1c32', '#f5faff', '#bdd7fa', '#78b8ff'],
  Forest: ['#0c231f', '#f1fff8', '#bbe4d6', '#76e0b8'],
}

export function OverlaySettings({ value, update }: SettingsProps) {
  const [section, setSection] = useState('Reading')

  function slider(key: keyof typeof limits, label: string, unit = 'px') {
    const [min, max, step] = limits[key]
    return (
      <label className="overlay-slider">
        {label}
        <input type="range" aria-label={key === 'opacity' ? 'Background opacity' : label}
          min={min} max={max} step={step} value={value[key]}
          aria-valuetext={value[key] + unit}
          onChange={event => update({ [key]: event.target.valueAsNumber })} />
        <span>{value[key]}{unit}</span>
      </label>
    )
  }

  function toggle(key: 'answerOnly' | 'marker' | 'border' | 'showRole' | 'centered', label: string) {
    return (
      <label>
        <input type="checkbox" checked={value[key]} onChange={event => update({ [key]: event.target.checked })} />
        {label}
      </label>
    )
  }

  return (
    <div className="overlay-settings" role="group" aria-label="Reading settings">
      <div className="overlay-tabs">
        {['Reading', 'Colors', 'Layout'].map(name => (
          <button key={name} type="button" aria-pressed={name === section}
            onClick={() => setSection(name)}>{name}</button>
        ))}
        <button type="button" title="Reset appearance" aria-label="Reset appearance"
          onClick={() => update(defaultAppearance)}><RotateCcw size={14} /> Reset</button>
      </div>
      {section === 'Reading' && (
        <>
          <div className="overlay-options">
            <select aria-label="Font family" value={value.font}
              onChange={event => update({ font: event.target.value as Appearance['font'] })}>
              {Object.keys(fonts).map(name => <option key={name}>{name}</option>)}
            </select>
            <div className="overlay-font">
              <button type="button" aria-label="Decrease text size" disabled={value.textSize <= limits.textSize[0]}
                onClick={() => update({ textSize: value.textSize - 2 })}><Minus size={14} /></button>
              <span>{value.textSize} px</span>
              <button type="button" aria-label="Increase text size" disabled={value.textSize >= limits.textSize[1]}
                onClick={() => update({ textSize: value.textSize + 2 })}><Plus size={14} /></button>
            </div>
            {toggle('answerOnly', 'Answer only')}
          </div>
          <div className="overlay-sliders">
            {slider('opacity', 'Opacity', '%')}
            {slider('lineHeight', 'Line height', '×')}
            {slider('weight', 'Weight', '')}
            {slider('questionSize', 'Question')}
          </div>
        </>
      )}
      {section === 'Colors' && (
        <>
          <div className="overlay-options">
            {Object.entries(themes).map(([name, [background, answer, question, accent]]) => (
              <button key={name} type="button" style={{ background, color: answer }}
                onClick={() => update({ background, answer, question, accent })}>{name}</button>
            ))}
          </div>
          <div className="overlay-options">
            {(['background', 'answer', 'question', 'accent'] as const).map(key => (
              <label key={key}>
                <input type="color" value={value[key]} aria-label={key + ' color'}
                  onChange={event => update({ [key]: event.target.value })} />
                {key[0].toUpperCase() + key.slice(1)}
              </label>
            ))}
          </div>
          {slider('opacity', 'Opacity', '%')}
        </>
      )}
      {section === 'Layout' && (
        <>
          <div className="overlay-sliders">
            {slider('width', 'Width')}
            {slider('maxHeight', 'Max height')}
            {slider('padding', 'Padding')}
            {slider('radius', 'Corners')}
          </div>
          <div className="overlay-options">
            {toggle('showRole', 'Title')}
            {toggle('border', 'Border')}
            {toggle('marker', 'Accent line')}
            {toggle('centered', 'Center answer')}
          </div>
        </>
      )}
    </div>
  )
}
