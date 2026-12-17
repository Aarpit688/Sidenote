import { useState } from 'react'
import { ChevronDown, Search } from 'lucide-react'
import type { Meeting } from './meetings'

export function Context({ meeting }: { meeting: Meeting }) {
  const [query, setQuery] = useState('')
  const [descOpen, setDescOpen] = useState(false)
  const { agent, brief } = meeting
  const mentioned = agent.skills.filter(skill => skill.mentioned)
  const missing = agent.skills.filter(skill => !skill.mentioned)
  const matches = query.trim() ? agent.retrieve(query) : agent.highlights

  return (
    <div className="space-y-3 break-words text-[12px] leading-[1.5]">
      <div className="flex items-baseline justify-between gap-4 border-b border-[var(--border-subtle)] pb-2.5">
        <span className="shrink-0 text-[11px] font-medium text-muted-foreground">Experience</span>
        <span className="text-right text-[12px] text-foreground">{brief.experience}</span>
      </div>

      <div className="border-b border-[var(--border-subtle)] pb-2.5">
        <button
          type="button"
          aria-expanded={descOpen}
          onClick={() => setDescOpen(prev => !prev)}
          className="flex w-full items-center justify-between gap-2 text-left text-[11.5px] font-medium text-foreground transition-colors hover:text-foreground/85"
        >
          <span>Job description</span>
          <ChevronDown
            size={12}
            className={`shrink-0 text-muted-foreground transition-transform duration-180 ease-[var(--ease-out)] motion-reduce:transition-none ${descOpen ? 'rotate-180' : ''}`}
          />
        </button>
        {descOpen && (
          <p className="mt-2 max-h-36 overflow-y-auto whitespace-pre-wrap rounded-[6px] border border-[var(--border-subtle)] bg-card px-2.5 py-2 text-[11.5px] leading-[1.55] text-muted-foreground">
            {brief.description}
          </p>
        )}
      </div>

      <div className="border-b border-[var(--border-subtle)] pb-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <h3 className="text-[11px] font-medium text-muted-foreground">Skills in resume</h3>
          {agent.skills.length > 0 && (
            <span className="text-[10.5px] tabular-nums text-muted-foreground">
              {mentioned.length}/{agent.skills.length} matched
            </span>
          )}
        </div>
        {mentioned.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {mentioned.map(skill => (
              <span
                key={skill.name}
                className="inline-flex items-center gap-1.5 rounded-[5px] border border-[var(--border-popover)] bg-secondary px-2 py-[2px] text-[11px] font-medium text-foreground"
              >
                <span aria-hidden="true" className="size-[5px] rounded-full bg-[var(--ready)]" />
                {skill.name}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-[11.5px] text-muted-foreground">
            None of the required skills appear by name in your resume.
          </p>
        )}
        {missing.length > 0 && (
          <p className="mt-2 text-[11.5px] leading-[1.5] text-muted-foreground">
            <span className="font-medium text-foreground/85">Not listed by name</span> · {missing.map(skill => skill.name).join(', ')}
          </p>
        )}
      </div>

      <div>
        <h3 className="mb-2 text-[11px] font-medium text-muted-foreground">Relevant experience</h3>
        <label className="mb-2.5 flex h-7 items-center gap-2 rounded-[6px] border border-[var(--border-strong)] bg-card px-2.5 transition-colors focus-within:border-[var(--accent-toggle)]">
          <Search size={12} className="shrink-0 text-muted-foreground" />
          <input
            type="search"
            aria-label="Search this resume"
            placeholder="Search this resume"
            value={query}
            onChange={event => setQuery(event.target.value)}
            maxLength={200}
            autoComplete="off"
            spellCheck={false}
            className="min-w-0 flex-1 bg-transparent text-[11.5px] text-foreground outline-none placeholder:text-muted-foreground"
          />
        </label>
        <ul className="space-y-1.5" aria-live="polite">
          {matches.map(line => (
            <li
              key={line}
              className="rounded-[6px] border border-[var(--border-subtle)] bg-card px-2.5 py-2 text-[11.5px] leading-[1.5] text-foreground/85"
            >
              {line}
            </li>
          ))}
          {!matches.length && (
            <li className="py-1 text-[11.5px] text-muted-foreground">
              No matches found. Try a different keyword.
            </li>
          )}
        </ul>
      </div>
    </div>
  )
}
