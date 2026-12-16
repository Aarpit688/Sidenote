export const releaseUrl = 'https://github.com/hemanshulabs/sidenote/releases'
export const repoUrl = 'https://github.com/hemanshulabs/sidenote'

export type FeatureGridItem = {
  id: string
  icon: 'mic' | 'file' | 'cpu' | 'shield' | 'layers' | 'keyboard'
  title: string
  description: string
  keys?: string[]
}

export const featureGrid: FeatureGridItem[] = [
  {
    id: 'detection',
    icon: 'mic',
    title: 'English transcription',
    description: 'Select your Google Meet audio in Chrome. Sidenote listens for questions on your PC while your microphone stays under your control.',
  },
  {
    id: 'resume',
    icon: 'file',
    title: 'Your experience in context',
    description: 'Paste your resume or import a text-based PDF or TXT file. Review which skills match the job before your call.',
  },
  {
    id: 'models',
    icon: 'cpu',
    title: 'Local AI or Cloud AI',
    description: 'Choose a model for each meeting. Run answers on your PC or allow Groq to use the question and relevant resume excerpts.',
  },
  {
    id: 'overlay',
    icon: 'layers',
    title: 'An adjustable overlay',
    description: 'Change the font, colors and opacity. Show just the answer or keep the question in view alongside code, tables and examples.',
  },
  {
    id: 'shortcuts',
    icon: 'keyboard',
    title: 'Keyboard shortcuts',
    description: 'Use Ctrl + Shift + F9 to hide or show the overlay while you stay in the conversation.',
    keys: ['Ctrl', 'Shift', 'F9'],
  },
  {
    id: 'privacy',
    icon: 'shield',
    title: 'Screen sharing check',
    description: 'Try the sample overlay with another participant before sharing. What others see can vary with your screen sharing settings.',
  },
]
