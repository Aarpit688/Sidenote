import { describe, expect, it } from 'vitest'
import { defaultAppearance, parseAppearance } from './appearance'

describe('overlay preferences', () => {
  it('drops unknown fields and rejects text in style fields', () => {
    expect(parseAppearance({
      question: 'synthetic question', answer: 'synthetic answer', resume: 'synthetic brief',
      font: 'unknown font', weight: '400', width: 10000, opacity: -1, showRole: 'yes',
    })).toEqual(defaultAppearance)
  })

  it('preserves zero, false and valid custom colors', () => {
    const settings = { ...defaultAppearance, radius: 0, opacity: 0, marker: false, accent: '#aabbcc' }
    expect(parseAppearance(settings)).toEqual(settings)
    expect(parseAppearance(null)).toEqual(defaultAppearance)
  })
})
