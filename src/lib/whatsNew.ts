export const WHATS_NEW_SEEN_KEY = 'sidenote.whatsNewSeen'

export type ReleaseHighlight = {
  id: string
  title: string
  summary: string
  description: string
}

export const RELEASE_HIGHLIGHTS: ReleaseHighlight[] = [
  {
    id: 'workspace',
    title: 'Redesigned workspace',
    summary: 'Crisp layout, smooth motion & maximized start',
    description:
      'A calmer desktop shell with beveled buttons, a sliding Grid/List toggle, list thumbnails, matte tooltips, smoother view transitions, and maximized startup on Windows.',
  },
  {
    id: 'new-tab',
    title: 'New tab launcher',
    summary: 'Quick search, recent meetings & shortcuts',
    description:
      'Open a new tab to start a meeting with Ctrl+N, browse all meetings, or jump straight into search with Ctrl+F without losing your place.',
  },
  {
    id: 'meeting-brief',
    title: 'Meeting brief & resume search',
    summary: 'Collapsible brief, skill pills & excerpts',
    description:
      'Review matched skills at a glance, toggle a custom job description, and search imported resume excerpts inside the redesigned Meeting brief panel.',
  },
  {
    id: 'feedback',
    title: 'Feedback & smart routing',
    summary: 'Bugs to Issues · Ideas & notes to Discussions',
    description:
      'Send reports right from the sidebar with a category selector, privacy checkbox, delivery receipt states, and automatic routing to GitHub Issues or Discussions.',
  },
  {
    id: 'updates',
    title: 'Release tour & live updates',
    summary: 'First-run highlights & live update status',
    description:
      'Review every new feature after an install or update with this release tour, live update checks inside What’s new, and direct links to the full changelog.',
  },
  {
    id: 'focused-overlay',
    title: 'A focused, adaptable overlay',
    summary: 'Compact controls & smarter window sizing',
    description:
      'Keep the reading view focused on capture, hide/show, and End. Question and answer editing and appearance controls are no longer inside the live overlay. It now fits the display area and collapses to a compact bar when hidden.',
  },
  {
    id: 'overlay-preview',
    title: 'Preview overlay preferences',
    summary: 'See your reading style before a session',
    description:
      'The Preferences preview now reflects your selected font, colors, width, spacing, and answer layout so you can review the overlay before starting.',
  },
]
