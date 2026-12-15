import { ArrowRight, ChevronRight, Eye, EyeOff, Play, Square } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Waveform } from '@/components/Waveform'
import { usePractice } from './store'
import { questions } from './questions'

export function Library() {
  const start = usePractice((state) => state.start)
  return (
    <>
      <section className="banner">
        <Waveform />
        <div className="relative">
          <h1>Interview <em>practice</em></h1>
          <p className="mt-2 text-sm text-[#d0c8bf]">Rehearse your answer, then compare it with a sample.</p>
          <Button className="mt-6" onClick={() => start()}>
            <Play className="fill-current" /> Start practice
          </Button>
        </div>
      </section>
      <section className="mt-9">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold tracking-tight">Practice questions</h2>
          <span className="text-sm text-muted-foreground">{questions.length} prompts</span>
        </div>
        <div className="divide-y overflow-hidden rounded-2xl border bg-card">
          {questions.map(({ title, topic }, index) => (
            <button key={title} onClick={() => start(index)}
              className="group flex w-full items-center gap-5 px-5 py-5 text-left transition-colors hover:bg-white/4 focus-visible:-outline-offset-3">
              <span className="font-mono text-xs text-muted-foreground">0{index + 1}</span>
              <span className="flex flex-1 flex-wrap items-center justify-between gap-2">
                <span className="font-medium">{title}</span>
                <span className="text-sm text-muted-foreground">{topic}</span>
              </span>
              <ChevronRight size={17} className="text-muted-foreground group-hover:text-primary" />
            </button>
          ))}
        </div>
      </section>
    </>
  )
}

export function Prompt({ index }: { index: number }) {
  const { revealed, toggleSample, stop, next } = usePractice()
  const question = questions[index]
  return (
    <section>
      <div className="mb-6 flex items-center justify-between">
        <p className="text-sm text-muted-foreground">Question {index + 1} of {questions.length}</p>
        <Button variant="ghost" onClick={stop}><Square /> End practice</Button>
      </div>
      <div className="rounded-2xl border bg-card p-8">
        <p className="mb-4 text-sm font-medium text-primary">{question.topic}</p>
        <h1 className="max-w-3xl">{question.title}</h1>
        <p className="mt-5 max-w-2xl leading-7 text-muted-foreground">{question.hint}</p>
        <div aria-live="polite">
          {revealed && (
            <div className="mt-6 border-t pt-6">
              <h2 className="mb-2 text-sm font-semibold text-primary">Sample answer</h2>
              <p className="max-w-3xl leading-7">{question.sample}</p>
            </div>
          )}
        </div>
        <div className="mt-8 flex flex-wrap justify-between gap-3">
          <Button variant="secondary" onClick={toggleSample} aria-expanded={revealed}>
            {revealed ? <EyeOff /> : <Eye />} {revealed ? 'Hide sample' : 'Show sample'}
          </Button>
          <Button onClick={next}>
            {index + 1 === questions.length ? 'Finish practice' : 'Next question'} <ArrowRight />
          </Button>
        </div>
      </div>
    </section>
  )
}
