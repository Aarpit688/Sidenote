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
    description: 'Listens to selected Chrome meeting audio while your mic stays off.',
  },
  {
    id: 'resume',
    icon: 'file',
    title: 'Resume context',
    description: 'Import TXT or text-based PDF files and check matching skills.',
  },
  {
    id: 'models',
    icon: 'cpu',
    title: 'Local or Cloud AI',
    description: 'Run answers on-device by default, or allow optional Groq.',
  },
  {
    id: 'overlay',
    icon: 'layers',
    title: 'Adjustable overlay',
    description: 'Tune fonts, colors, opacity, and answer-only reading mode.',
  },
  {
    id: 'shortcuts',
    icon: 'keyboard',
    title: 'Keyboard shortcuts',
    description: 'Hide or show the overlay anytime without leaving the call.',
    keys: ['Ctrl', 'Shift', 'F9'],
  },
  {
    id: 'privacy',
    icon: 'shield',
    title: 'Screen-share check',
    description: 'Test the sample overlay with another participant before sharing.',
  },
]
