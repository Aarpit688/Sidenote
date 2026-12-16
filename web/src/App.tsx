import { useRelease } from './data/release'
import {
  ArrowRight,
  Cpu,
  Download,
  FileText,
  Keyboard,
  Layers,
  Mic,
  Moon,
  Play,
  Search,
  ShieldCheck,
  Sun,
} from 'lucide-react'
import { useEffect, useState } from 'react'
import { CommandPalette } from './components/CommandPalette'
import { DownloadPage } from './components/DownloadPage'
import { OverlayPreview } from './components/OverlayPreview'
import { featureGrid, releaseUrl, repoUrl, type FeatureGridItem } from './data/sidenote'

function BrandMark() {
  return (
    <svg width="24" height="24" viewBox="0 0 512 512" fill="none" aria-hidden="true" className="shrink-0">
      <rect x="12" y="12" width="488" height="488" rx="134" fill="#ffb35a" />
      <path d="M110 256v62m73-160v222m73-276v241m73-174v105m73-65v34" stroke="#211b16" strokeWidth="42" strokeLinecap="round" />
      <circle cx="374" cy="365" r="36" fill="#211b16" />
    </svg>
  )
}

function GitHubIcon({ size = 18 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" className="shrink-0">
      <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0 1 12 6.844a9.59 9.59 0 0 1 2.504.337c1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.02 10.02 0 0 0 22 12.017C22 6.484 17.522 2 12 2Z" />
    </svg>
  )
}

const iconMap: Record<FeatureGridItem['icon'], typeof Mic> = {
  mic: Mic,
  file: FileText,
  cpu: Cpu,
  layers: Layers,
  keyboard: Keyboard,
  shield: ShieldCheck,
}

export function App() {
  const updates = useRelease()
  const [theme, setTheme] = useState<'dark' | 'light'>('dark')
  const [page, setPage] = useState<'landing' | 'download'>(() =>
    typeof window !== 'undefined' && window.location.hash === '#download' ? 'download' : 'landing',
  )
  const [searchOpen, setSearchOpen] = useState(false)

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    const onHashChange = () => {
      setPage(window.location.hash === '#download' ? 'download' : 'landing')
    }
    window.addEventListener('hashchange', onHashChange)
    return () => window.removeEventListener('hashchange', onHashChange)
  }, [])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault()
        setSearchOpen(prev => !prev)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  function openDownload() {
    window.location.hash = '#download'
    setPage('download')
    window.scrollTo({ top: 0, behavior: 'instant' as ScrollBehavior })
  }

  function openLanding(hash = '') {
    setPage('landing')
    if (hash) {
      window.location.hash = hash
      requestAnimationFrame(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }))
    } else {
      window.history.replaceState(null, '', '#')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    }
  }

  return (
    <div className="flex min-h-screen flex-col bg-background text-default">
      <header className="sticky top-0 z-40 h-16 border-b bg-background/85 backdrop-blur-sm">
        <div className="mx-auto flex h-full max-w-7xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-5 lg:flex-1">
            <button
              type="button"
              onClick={() => openLanding()}
              className="flex items-center gap-2.5 text-base font-bold tracking-tight text-foreground"
            >
              <BrandMark />
              <span>Sidenote</span>
            </button>

            <nav aria-label="Primary links" className="hidden items-center gap-4 text-sm font-medium text-muted sm:flex">
              <button
                type="button"
                onClick={() => openLanding('#features')}
                className="transition-colors hover:text-foreground"
              >
                Features
              </button>
              <button
                type="button"
                onClick={() => openLanding('#preview')}
                className="transition-colors hover:text-foreground"
              >
                Demo
              </button>
            </nav>
          </div>

          <div className="hidden flex-1 lg:flex">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="flex w-full items-center gap-2 rounded-md border bg-elevated px-3 py-1.5 text-sm font-medium text-muted transition-colors hover:bg-muted-bg hover:text-foreground"
            >
              <Search size={15} />
              <span className="truncate">Search…</span>
              <span className="ml-auto flex items-center gap-0.5">
                <kbd className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-sm border border-border-accent bg-muted-bg px-1 font-sans text-[11px] font-medium text-foreground uppercase">
                  Ctrl
                </kbd>
                <kbd className="inline-flex h-5 min-w-[20px] items-center justify-center rounded-sm border border-border-accent bg-muted-bg px-1 font-sans text-[11px] font-medium text-foreground uppercase">
                  K
                </kbd>
              </span>
            </button>
          </div>

          <div className="flex items-center justify-end gap-1.5 lg:flex-1">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search"
              className="rounded-md p-2 text-default transition-colors hover:bg-elevated lg:hidden"
            >
              <Search size={18} />
            </button>

            <button
              type="button"
              onClick={() => setTheme(prev => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-md p-2 text-default transition-colors hover:bg-elevated"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>

            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub"
              className="hidden rounded-md p-2 text-default transition-colors hover:bg-elevated min-[400px]:block"
            >
              <GitHubIcon size={18} />
            </a>

            {page === 'landing' && <button
              type="button"
              onClick={openDownload}
              className="ml-1 inline-flex items-center gap-1.5 rounded-md bg-primary px-2 py-1.5 text-sm font-semibold text-primary-fg transition-colors hover:bg-primary-hover sm:px-3"
            >
              <Download size={14} className="hidden sm:block" />
              <span>Download</span>
            </button>}
          </div>
        </div>
      </header>

      <main className="flex-1">
        {page === 'download' ? (
          <DownloadPage {...updates} />
        ) : (
          <div className="panel-enter">
            <section className="mx-auto max-w-5xl px-4 pt-20 pb-14 text-center sm:px-6 sm:pt-28 sm:pb-16 lg:px-8 lg:pt-32">
              <p className="mb-4 inline-flex items-center justify-center gap-1.5 text-sm font-semibold text-primary">
                {updates.release ? updates.release.tag + ' for Windows' : 'Windows desktop app'}
              </p>

              <h1 className="text-4xl font-bold tracking-tight text-balance text-foreground sm:text-6xl lg:text-[64px] lg:leading-[1.05]">
                Bring your experience into the conversation
              </h1>

              <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-balance text-muted sm:text-xl">
                <strong className="font-semibold text-foreground">Sidenote</strong> turns spoken interview questions into answer suggestions based on your resume and the role, right alongside Google Meet.
              </p>

              <div className="mt-10 flex flex-wrap justify-center gap-x-4 gap-y-3">
                <button
                  type="button"
                  onClick={openDownload}
                  className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-base font-semibold text-primary-fg transition-colors hover:bg-primary-hover"
                >
                  <span>Get Sidenote</span>
                  <ArrowRight size={18} />
                </button>

                <a
                  href={repoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-md border border-border-accent bg-background px-4 py-2.5 text-base font-medium text-default transition-colors hover:bg-elevated"
                >
                  <GitHubIcon size={18} />
                  <span>Star on GitHub</span>
                </a>

                <a
                  href="#preview"
                  className="inline-flex items-center gap-2 rounded-md border border-border-accent bg-background px-4 py-2.5 text-base font-medium text-default transition-colors hover:bg-elevated"
                >
                  <Play size={16} />
                  <span>Try the demo</span>
                </a>
              </div>
            </section>

            <section id="preview" className="mx-auto max-w-5xl scroll-mt-24 px-4 pb-16 sm:px-6 lg:px-8">
              <OverlayPreview />
              <p className="mt-4 text-center text-sm text-muted">Use Sidenote only when everyone agrees to transcription and the interviewer permits AI assistance.</p>
            </section>

            <section id="features" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-16 sm:px-6 sm:py-24 lg:px-8 lg:py-28">
              <div className="mx-auto max-w-3xl text-center">
                <p className="mb-3 text-sm font-semibold tracking-wide text-primary uppercase">
                  How it works
                </p>
                <h2 className="text-3xl font-bold tracking-tight text-balance text-foreground sm:text-4xl lg:text-5xl">
                  From your resume to a live answer
                </h2>
                <p className="mt-5 text-base text-balance text-muted sm:text-lg">
                  Prepare a meeting brief, choose your AI model and start audio capture with permission. Review each suggestion before you use it.
                </p>
              </div>

              <div className="mx-auto mt-8 flex max-w-2xl flex-col items-center gap-3 border-y py-5 text-center sm:flex-row sm:gap-6 sm:text-left">
                <strong className="whitespace-nowrap text-3xl font-semibold tracking-tight text-primary">100 ms</strong>
                <p className="text-sm leading-6 text-muted">
                  <span className="font-semibold text-foreground">Reported time from transcript to AI output.</span>{' '}
                  This excludes speech recognition and display time. Speed varies by model and hardware. In a separate local test, the first text arrived after 1.25 seconds.
                </p>
              </div>
              <div className="mt-12 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {featureGrid.map(item => {
                  const Icon = iconMap[item.icon]
                  return (
                    <div key={item.id} className="flex items-start gap-3 rounded-sm p-1">
                      <div className="mt-0.5 shrink-0 p-0.5">
                        <Icon size={20} className="text-primary" />
                      </div>
                      <div>
                        <h3 className="text-base font-semibold text-foreground">{item.title}</h3>
                        <p className="mt-1 text-[15px] leading-relaxed text-muted">
                          {item.description}
                        </p>
                        {item.keys && (
                          <div className="mt-2.5 flex flex-wrap gap-1.5">
                            {item.keys.map(key => (
                              <kbd
                                key={key}
                                className="inline-block rounded-md border border-border-accent bg-muted-bg px-1.5 py-0.5 font-mono text-xs font-medium text-foreground"
                              >
                                {key}
                              </kbd>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
            </section>

            <section className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8 lg:pb-24">
              <div className="rounded-xl border bg-elevated px-6 py-12 text-center sm:px-12 sm:py-16">
                <h2 className="mx-auto max-w-2xl text-2xl font-bold tracking-tight text-foreground sm:text-3xl lg:text-4xl">
                  Start with your next interview
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-base text-muted sm:text-lg">
                  Set up Sidenote on Windows and try the overlay with a sample question before your call.
                </p>
                <div className="mt-8 flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={openDownload}
                    className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-fg transition-colors hover:bg-primary-hover"
                  >
                    <span>Download for Windows</span>
                    <ArrowRight size={16} />
                  </button>
                  <a
                    href={updates.release?.notes ?? releaseUrl + '/latest'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-md border border-border-accent bg-background px-4 py-2.5 text-sm font-medium text-default transition-colors hover:bg-muted-bg"
                  >
                    <span>Release notes</span>
                  </a>
                </div>
              </div>
            </section>
          </div>
        )}
      </main>

      <footer className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 py-6 sm:px-6 lg:flex-row lg:px-8">
          <div className="text-sm text-muted">
            Sidenote by hemanshulabs
          </div>

          <div className="flex items-center gap-1.5">
            <a
              href={repoUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="GitHub repository"
              className="rounded-md p-1.5 text-default transition-colors hover:bg-elevated"
            >
              <GitHubIcon size={16} />
            </a>
            <button
              type="button"
              onClick={() => setTheme(prev => (prev === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
              className="rounded-md p-1.5 text-default transition-colors hover:bg-elevated"
            >
              {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
            </button>
          </div>
        </div>
      </footer>

      <CommandPalette
        open={searchOpen}
        theme={theme}
        onClose={() => setSearchOpen(false)}
        onNavigate={target => {
          if (target === 'download') openDownload()
          else if (target === 'overview') openLanding()
          else openLanding(`#${target}`)
        }}
        onToggleTheme={() => setTheme(prev => (prev === 'dark' ? 'light' : 'dark'))}
      />
    </div>
  )
}
