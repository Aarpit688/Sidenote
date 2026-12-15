import { MicOff } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { About } from '@/components/About'
import { Library, Prompt } from '@/features/practice/Practice'
import { usePractice } from '@/features/practice/store'

export function App() {
  const current = usePractice((state) => state.current)
  const reduced = useReducedMotion()
  return (
    <>
      <header className="border-b bg-card">
        <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-6">
          <img src="/sidenote.svg" alt="" width="30" height="30" />
          <span className="text-lg font-bold tracking-tight">Sidenote</span>
          <div className="ml-auto flex items-center gap-2 border-r pr-5 text-sm text-muted-foreground">
            <MicOff size={15} /> Offline demo
          </div>
          <About />
        </div>
      </header>
      <motion.main key={current ?? 'library'}
        initial={reduced ? false : { opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.23 }}
        className="mx-auto max-w-[960px] px-6 py-10">
        {current === null ? <Library /> : <Prompt index={current} />}
      </motion.main>
    </>
  )
}
