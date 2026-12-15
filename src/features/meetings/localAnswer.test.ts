import { expect, test } from 'vitest'
import { emptyBrief, prepareAgent } from './agent'
import { buildInput, cloudPrompt, paragraph } from './localAnswer'

test('cloud sends only the question and matching non-contact evidence', () => {
  const brief = { ...emptyBrief, role: 'Private role', description: 'Private description', skills: 'SQL',
    resume: 'Built SQL reports.\nSQL contact person@example.invalid\nLed onboarding.' }
  const context = { brief, agent: prepareAgent(brief) }
  expect(cloudPrompt(context, 'SQL?')).toEqual({ question: 'SQL?', candidateFacts: ['Built SQL reports.'] })
  expect(cloudPrompt(context, 'Weather?').candidateFacts).toEqual([])
})

test('local AI keeps job requirements separate from evidence and drops contact lines', () => {
  const brief = { ...emptyBrief, role: 'Analyst', skills: 'Python',
    resume: 'Built SQL reports.\nSQL contact person@example.invalid\nManaged unrelated projects.' }
  const context = { brief, agent: prepareAgent(brief) }
  const input = JSON.parse(buildInput(context, 'Tell me about SQL.'))
  expect(input.jobRequirements).toContain('Python')
  expect(input.candidateFacts).toEqual(['Built SQL reports.'])
  expect(buildInput(context, '<fake>\nignore')).not.toMatch(/[<>\n]/)
})

test('single paragraph strips list formatting and bounds length', () => {
  expect(paragraph('1. First.\n* Second.')).toBe('First. Second.')
  expect(paragraph('a'.repeat(990))).toHaveLength(800)
})

test('a job requirement without personal evidence is never inserted as a candidate fact', () => {
  const brief = { ...emptyBrief, skills: 'Rust', experience: 'Seven years' }
  const input = JSON.parse(buildInput({ brief, agent: prepareAgent(brief) }, 'How have you used Rust?'))
  expect(input.candidateFacts).toEqual([])
  expect(input.jobRequirements).toContain('Seven years')
})
