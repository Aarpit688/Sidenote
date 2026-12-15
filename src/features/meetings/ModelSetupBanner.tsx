import { Button } from '@/components/ui/button'
import { retrySetup, useModelSetup } from './modelSetup'

export function ModelSetupBanner({ details = false }: { details?: boolean }) {
  const { status, starting, error } = useModelSetup()
  if (!status && !error) return null
  const ready = status?.speech && status.answers
  if (ready && !details) return null
  const pending = starting || status?.running
  const title = ready ? 'Local models ready' : error ? 'Couldn’t check local models'
    : pending ? 'Setting up local models' : 'Local setup incomplete'

  return (
    <section className="mb-5 flex flex-wrap items-center gap-3 rounded-xl border bg-card p-4 text-sm">
      <div className="min-w-0 flex-1">
        <p role="status" className="font-medium">{title}</p>
        <p className="mt-1 text-xs leading-5 text-muted-foreground">
          {status && <>English transcription {status.speech ? 'ready' : 'pending'} · Local answers {status.answers ? 'ready' : 'pending'}</>}
        </p>
        {pending && !ready && <p className="mt-1 text-xs text-muted-foreground">
          You can prepare meetings while setup continues in the background.
          {status?.running && status.progress !== null && ' Current package ' + status.progress + '%'}
        </p>}
        {!pending && !ready && <p className="mt-1 text-xs text-muted-foreground">Check your internet connection and free disk space, then retry.</p>}
      </div>
      {!ready && !pending && <Button size="sm" variant="secondary" onClick={() => void retrySetup()}>Retry setup</Button>}
    </section>
  )
}
