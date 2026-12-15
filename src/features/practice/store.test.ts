import { beforeEach, expect, it } from 'vitest'
import { questions } from './questions'
import { usePractice } from './store'

const state = usePractice.getState
beforeEach(() => state().stop())

it('keeps invalid selections and out-of-session actions idle', () => {
  for (const index of [-1, 0.5, questions.length]) state().start(index)
  state().toggleSample()
  state().next()
  expect(state()).toMatchObject({ current: null, revealed: false })
})

it('clears the answer when moving between questions', () => {
  state().start()
  state().toggleSample()
  expect(state().revealed).toBe(true)
  state().next()
  expect(state()).toMatchObject({ current: 1, revealed: false })
})

it('returns to idle when the last question ends', () => {
  state().start(questions.length - 1)
  state().toggleSample()
  state().next()
  expect(state()).toMatchObject({ current: null, revealed: false })
})

it('stops and restarts without showing previous answers', () => {
  state().start(1)
  state().toggleSample()
  state().stop()
  expect(state()).toMatchObject({ current: null, revealed: false })
  state().start()
  expect(state()).toMatchObject({ current: 0, revealed: false })
})
