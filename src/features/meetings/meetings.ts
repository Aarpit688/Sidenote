import { create } from 'zustand'
import { prepareAgent, type Agent, type Brief } from './agent'

export interface Meeting {
  id: string
  brief: Brief
  agent: Agent
  ended: boolean
  localAI?: boolean
}

interface Workspace {
  meetings: Meeting[]
  tab: 'today' | 'past'
  selectTab: (tab: Workspace['tab']) => void
  prepare: (brief: Brief, id?: string) => Meeting
  remove: (id: string) => void
  finish: (id: string) => void
}

// Deliberately omit persistence. Résumés stay inside this window's memory.
export const useMeetings = create<Workspace>((set) => ({
  meetings: [],
  tab: 'today',
  selectTab: (tab) => set({ tab }),
  prepare: (brief, id) => {
    const meeting = { id: id ?? crypto.randomUUID(), brief, agent: prepareAgent(brief), ended: false }
    set(state => ({
      meetings: [meeting, ...state.meetings.filter(item => item.id !== meeting.id)],
      tab: 'today',
    }))
    return meeting
  },
  remove: id => set(state => ({ meetings: state.meetings.filter(item => item.id !== id) })),
  finish: id => set(state => ({
    meetings: state.meetings.map(item => item.id === id ? { ...item, ended: true } : item),
    tab: 'past',
  })),
}))
