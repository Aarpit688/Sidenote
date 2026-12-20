import { invoke, isTauri } from '@tauri-apps/api/core'
import { useEffect, useState } from 'react'

export const CREDENTIAL_MANAGER_ERROR = 'Could not access Windows Credential Manager.'

export async function loadGroqSlots(
  invokeFn: <T>(cmd: string) => Promise<T>,
  setSlots: (slots: number[]) => void,
  setError: (error: string) => void,
) {
  try {
    const result = await invokeFn<number[]>('groq_slots')
    setSlots(Array.isArray(result) ? result : [])
    setError('')
  } catch {
    setError(CREDENTIAL_MANAGER_ERROR)
  }
}

export function useSlots() {
  const [slots, setSlots] = useState<number[]>([])
  const [error, setError] = useState('')
  async function refresh() {
    if (!isTauri()) return
    await loadGroqSlots(invoke, setSlots, setError)
  }
  useEffect(() => {
    if (!isTauri()) return
    void loadGroqSlots(invoke, setSlots, setError)
  }, [])
  return { slots, error, setError, refresh }
}
