import { expect, it } from 'vitest'
import { emptyBrief, prepareAgent } from './agent'
import { answerForQuestion, openingAnswer, openingQuestion } from './answer'

it('reserves general highlights for introductions when a specific skill is missing', () => {
  const brief = { ...emptyBrief, skills: 'SQL', resume: 'Built SQL pipelines.' }
  const context = { brief, agent: prepareAgent(brief) }
  expect(answerForQuestion(context, 'Tell me about your experience.')).toContain('SQL')
  expect(answerForQuestion(context, 'Tell me about your experience with Terraform.')).toContain('No matching example')
})

function answer(resume: string) {
  const brief = { ...emptyBrief, role: 'Data engineer', skills: 'SQL, Java', experience: '7 years', resume }
  return openingAnswer({ brief, agent: prepareAgent(brief) })
}

it('renders one paragraph in first person using matching resume evidence', () => {
  expect(answer('• Built SQL pipelines.\n• I maintained SQL warehouses.')).toBe(
    'I built SQL pipelines. I maintained SQL warehouses.',
  )
})

it('never presents requirements, contacts or a skills list as accomplishments', () => {
  const result = answer('Data engineer | user@example.invalid\nSkills: SQL, JavaScript')
  expect(result).toContain('SQL')
  expect(result).not.toMatch(/@|Java|7 years|Skills:|\n/)
  expect(answer('No matching text')).toContain('Data engineer')
})

it('builds an opening question and retrieves question-specific resume answers', () => {
  const brief = {
    ...emptyBrief,
    role: 'Platform engineer',
    company: 'Northwind',
    skills: 'Kubernetes, SQL',
    experience: '4 years',
    resume: 'Built SQL analytics pipelines.\nLed Kubernetes cluster upgrades.',
  }
  const agent = prepareAgent(brief)
  expect(openingQuestion({ brief })).toBe('Tell me about your background and how it fits the Platform engineer role at Northwind.')
  expect(answerForQuestion({ brief, agent }, 'Tell me about your Kubernetes work')).toContain('Kubernetes cluster upgrades')
})
