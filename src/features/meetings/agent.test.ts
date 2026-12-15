import { beforeEach, expect, it } from 'vitest'
import { emptyBrief, prepareAgent } from './agent'
import { useMeetings } from './meetings'

const sample = {
  ...emptyBrief,
  role: 'Developer',
  description: 'Build distributed billing services',
  experience: '3 years',
  skills: 'C++, Java, C#, .NET, c++, SQL',
  resume: 'Maintained a JavaScript dashboard.\nBuilt billing services with C++ and .NET.\nTuned SQL indexes.',
}

beforeEach(() => useMeetings.setState({ meetings: [], tab: 'today' }))

it('ranks relevant evidence, handles punctuation and avoids substring matches', () => {
  const agent = prepareAgent(sample)
  expect(agent.skills.filter(skill => skill.mentioned).map(s => s.name)).toEqual(['C++', '.NET', 'SQL'])
  expect(agent.skills.filter(skill => !skill.mentioned).map(s => s.name)).toEqual(['Java', 'C#'])
  expect(agent.highlights[0]).toContain('billing services')
  expect(agent.retrieve('What indexes did you tune?')).toEqual(['Tuned SQL indexes.'])
  expect(agent.retrieve('Java')).toEqual([])
})

it('keeps indexes separate and replaces prior evidence on edit', async () => {
  const state = useMeetings.getState()
  const first = await state.prepare(sample)
  const second = await state.prepare({ ...sample, resume: 'Coordinated design reviews.' })
  expect(second.agent.retrieve('billing')).toEqual([])
  const updated = await state.prepare({ ...sample, resume: 'Wrote service contracts.' }, first.id)
  expect(updated.agent.retrieve('billing')).toEqual([])
  expect(useMeetings.getState().meetings).toEqual([updated, second])
  await state.finish(updated.id)
  expect(useMeetings.getState().meetings.map(item => item.ended)).toEqual([true, false])
  await state.remove(first.id)
  expect(useMeetings.getState().meetings).toEqual([second])
})
