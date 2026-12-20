import { afterEach, expect, it, vi } from 'vitest'
import { invoke } from '@tauri-apps/api/core'
import { observeAudio, PREFLIGHT_ERROR, runOverlayPreflight, useAudio, type Source } from './audio'

vi.mock('@tauri-apps/api/core', () => ({ invoke: vi.fn(), isTauri: () => true }))
const source: Source = { kind: 'meet', pid: 123, stamp: 'fixture' }

afterEach(() => {
  vi.resetAllMocks()
  useAudio.setState(useAudio.getInitialState(), true)
  vi.useRealTimers()
})

it('ignores a delayed level after stop', async () => {
  vi.useFakeTimers()
  let release!: (value: unknown) => void
  const delayed = new Promise(resolve => { release = resolve })
  vi.mocked(invoke).mockResolvedValueOnce({ audioCapture: true })
    .mockReturnValueOnce(delayed)
    .mockResolvedValueOnce({ phase: 'idle', level: 0, error: null, source: null })
  const dispose = observeAudio()
  useAudio.setState({ phase: 'live', source })
  await vi.advanceTimersByTimeAsync(160)
  expect(invoke).toHaveBeenLastCalledWith('audio_status')
  await useAudio.getState().control('stop')
  release({ phase: 'live', level: 95, source })
  await vi.advanceTimersByTimeAsync(160)
  expect(useAudio.getState()).toMatchObject({ phase: 'idle', level: 0, source: null })
  dispose()
})

it('releases capture on failed resume and never displays a raw error', async () => {
  useAudio.setState({ supported: true, phase: 'paused', source })
  vi.mocked(invoke).mockRejectedValueOnce('private-marker').mockResolvedValueOnce(null)
  await useAudio.getState().control('resume', undefined, true)
  expect(useAudio.getState().phase).toBe('error')
  expect(useAudio.getState().error).not.toContain('private-marker')
  expect(invoke).toHaveBeenLastCalledWith('audio_control', { action: 'stop', source: null, consent: false })
})

it('resets loading after test overlay preflight resolves', async () => {
  const loadingStates: boolean[] = []
  const setIssue = vi.fn()
  await runOverlayPreflight(
    async () => {},
    value => loadingStates.push(value),
    setIssue,
  )
  expect(loadingStates).toEqual([true, false])
  expect(setIssue).not.toHaveBeenCalled()
})

it('resets loading and reports issue when test overlay preflight rejects', async () => {
  const loadingStates: boolean[] = []
  const setIssue = vi.fn()
  await runOverlayPreflight(
    async () => { throw new Error('overlay failed') },
    value => loadingStates.push(value),
    setIssue,
  )
  expect(loadingStates).toEqual([true, false])
  expect(setIssue).toHaveBeenCalledWith(PREFLIGHT_ERROR)
})
