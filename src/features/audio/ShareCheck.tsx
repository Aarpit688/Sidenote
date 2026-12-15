import { useEffect, useState } from 'react'
import { emptyBrief, prepareAgent } from '@/features/meetings/agent'
import { Overlay } from '@/features/meetings/Overlay'

// Keep the screen-share check independent of the candidate's meeting history.
const brief = {
  ...emptyBrief,
  role: 'data engineer',
  skills: 'SQL',
  resume: 'Built SQL pipelines that brought product and billing data together for our analytics team.',
}
const sample = { brief, agent: prepareAgent(brief) }

function TestTitle() {
  const [seconds, setSeconds] = useState(0)
  useEffect(() => {
    const timer = window.setInterval(() => setSeconds(n => n + 1), 1000)
    return () => window.clearInterval(timer)
  }, [])

  const time = [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':')
  return <span className="tabular-nums" data-tauri-drag-region>Test overlay · {time}</span>
}

export function ShareCheck({ close }: { close: () => void }) {
  return <Overlay meeting={sample} title={<TestTitle />} onEnd={close} />
}
