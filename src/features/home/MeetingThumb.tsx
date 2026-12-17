import type { Meeting } from '@/features/meetings/meetings'

export function MeetingThumb({ meeting }: { meeting: Meeting }) {
  const name = (meeting.brief.company || meeting.brief.role).trim()
  const words = name.split(/\s+/).filter(Boolean)
  const initials = (words.length > 1 ? words.slice(0, 2).map(word => word[0]).join('') : name.slice(0, 2)).toUpperCase()

  return (
    <span
      aria-hidden="true"
      className="grid h-[44px] w-[76px] shrink-0 place-items-center overflow-hidden rounded-[4px] border border-[var(--border-strong)] bg-[var(--bg-thumb-list)] text-[13px] font-semibold tracking-[0.04em] text-foreground/80"
    >
      {initials || 'M'}
    </span>
  )
}
