import { isTauri } from '@tauri-apps/api/core'
import { ChevronRight, Headphones, MicOff, Plus } from 'lucide-react'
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
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[22px] font-semibold tracking-tight">Home</h2>
        <span className="inline-flex items-center gap-1.5 rounded-full border bg-card px-2.5 py-1 text-[11px] font-medium text-muted-foreground">
          <MicOff size={12} /> Microphone off
        </span>
      </div>

      <div className="space-y-5">
        <section className="rounded-2xl border bg-card px-6 py-5">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
              <div className="max-w-md">
                <h1>
                  Your <em>meetings</em>
                </h1>
                <p className="mt-1 text-[13px] leading-5 text-muted-foreground">
                  {phase === 'idle' ? 'Choose an audio source for live interview questions.' : 'Meeting audio · ' + status}
                </p>
              </div>
              <Button onClick={onAudioSources} className="shrink-0 self-start sm:self-center">
                <Headphones /> Audio sources
              </Button>
            </div>
          </section>

          <section className="rounded-2xl border bg-card p-5">
            <div className="flex items-center justify-between gap-3">
              <div className="relative inline-grid grid-cols-2 rounded-lg bg-secondary p-0.5">
                <span aria-hidden="true" className={cn(
                  'absolute inset-y-0.5 left-0.5 w-[calc(50%-2px)] rounded-md bg-[var(--bg-active-pill)] shadow-xs motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out',
                  meetingTab === 'past' && 'translate-x-full',
                )} />
                {(['today', 'past'] as const).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setMeetingTab(tab)}
                    aria-pressed={meetingTab === tab}
                    className={cn(
                      'relative rounded-md px-3 py-1 text-xs font-medium capitalize motion-safe:transition-colors',
                      meetingTab === tab
                        ? 'text-[var(--fg-active-pill)] font-semibold'
                        : 'text-muted-foreground hover:text-foreground',
                    )}
                  >
                    {tab}
                  </button>
                ))}
              </div>
              <Button variant="outline" size="sm" onClick={() => setDialog('new')}>
                <Plus /> New meeting
              </Button>
            </div>

            {visible.length ? (
              <ul key={meetingTab} className="meeting-results my-4 divide-y border-y">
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
                              : 'bg-[var(--bg-active-pill)] text-[var(--fg-active-pill)] font-semibold',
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
              <div key={meetingTab} className="meeting-results py-10 text-center">
                <p className="text-sm font-medium text-foreground">
                  {meetingTab === 'today' ? 'No meetings yet' : 'No past meetings yet'}
                </p>
                <p className="mt-1 text-xs text-muted-foreground">
                  {meetingTab === 'today'
                    ? 'Add the job description and your resume to get answers tailored to the role.'
                    : 'When you end a meeting, you’ll find it here. You can reopen it anytime.'}
                </p>
                {meetingTab === 'today' && (
                  <Button variant="secondary" size="sm" className="mt-4" onClick={() => setDialog('new')}>
                    Create a meeting
                  </Button>
                )}
              </div>
            )}

          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>{isTauri() ? 'Meetings are saved on this device.' : 'Refreshing this page clears your meetings.'}</span>
            <span className="inline-flex items-center gap-1.5">Capture {status.toLowerCase()}</span>
          </div>
        </section>
      </div>
      {dialog && <MeetingDialog initial={dialog === 'new' ? null : dialog}
        close={() => setDialog(null)} activate={activate} />}
    </div>
  )
}
