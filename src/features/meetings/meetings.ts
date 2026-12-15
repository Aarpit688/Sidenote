import { isTauri } from '@tauri-apps/api/core'
import { persist, readWorkspace, updatePreferences } from '@/lib/storage'
import { migrateAppearance } from './appearance'
import { create } from 'zustand'
import { prepareAgent, type Agent, type Brief } from './agent'

export interface Meeting {
  id: string
  brief: Brief
  agent: Agent
  ended: boolean
  localAI?: boolean
  cloudSlots?: number[]
}

interface Workspace {
  meetings: Meeting[]
  tab: 'today' | 'past'
  selectTab: (tab: Workspace['tab']) => void
  prepare: (brief: Brief, id?: string) => Promise<Meeting>
  remove: (id: string) => Promise<void>
  finish: (id: string) => Promise<void>
}

export async function initializeWorkspace() {
  if (!isTauri()) return
  const data = await readWorkspace()
  const meetings = data.meetings.map(({ id, brief, ended, profile, version }) => {
    // Rebuild the callable retrieval index. Recompute stale profile versions.
    const agent = prepareAgent(brief)
    if (version === 1) {
      agent.skills = profile.skills
      agent.highlights = profile.highlights
    }
    return { id, brief, ended, agent }
  })
  await migrateAppearance()
  useMeetings.setState({ meetings, tab: data.preferences?.tab ?? 'today' })
}

export const useMeetings = create<Workspace>((set) => ({
  meetings: [],
  tab: 'today',
  selectTab: tab => {
    set({ tab })
    updatePreferences({ tab })
  },
  prepare: async (brief, id) => {
    const meeting = { id: id ?? crypto.randomUUID(), brief, agent: prepareAgent(brief), ended: false }
    const { skills, highlights } = meeting.agent
    await persist({ kind: 'prepare', id: meeting.id, brief, profile: { skills, highlights } })
    updatePreferences({ tab: 'today' })
    set(state => ({
      meetings: [meeting, ...state.meetings.filter(item => item.id !== meeting.id)],
      tab: 'today',
    }))
    return meeting
  },
  remove: async id => {
    await persist({ kind: 'delete', id })
    set(state => ({ meetings: state.meetings.filter(item => item.id !== id) }))
  },
  finish: async id => {
    await persist({ kind: 'finish', id })
    updatePreferences({ tab: 'past' })
    set(state => ({
      meetings: state.meetings.map(item => item.id === id ? { ...item, ended: true } : item),
      tab: 'past',
    }))
  },
}))
