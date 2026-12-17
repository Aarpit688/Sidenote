import { invoke, isTauri } from '@tauri-apps/api/core'
import { create } from 'zustand'
import { getRuntimeInfo } from '@/lib/runtime'
import { FEEDBACK_ENDPOINT, feedbackConfigured } from './endpoint'

export type Category = 'bug' | 'idea' | 'other'
type Status = 'queued' | 'sending' | 'sent' | 'failed'

export type FeedbackItem = {
  id: string
  category: Category
  text: string
  version: string
  platform: string
  createdAt: number
  status: Status
  attempts: number
  issueUrl?: string
  issueNumber?: number
  error?: string
}

interface FeedbackState {
  items: FeedbackItem[]
  enqueue: (category: Category, text: string) => string
  retry: (id: string) => void
  remove: (id: string) => void
}

type Sent = { url: string; number: number }

const KEY = 'sidenote.feedback.v1'
const timers = new Map<string, ReturnType<typeof setTimeout>>()
const runtime = getRuntimeInfo().catch(() => null)

function load(): FeedbackItem[] {
  try {
    const raw = localStorage.getItem(KEY)
    if (!raw) return []
    const parsed: unknown = JSON.parse(raw)
    if (!Array.isArray(parsed)) return []
    return parsed
      .filter((item): item is FeedbackItem =>
        !!item && typeof item.id === 'string' && typeof item.text === 'string' &&
        ['queued', 'sending', 'sent', 'failed'].includes(item.status),
      )
      .map(item => ({ ...item, status: item.status === 'sending' ? 'queued' : item.status }))
  } catch {
    return []
  }
}

function save(items: FeedbackItem[]) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items))
  } catch {
    // Storage may be unavailable; delivery still works for this session.
  }
}

function cancelTimer(id: string) {
  const timer = timers.get(id)
  if (timer) clearTimeout(timer)
  timers.delete(id)
}

function patch(id: string, change: Partial<FeedbackItem>) {
  const items = useFeedback.getState().items.map(item =>
    item.id === id ? { ...item, ...change } : item,
  )
  useFeedback.setState({ items })
  save(items)
}

function scheduleRetry(item: FeedbackItem) {
  if (!feedbackConfigured() || item.status !== 'failed') return
  cancelTimer(item.id)
  const delay = Math.min(30_000 * 2 ** Math.min(item.attempts, 6), 15 * 60_000)
  timers.set(item.id, setTimeout(() => {
    timers.delete(item.id)
    void deliver(item.id)
  }, delay))
}

async function send(item: FeedbackItem): Promise<Sent> {
  const payload = {
    id: item.id,
    category: item.category,
    text: item.text,
    version: item.version,
    platform: item.platform,
  }
  if (isTauri()) {
    return invoke<Sent>('feedback_send', { endpoint: FEEDBACK_ENDPOINT, payload })
  }
  const response = await fetch(FEEDBACK_ENDPOINT, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  })
  if (!response.ok) throw response.status >= 500 ? 'server' : 'rejected'
  const data: unknown = await response.json()
  if (!data || typeof (data as Sent).url !== 'string' || typeof (data as Sent).number !== 'number') {
    throw 'server'
  }
  return data as Sent
}

function errorCode(error: unknown) {
  return typeof error === 'string' ? error : 'network'
}

async function deliver(id: string) {
  const item = useFeedback.getState().items.find(row => row.id === id)
  if (!item || item.status === 'sending' || item.status === 'sent') return
  if (!feedbackConfigured()) {
    patch(id, { status: 'failed', error: 'not_configured' })
    return
  }
  patch(id, { status: 'sending', error: undefined })
  try {
    const sent = await send(item)
    // Keep the receipt but drop the user text from local storage.
    patch(id, {
      status: 'sent', issueUrl: sent.url, issueNumber: sent.number, text: '', error: undefined,
    })
  } catch (error) {
    const attempts = item.attempts + 1
    patch(id, { status: 'failed', error: errorCode(error), attempts })
    const updated = useFeedback.getState().items.find(row => row.id === id)
    if (updated) scheduleRetry(updated)
  }
}

export const useFeedback = create<FeedbackState>((set, get) => ({
  items: [],
  enqueue: (category, text) => {
    const id = crypto.randomUUID()
    const item: FeedbackItem = {
      id,
      category,
      text: text.trim().slice(0, 2000),
      version: 'unknown',
      platform: isTauri() ? 'windows' : 'web',
      createdAt: Date.now(),
      status: 'queued',
      attempts: 0,
    }
    const items = [item, ...get().items]
    set({ items })
    save(items)
    void runtime.then(info => {
      if (info) patch(id, { version: info.version, platform: info.platform || item.platform })
      return deliver(id)
    })
    return id
  },
  retry: id => {
    cancelTimer(id)
    const item = get().items.find(row => row.id === id)
    if (!item || item.status === 'sent') return
    patch(id, { status: 'queued', error: undefined })
    void deliver(id)
  },
  remove: id => {
    cancelTimer(id)
    const items = get().items.filter(row => row.id !== id)
    set({ items })
    save(items)
  },
}))

// Module load happens at app startup because Sidebar imports FeedbackDialog.
let started = false
async function startObserver() {
  if (started) return
  started = true
  const items = load()
  useFeedback.setState({ items })
  for (const item of items) {
    if (item.status === 'failed') scheduleRetry(item)
    else if (item.status === 'queued') void deliver(item.id)
  }
}
void startObserver()
