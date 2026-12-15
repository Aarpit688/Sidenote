import { isTauri } from '@tauri-apps/api/core'
import { Headphones, LockKeyhole, Pencil, Plus } from 'lucide-react'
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
  const [edit, setEdit] = useState(false)
  const visible = meetings.filter(meeting => meeting.ended === (meetingTab === 'past'))
  const firstMeeting = !visible.length && meetingTab === 'today'
  const create = <Button onClick={() => setDialog('new')}><Plus /> New meeting</Button>
  const phase = useAudio(state => state.phase)
  const status = phaseLabel[phase]

  return (
    <div className="flex min-h-[calc(100dvh-134px)] flex-col">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="font-sans text-2xl font-semibold tracking-tight">Meetings</h1>
        {!firstMeeting && create}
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
              {phase === 'idle' ? 'Capture off' : status}
            </span>
          </button>
        </div>

        {visible.length ? (
          <ul key={meetingTab} className="meeting-results my-2 flex-1 divide-y">
            {visible.map(meeting => {
              const { role, company, experience } = meeting.brief
              const name = company || role
              const hue = [...name].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) % 360, 0)
              return (
                <li key={meeting.id} className="flex flex-wrap items-center gap-3 py-5">
                  <button className="flex min-w-0 flex-[1_1_260px] items-start gap-3 rounded-lg text-left"
                    onClick={() => setDialog(meeting)}>
                    <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-xl text-base font-semibold"
                      style={{ background: 'hsl(' + hue + ' 35% 84%)', color: 'hsl(' + hue + ' 45% 22%)' }}>
                      {[...name][0]?.toUpperCase()}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-[15px] font-semibold">{role}</span>
                      <span className="mt-1 block truncate text-[13px] text-muted-foreground">
                        {[company, experience].filter(Boolean).join(' \u00b7 ')}
                      </span>
                      <span className="mt-2 flex flex-wrap gap-1.5">
                        {meeting.agent.skills.slice(0, 3).map(skill => (
                          <span key={skill.name} className="max-w-full truncate rounded-md bg-secondary px-2 py-1 text-xs text-muted-foreground">{skill.name}</span>
                        ))}
                      </span>
                    </span>
                    <span className={cn('flex items-center gap-1.5 pt-1 text-xs font-medium', meeting.ended ? 'text-muted-foreground' : 'text-[var(--ready)]')}>
                      <span className="size-1.5 rounded-full bg-current" />{meeting.ended ? 'Ended' : 'Ready'}
                    </span>
                  </button>
                  <div className="ml-auto flex items-center gap-2">
                    <Button variant="ghost" size="sm" onClick={() => { setEdit(true); setDialog(meeting) }}><Pencil /> Edit</Button>
                    <Button variant="secondary" size="sm" onClick={() => setDialog(meeting)}>{meeting.ended ? 'Reopen' : 'Review'}</Button>
                  </div>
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
              {meetingTab === 'today' ? 'Prepare for your interview' : 'No past meetings yet'}
            </p>
            <p className="mt-1.5 max-w-[340px] text-sm leading-6 text-muted-foreground">
              {meetingTab === 'today'
                ? 'Add the job details and your resume to personalize your interview answers.'
                : 'When you end a meeting, you’ll find it here. You can reopen it anytime.'}
            </p>
            {firstMeeting && <div className="mt-5">{create}</div>}
          </div>
        )}
        <div className="flex items-center gap-2 pt-5 text-xs text-muted-foreground">
          <LockKeyhole size={13} />
          {isTauri() ? 'Meetings are saved on this device.' : 'Refreshing this page clears your meetings.'}
        </div>
      </section>
      {dialog && <MeetingDialog initial={dialog === 'new' ? null : dialog}
        edit={edit} close={() => { setDialog(null); setEdit(false) }} activate={activate} />}
    </div>
  )
}
