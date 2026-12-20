import { describe, expect, it, vi } from 'vitest'
import { CREDENTIAL_MANAGER_ERROR, loadGroqSlots } from './useSlots'

describe('loadGroqSlots', () => {
  it('clears a previous credential-access error after a subsequent successful refresh', async () => {
    let slots: number[] = []
    let error = ''
    const setSlots = (next: number[]) => {
      slots = next
    }
    const setError = (next: string) => {
      error = next
    }

    const invokeMock = vi
      .fn()
      .mockRejectedValueOnce(new Error('credential manager unavailable'))
      .mockResolvedValueOnce([1, 2])

    await loadGroqSlots(invokeMock, setSlots, setError)
    expect(error).toBe(CREDENTIAL_MANAGER_ERROR)
    expect(slots).toEqual([])

    await loadGroqSlots(invokeMock, setSlots, setError)
    expect(error).toBe('')
    expect(slots).toEqual([1, 2])
  })

  it('normalizes non-array results to an empty list and clears error', async () => {
    let slots: number[] = [0]
    let error = CREDENTIAL_MANAGER_ERROR
    const invokeMock = vi.fn().mockResolvedValueOnce(null)

    await loadGroqSlots(
      invokeMock,
      next => {
        slots = next
      },
      next => {
        error = next
      },
    )

    expect(slots).toEqual([])
    expect(error).toBe('')
  })
})
