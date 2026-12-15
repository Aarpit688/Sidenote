import { preferences, updatePreferences, useStorage } from '@/lib/storage'
import { isTauri } from '@tauri-apps/api/core'
import { Moon, PanelLeft, Sun } from 'lucide-react'
import { useEffect, useState } from 'react'
import { About } from '@/components/About'
import { AccountPopover, NotificationsPopover } from '@/components/Popovers'
import { SecondaryView } from '@/components/SecondaryViews'
import { Sidebar, type ChecklistState, type NavTab } from '@/components/Sidebar'
import { WindowControls } from '@/components/WindowControls'
import { Button } from '@/components/ui/button'
import { Tooltip } from '@/components/ui/tooltip'
import { Preferences } from '@/features/meetings/Preferences'
import { MeetingDialog } from '@/features/meetings/MeetingDialog'
import { Home } from '@/features/home/Home'
import { ModelSetupBanner } from '@/features/meetings/ModelSetupBanner'
import { observeModels } from '@/features/meetings/modelSetup'
import { AudioSources } from '@/features/audio/AudioSources'
import { CaptureControls } from '@/features/audio/CaptureControls'
import { ShareCheck } from '@/features/audio/ShareCheck'
import { observeAudio, useAudio } from '@/features/audio/audio'
import { Overlay } from '@/features/meetings/Overlay'
import { enterOverlay } from '@/features/meetings/window'
import { useMeetings, type Meeting } from '@/features/meetings/meetings'

export function App() {
  const [sidebarOpen, setSidebarOpen] = useState(() =>
    preferences?.sidebarOpen ?? window.innerWidth >= 900,
  )
  const [recent, setRecent] = useState<Meeting | null>(null)
  const [activeTab, setActiveTab] = useState<NavTab>('home')
  const [theme, setTheme] = useState<'dark' | 'light'>(preferences?.theme ?? 'dark')
  const [active, setActive] = useState<{ meeting: Meeting; restore: () => Promise<void> } | null>(null)
  const [restoreError, setRestoreError] = useState(false)
  const [testWindow, setTestWindow] = useState<{ restore: () => Promise<void> } | null>(null)
  const [privacyReviewed, setPrivacyReviewed] = useState(preferences?.privacyReviewed ?? false)
  const [audioTested, setAudioTested] = useState(preferences?.audioTested ?? false)
  const [shareVerified, setShareVerified] = useState(preferences?.shareVerified ?? false)
  const [unfinished, setUnfinished] = useState<string | null>(null)
  const failed = useStorage(state => state.failed)

  useEffect(() => {
    updatePreferences({ theme, sidebarOpen, privacyReviewed, audioTested, shareVerified })
  }, [theme, sidebarOpen, privacyReviewed, audioTested, shareVerified])

  async function finish(id: string) {
    try {
      await useMeetings.getState().finish(id)
      setUnfinished(null)
    } catch {
      setUnfinished(id)
    }
  }

  useEffect(observeAudio, [])
  useEffect(observeModels, [])

  useEffect(() => {
    return useAudio.subscribe((state) => {
      if (state.phase === 'live') setAudioTested(true)
    })
  }, [])

  useEffect(() => {
    document.documentElement.dataset.theme = theme
  }, [theme])

  useEffect(() => {
    if (active || testWindow) return
    function onKeyDown(event: KeyboardEvent) {
      if (!(event.ctrlKey || event.metaKey) || event.altKey || event.shiftKey) return
      const target = event.target as HTMLElement | null
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) {
        return
      }
      const key = event.key.toLowerCase()
      if (document.querySelector('[role=dialog]')) return
      if (key === '5') {
        event.preventDefault()
        setActiveTab('preferences')
      } else if (key === 'b') {
        event.preventDefault()
        setSidebarOpen(prev => !prev)
      } else if (key === '1') {
        event.preventDefault()
        setActiveTab('home')
      } else if (key === '2') {
        event.preventDefault()
        setActiveTab('meetings')
      } else if (key === '3') {
        event.preventDefault()
        setActiveTab('shortcuts')
      } else if (key === '4') {
        event.preventDefault()
        setActiveTab('privacy')
        setPrivacyReviewed(true)
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [active, testWindow])

  const checklist: ChecklistState = {
    privacyReviewed,
    audioTested,
    shareVerified,
  }

  async function activate(meeting: Meeting) {
    setRestoreError(false)
    const restore = await enterOverlay()
    setActive({ meeting, restore })
  }

  if (testWindow) {
    return <ShareCheck close={() => {
      void testWindow.restore().catch(() => setRestoreError(true)).finally(() => setTestWindow(null))
    }} />
  }

  if (active) {
    return <Overlay meeting={active.meeting} onEnd={async () => {
      await useAudio.getState().control('stop')
      try {
        await active.restore()
      } catch {
        setRestoreError(true)
      }
      await finish(active.meeting.id)
      setActive(null)
    }} />
  }

  const handleSelectNav = (tab: NavTab) => {
    setActiveTab(tab)
    if (tab === 'privacy') setPrivacyReviewed(true)
    if (typeof window !== 'undefined' && window.innerWidth < 760) {
      setSidebarOpen(false)
    }
  }

  return (
    <div
      className={
        isTauri()
          ? 'flex h-dvh flex-col overflow-hidden rounded-lg border bg-background text-foreground'
          : 'flex h-dvh flex-col overflow-hidden bg-background text-foreground'
      }
    >
      <header data-tauri-drag-region className="flex h-11 shrink-0 items-center justify-between px-3 select-none">
        <div className="flex items-center gap-1">
          <Tooltip label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'} shortcut="Ctrl+B" side="bottom">
            <Button
              variant="ghost"
              size="icon"
              aria-label={sidebarOpen ? 'Collapse sidebar' : 'Expand sidebar'}
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen((prev) => !prev)}
            >
              <PanelLeft size={16} />
            </Button>
          </Tooltip>
          <AccountPopover onNavigate={handleSelectNav} />
        </div>

        <div data-tauri-drag-region className="h-full flex-1" />

        <CaptureControls />
        <div className="flex items-center gap-1">
          <Tooltip label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'} side="bottom">
            <Button
              variant="ghost"
              size="icon"
              aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
              onClick={() => setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))}
            >
              {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
            </Button>
          </Tooltip>
          <NotificationsPopover />
          <About />
          <WindowControls />
        </div>
      </header>

      <div className="flex min-h-0 flex-1 gap-2 px-2 pb-2 md:px-3 md:pb-3">
        <Sidebar
          open={sidebarOpen}
          activeTab={activeTab}
          checklist={checklist}
          onSelect={handleSelectNav}
          onRecent={meeting => {
            handleSelectNav('home')
            useMeetings.getState().selectTab(meeting.ended ? 'past' : 'today')
            setRecent(meeting)
          }}
          onCloseMobile={() => setSidebarOpen(false)}
        />

        {recent && <MeetingDialog initial={recent} close={() => setRecent(null)}
          activate={async meeting => { await activate(meeting); setRecent(null) }} />}
        <div className="workspace-scroll min-w-0 flex-1 overflow-y-auto overscroll-contain rounded-2xl border bg-workspace">
          <main
            key={activeTab}
            className="view-enter mx-auto max-w-[1040px] px-5 py-7 sm:px-8 sm:py-8"
          >
            {failed && <p role="alert" className="mb-4 text-sm">We couldn’t save your changes. <button className="underline" onClick={() => updatePreferences({})}>Retry</button></p>}
            {unfinished && <p role="alert" className="mb-4 text-sm">Your meeting ended, but we couldn’t move it to Past. <button className="underline" onClick={() => void finish(unfinished)}>Retry</button></p>}
            {restoreError && <p role="alert" className="mb-4 text-sm">Restart Sidenote to restore your window settings.</p>}
            <ModelSetupBanner details={activeTab === 'preferences'} />
            {activeTab === 'preferences' ? <Preferences /> : activeTab === 'home' ? (
              <Home onAudioSources={() => handleSelectNav('meetings')} activate={activate} />
            ) : activeTab === 'meetings' ? (
              <AudioSources back={() => setActiveTab('home')} preflight={async () => {
                setRestoreError(false)
                const restore = await enterOverlay()
                setShareVerified(true)
                setTestWindow({ restore })
              }} />
            ) : (
              <SecondaryView
                tab={activeTab}
                onReturnHome={() => setActiveTab('home')}
              />
            )}
          </main>
        </div>
      </div>
    </div>
  )
}
