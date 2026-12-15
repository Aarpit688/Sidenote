import { useState } from 'react'
import { Search } from 'lucide-react'
import type { Meeting } from './meetings'

export function Context({ meeting }: { meeting: Meeting }) {
  const [query, setQuery] = useState('')
  const { agent, brief } = meeting
  const mentioned = agent.skills.filter(skill => skill.mentioned)
  const missing = agent.skills.filter(skill => !skill.mentioned)
  const matches = query.trim() ? agent.retrieve(query) : agent.highlights

  return (
    <div className="space-y-4 break-words text-[13px] leading-5">
      <div>
        <h3 className="font-medium">Required experience</h3>
        <p className="text-muted-foreground">{brief.experience}</p>
      </div>
      <details>
        <summary className="cursor-pointer font-medium">Job description</summary>
        <p className="mt-1 whitespace-pre-wrap text-muted-foreground">{brief.description}</p>
      </details>
      <div>
        <h3 className="mb-1.5 font-medium">Required skills in your résumé</h3>
        {mentioned.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {mentioned.map(skill => (
              <span key={skill.name} className="rounded-md border bg-card px-2 py-0.5 text-xs text-foreground">
                {skill.name}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-muted-foreground">None of the required skills appear by name in your résumé.</p>
        )}
        {missing.length > 0 && <p className="mt-2.5 text-muted-foreground">
          <span className="font-medium text-foreground">Not listed by name</span> · {missing.map(skill => skill.name).join(', ')}
        </p>}
      </div>
      <div className="border-t pt-4">
        <h3 className="mb-2 font-medium">Relevant experience</h3>
        <label className="mb-3 flex items-center gap-2 rounded-lg border bg-card px-3 focus-within:border-[var(--border-strong)]">
          <Search size={14} className="shrink-0 text-muted-foreground" />
          <input type="search" aria-label="Search this résumé" placeholder="Search this résumé" value={query}
            onChange={event => setQuery(event.target.value)} maxLength={200} autoComplete="off" spellCheck={false}
            className="min-w-0 flex-1 py-2 outline-none placeholder:text-muted-foreground" />
        </label>
        <ul className="space-y-2 text-muted-foreground" aria-live="polite">
          {matches.map(line => <li key={line} className="border-l-2 border-[var(--border-strong)] pl-3">{line}</li>)}
          {!matches.length && <li>No matches found. Try a different keyword.</li>}
        </ul>
      </div>
    </div>
  )
}
