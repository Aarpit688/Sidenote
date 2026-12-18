import { ArrowUpRight, ChevronDown, Download } from 'lucide-react'
import { useState } from 'react'
import { releaseUrl, repoUrl } from '../data/sidenote'
import type { PlatformId, useRelease } from '../data/release'

const platforms: Array<{ id: PlatformId; label: string; requirement: string; formats: string }> = [
  { id: 'windows', label: 'Windows', requirement: 'Windows 11 · 64-bit', formats: '.exe setup installer' },
  { id: 'macos', label: 'macOS', requirement: 'Apple Silicon & Intel', formats: '.dmg disk image' },
  { id: 'linux', label: 'Linux', requirement: 'x86_64', formats: '.AppImage & .deb packages' },
]

function detectPlatform(): PlatformId {
  if (typeof navigator === 'undefined') return 'windows'
  const ua = navigator.userAgent.toLowerCase()
  if (ua.includes('mac')) return 'macos'
  if (ua.includes('linux')) return 'linux'
  return 'windows'
}

const help = [
  ['How do I install Sidenote?', 'On Windows, run the .exe installer; setup downloads about 570 MB of local models plus runtime files. On macOS, open the .dmg (Apple Silicon or Intel) and drag Sidenote to Applications. On Linux, install the .deb package or run chmod +x on the .AppImage.'],
  ['How do I upgrade from an earlier version?', 'Run the latest installer for your OS. Starting with v0.4.0 on Windows, the desktop app checks for new releases and asks before installing a signed update. On macOS and Linux, replace your previous app or package with the newer release below.'],
  ['Do I need an API key?', 'Local AI works without a key once setup finishes. For Cloud AI, add your own Groq key under Preferences, then Models & API keys. Groq limits and charges may apply.'],
]

export function DownloadPage({ release, failed, retry }: ReturnType<typeof useRelease>) {
  const [selected, setSelected] = useState<PlatformId>(detectPlatform)
  const platform = platforms.find(item => item.id === selected) ?? platforms[0]
  const assets = release?.assets[selected] ?? []
  const primary = assets[0]

  return (
    <div className="panel-enter mx-auto max-w-[680px] px-5 py-16 sm:px-8 sm:py-24">
      <section className="rounded-[10px] border border-[var(--border-strong)] bg-elevated p-8 text-center sm:p-12">
        <img src="/sidenote.svg" alt="" width={56} height={56} className="mx-auto mb-6 size-14" />
        <h1 className="text-[32px] font-medium tracking-[-0.03em] text-foreground sm:text-[40px] sm:leading-[1.1]">
          Download Sidenote
        </h1>
        <p className="mt-3 text-[15px] text-muted">
          Windows, macOS &amp; Linux · No sign-up required
        </p>

        <div
          role="tablist"
          aria-label="Operating system"
          className="mx-auto mt-7 inline-flex items-center gap-1 rounded-[8px] border border-[var(--border-subtle)] bg-workspace p-1"
        >
          {platforms.map(item => {
            const active = item.id === selected
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setSelected(item.id)}
                className={
                  active
                    ? 'surface-btn h-8 rounded-[6px] px-4 text-[13.5px] font-medium text-foreground'
                    : 'h-8 rounded-[6px] px-4 text-[13.5px] font-medium text-muted transition-colors hover:text-foreground'
                }
              >
                {item.label}
              </button>
            )
          })}
        </div>

        <p className="mt-4 text-[13px] text-muted">
          {platform.requirement} · {platform.formats}
        </p>

        <div className="mt-6" aria-live="polite">
          {release ? (
            assets.length === 1 && primary ? (
              <>
                <a
                  href={primary.download}
                  className="primary-btn inline-flex h-11 items-center justify-center gap-2.5 rounded-[7px] px-6 text-[14.5px] font-medium"
                >
                  <Download size={16} />
                  <span>Download for {platform.label}</span>
                </a>
                <p className="mt-4 text-[13.5px] tabular-nums text-muted">
                  {release.tag} · {primary.size} · {release.date}
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2.5">
                  <a
                    className="surface-btn inline-flex h-9 items-center gap-1.5 rounded-[6px] px-3.5 text-[13.5px] font-medium"
                    href={release.notes}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Release notes <ArrowUpRight size={14} />
                  </a>
                  {primary.checksum && (
                    <a
                      className="surface-btn inline-flex h-9 items-center gap-1.5 rounded-[6px] px-3.5 text-[13.5px] font-medium"
                      href={primary.checksum}
                    >
                      SHA-256 checksum <Download size={14} />
                    </a>
                  )}
                </div>
              </>
            ) : assets.length > 1 ? (
              <>
                <div className="divide-y divide-[var(--border-subtle)] overflow-hidden rounded-[8px] border border-[var(--border-card)] bg-workspace text-left">
                  {assets.map((asset, index) => (
                    <div
                      key={asset.name}
                      className="flex flex-col gap-3 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between"
                    >
                      <div className="min-w-0">
                        <p className="text-[14px] font-medium text-foreground">{asset.label}</p>
                        <p className="mt-0.5 truncate text-[12.5px] tabular-nums text-muted">
                          {asset.detail} · {asset.size}
                        </p>
                      </div>
                      <div className="flex shrink-0 flex-wrap items-center gap-2">
                        {asset.checksum && (
                          <a
                            href={asset.checksum}
                            aria-label={`SHA-256 checksum for ${asset.name}`}
                            className="surface-btn inline-flex h-9 items-center gap-1.5 rounded-[6px] px-3 text-[13px] font-medium"
                          >
                            SHA-256
                          </a>
                        )}
                        <a
                          href={asset.download}
                          aria-label={`Download ${asset.label} (${asset.name})`}
                          className={
                            index === 0
                              ? 'primary-btn inline-flex h-9 items-center gap-1.5 rounded-[6px] px-3.5 text-[13.5px] font-medium'
                              : 'surface-btn inline-flex h-9 items-center gap-1.5 rounded-[6px] px-3.5 text-[13.5px] font-medium'
                          }
                        >
                          <Download size={14} />
                          <span>{asset.format}</span>
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3 text-[13px] text-muted">
                  <span className="tabular-nums">{release.tag} · {release.date}</span>
                  <a
                    className="surface-btn inline-flex h-8 items-center gap-1.5 rounded-[6px] px-3 text-[12.5px] font-medium text-foreground"
                    href={release.notes}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Release notes <ArrowUpRight size={13} />
                  </a>
                </div>
              </>
            ) : (
              <div className="space-y-4">
                <p className="text-[14.5px] text-muted">
                  {platform.label} installers ({platform.formats}) are not attached to {release.tag} yet.
                </p>
                <div className="flex flex-wrap justify-center gap-2.5">
                  <a
                    className="primary-btn inline-flex h-10 items-center gap-2 rounded-[6px] px-5 text-[14px] font-medium"
                    href={`${repoUrl}/actions/workflows/platform-builds.yml`}
                    target="_blank"
                    rel="noreferrer"
                  >
                    View {platform.label} builds <ArrowUpRight size={14} />
                  </a>
                  <a
                    className="surface-btn inline-flex h-10 items-center gap-1.5 rounded-[6px] px-4 text-[14px] font-medium"
                    href={release.notes}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Release notes <ArrowUpRight size={14} />
                  </a>
                </div>
              </div>
            )
          ) : failed ? (
            <div className="space-y-4 text-[14.5px]">
              <p className="text-muted">We couldn’t load the latest installer.</p>
              <div className="flex flex-wrap justify-center gap-2.5">
                <button
                  type="button"
                  onClick={retry}
                  className="surface-btn inline-flex h-10 items-center rounded-[6px] px-4 text-[14px] font-medium"
                >
                  Try again
                </button>
                <a
                  className="primary-btn inline-flex h-10 items-center rounded-[6px] px-4 text-[14px] font-medium"
                  href={releaseUrl + '/latest'}
                >
                  Open GitHub Releases
                </a>
              </div>
            </div>
          ) : (
            <div role="status" className="mx-auto flex max-w-[240px] flex-col items-center gap-3 py-5">
              <div className="h-[2px] w-full overflow-hidden rounded-full bg-[var(--border-subtle)]" aria-hidden="true">
                <div className="inline-loader-bar h-full w-1/2 rounded-full bg-[var(--accent-toggle)]" />
              </div>
              <p className="text-[13.5px] text-muted">Checking the latest release…</p>
            </div>
          )}
        </div>

        <p className="mx-auto mt-8 max-w-md border-t border-[var(--border-subtle)] pt-5 text-[13px] leading-6 text-muted">
          {selected === 'windows'
            ? 'Windows may show an unknown publisher warning. Verify the unsigned installer against its SHA-256 checksum before running it.'
            : selected === 'macos'
              ? 'macOS disk images (.dmg) are unsigned builds. Verify the SHA-256 checksum before opening, then drag Sidenote to Applications.'
              : 'Linux packages (.AppImage and .deb) are built in CI. Verify the SHA-256 checksum; make AppImage files executable before running.'}
        </p>
      </section>

      <section
        className="mt-6 divide-y divide-[var(--border-subtle)] rounded-[10px] border border-[var(--border-card)] bg-elevated px-6"
        aria-label="Installation help"
      >
        {help.map(([title, body]) => (
          <details key={title} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 py-4 text-[15px] font-medium text-foreground transition-colors hover:text-foreground/90">
              {title}
              <ChevronDown
                size={16}
                className="shrink-0 text-muted transition-transform duration-180 ease-[var(--ease-out)] motion-reduce:transition-none group-open:rotate-180"
              />
            </summary>
            <p className="pb-5 text-[14px] leading-[1.65] text-muted">{body}</p>
          </details>
        ))}
      </section>
    </div>
  )
}
