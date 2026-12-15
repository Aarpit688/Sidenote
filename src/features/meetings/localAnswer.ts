import { Channel, invoke } from '@tauri-apps/api/core'
import { useEffect, useState } from 'react'
import type { Meeting } from './meetings'

type Context = Pick<Meeting, 'brief' | 'agent'>

function field(text: string, max: number) {
  return text.replace(/[<>]/g, '').replace(/\s+/g, ' ').trim().slice(0, max)
}

export function buildInput({ brief, agent }: Context, question: string) {
  const matches = agent.retrieve(question)
  const evidence = (matches.length ? matches : agent.highlights)
    .filter(line => !/@|https?:|www\.|(?:\d[ ().+-]*){9}/i.test(line))
    .slice(0, 3).map(line => field(line, 200))

  return JSON.stringify({
    role: field(brief.role, 80),
    jobRequirements: field([brief.skills, brief.experience, brief.description].join(' / '), 260),
    candidateFacts: evidence,
    question: field(question, 240),
  })
}

export function paragraph(text: string) {
  return text.replace(/^\s*(?:[-*•]|\d+[.)])\s+/gm, '').replace(/\s+/g, ' ').trim().slice(0, 800)
}

export function cloudPrompt({ agent }: Context, question: string) {
  return {
    question: field(question, 240),
    candidateFacts: agent.retrieve(question)
      .filter(line => !/@|https?:|www\.|(?:\d[ ().+-]*){9}/i.test(line))
      .slice(0, 3).map(line => field(line, 200)),
  }
}

type Result = { input: string; text: string; phase: 'writing' | 'ready' | 'fallback'; cloud?: boolean }
let sequence = 0

export function useLocalAnswer(meeting: Context, question: string, enabled: boolean, slots?: number[]) {
  const input = enabled ? buildInput(meeting, question) : ''
  const [result, setResult] = useState<Result | null>(null)

  if (result && result.input !== input) setResult(null)

  useEffect(() => {
    if (!input) return
    const id = ++sequence
    let active = true
    const stream = new Channel<string>()
    stream.onmessage = text => {
      if (active) setResult({ input, text: paragraph(text), phase: 'writing' })
    }
    async function run() {
      if (slots?.length) {
        try {
          const text = await invoke<string>('cloud_answer', {
            id, prompt: cloudPrompt(meeting, question), slots, consent: true,
          })
          if (!active) return
          const answer = paragraph(text)
          if (answer) {
            setResult({ input, text: answer, phase: 'ready', cloud: true })
            active = false
            return
          }
        } catch {
          // Provider errors stay out of the UI and logs.
        }
        if (!active) return
        setResult({ input, text: '', phase: 'writing' })
      }
      const text = await invoke<string>('generate_answer', { id, input, stream })
      if (!active) return
      const answer = paragraph(text)
      setResult({ input, text: answer, phase: answer ? 'ready' : 'fallback' })
      active = false
    }
    const timer = window.setTimeout(() => void run().catch(() => {
      if (active) setResult({ input, text: '', phase: 'fallback' })
      active = false
    }), 0)
    return () => {
      window.clearTimeout(timer)
      if (active) void invoke('cancel_answer', { id }).catch(() => {})
      active = false
    }
  }, [input, meeting, question, slots])

  if (!enabled) return null
  return result?.input === input ? result : { text: '', phase: 'writing', cloud: !!slots?.length }
}
