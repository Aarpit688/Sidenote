import { create } from 'zustand'
import { questions } from './questions'

type Practice = {
  current: number | null
  revealed: boolean
  start: (index?: number) => void
  toggleSample: () => void
  next: () => void
  stop: () => void
}

const idle = { current: null, revealed: false }

export const usePractice = create<Practice>((set) => ({
  ...idle,
  start: (index = 0) => {
    if (Number.isInteger(index) && index >= 0 && index < questions.length) {
      set({ current: index, revealed: false })
    }
  },
  toggleSample: () => set((state) => ({
    revealed: state.current !== null && !state.revealed,
  })),
  next: () => set(({ current }) =>
    current === null || current + 1 >= questions.length
      ? idle
      : { current: current + 1, revealed: false },
  ),
  stop: () => set(idle),
}))
