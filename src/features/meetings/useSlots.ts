import { invoke, isTauri } from '@tauri-apps/api/core'
import { useEffect, useState } from 'react'


export function useSlots() {
  const [slots, setSlots] = useState<number[]>([])
  const [error, setError] = useState('')
  async function refresh() {
    if (!isTauri()) return
    try {
      const result = await invoke<number[]>('groq_slots')
      setSlots(Array.isArray(result) ? result : [])
    } catch {
      setError('Could not access Windows Credential Manager.')
    }
  }
  useEffect(() => {
    if (!isTauri()) return
    void invoke<number[]>('groq_slots').then(result => {
      if (Array.isArray(result)) setSlots(result)
    }).catch(() => setError('Could not access Windows Credential Manager.'))
  }, [])
  return { slots, error, setError, refresh }
}
