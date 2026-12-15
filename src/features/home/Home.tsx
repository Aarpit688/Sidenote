import { isTauri } from '@tauri-apps/api/core'
import { ChevronRight, Headphones, LockKeyhole, Plus } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { MeetingDialog } from '@/features/meetings/MeetingDialog'
import { useMeetings, type Meeting } from '@/features/meetings/meetings'
import { phaseLabel, useAudio } from '@/features/audio/audio'

export function Home({ onAudioSources, activate }: {
  onAudioSources: () => void
  activate: (meeting: Meeting) => Promise<void>
}) {
  const { meetings, tab: meetingTab, selectTab: setMeetingTab } = useMeetings()
  const [dialog, setDialog] = useState<Meeting | 'new' | null>(null)
  const phase = useAudio(state => state.phase)
  const status = phaseLabel[phase]
  const visible = meetings.filter(meeting => meeting.ended === (meetingTab === 'past'))

  return (
    <div className="flex min-h-[calc(100dvh-134px)] flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-sans text-[26px] font-semibold tracking-tight">Meetings</h1>
        <Button onClick={() => setDialog('new')}><Plus /> New meeting</Button>
      </header>

      <section className="mt-6 flex flex-1 flex-col">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-strong)]">
          <div className="relative inline-grid grid-cols-2">
            <span aria-hidden="true" className={cn(
              'absolute bottom-0 left-0 h-0.5 w-1/2 rounded-full bg-primary motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out',
              meetingTab === 'past' && 'translate-x-full',
            )} />
            {(['today', 'past'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setMeetingTab(tab)}
                aria-pressed={meetingTab === tab}
                className={cn(
                  'relative px-3 py-3 text-sm font-medium capitalize motion-safe:transition-colors',
                  meetingTab === tab
                    ? 'text-primary font-semibold'
                    : 'text-muted-foreground hover:text-foreground',
                )}
              >
                {tab}
              </button>
            ))}
          </div>
          <button onClick={onAudioSources} aria-label="Audio sources"
            className="flex items-center gap-2 rounded-md py-2 text-xs text-muted-foreground hover:text-foreground">
            <Headphones size={15} /> Audio sources
            <span className={cn('border-l pl-2', phase !== 'idle' && 'text-primary')} role="status">
              Capture {status.toLowerCase()}
            </span>
          </button>
        </div>

        {visible.length ? (
          <ul key={meetingTab} className="meeting-results my-2 flex-1 divide-y">
            {visible.map(meeting => {
              const matched = meeting.agent.skills.filter(s => s.mentioned).slice(0, 3)
              return (
                <li key={meeting.id}>
                  <button
                    className="flex w-full items-center gap-3 rounded-lg px-2 py-4 text-left transition-colors hover:bg-[var(--bg-hover)]"
                    onClick={() => setDialog(meeting)}
                  >
                    <span className="min-w-0 flex-1 space-y-1">
                      <span className="block truncate text-sm font-medium">{meeting.brief.role}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {[meeting.brief.company, meeting.brief.experience].filter(Boolean).join(' · ') || 'Interview'}
                      </span>
                      {matched.length > 0 && (
                        <span className="flex flex-wrap gap-1 pt-0.5">
                          {matched.map(skill => (
                            <span
                              key={skill.name}
                              className="rounded border bg-workspace px-1.5 py-0.5 text-[10.5px] text-muted-foreground"
                            >
                              {skill.name}
                            </span>
                          ))}
                        </span>
                      )}
                    </span>
                    <span
                      className={cn(
                        'rounded-md px-2 py-0.5 text-[11px] font-medium',
                        meeting.ended
                          ? 'border bg-workspace text-muted-foreground'
                          : 'bg-primary/10 text-primary font-semibold',
                      )}
                    >
                      {meeting.ended ? 'Ended' : 'Ready'}
                    </span>
                    <ChevronRight size={14} className="text-muted-foreground" />
                  </button>
                </li>
              )
            })}
          </ul>
        ) : (
          <div key={meetingTab} className="meeting-results flex flex-1 flex-col items-center justify-center py-10 text-center">
            <svg aria-hidden="true" viewBox="0 0 144 100" className="mb-4 w-32 text-primary" fill="none">
              <g transform="rotate(-12 65 50)">
                <rect x="31" y="13" width="60" height="70" rx="8" fill="var(--paper)" fillOpacity=".13" stroke="var(--paper)" />
                <path d="M42 27h27m-27 8h36m-36 8h22" stroke="var(--paper)" strokeWidth="2" strokeLinecap="round" />
              </g>
              <g transform="rotate(8 85 54)">
                <rect x="51" y="22" width="66" height="62" rx="10" fill="var(--bg-workspace)" />
                <rect x="51" y="22" width="66" height="62" rx="10" fill="currentColor" fillOpacity=".1" stroke="currentColor" />
                <path d="M63 53v3m6-10v16m6-21v26m6-18v10m6-23v36m6-27v18m6-14v10m6-7v4" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </g>
            </svg>
            <p className="text-lg font-semibold tracking-tight">
              {meetingTab === 'today' ? 'No meetings yet' : 'No past meetings yet'}
            </p>
            <p className="mt-1.5 max-w-[340px] text-sm leading-6 text-muted-foreground">
              {meetingTab === 'today'
                ? 'Create a meeting with the job description and your resume to tailor answers to the role.'
                : 'When you end a meeting, you’ll find it here. You can reopen it anytime.'}
            </p>
          </div>
        )}
        <div className="flex items-center gap-2 pt-5 text-xs text-muted-foreground">
          <LockKeyhole size={13} />
          {isTauri() ? 'Meetings are saved on this device.' : 'Refreshing this page clears your meetings.'}
        </div>
      </section>
      {dialog && <MeetingDialog initial={dialog === 'new' ? null : dialog}
        close={() => setDialog(null)} activate={activate} />}
    </div>
  )
}
