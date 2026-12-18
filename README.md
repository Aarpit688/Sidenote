# Sidenote

Sidenote is an open-source, local-first desktop assistant for mock interviews and permitted live interviews where everyone agrees to transcription and AI assistance is allowed. It listens only to playback from a selected meeting window, detects spoken English questions locally, matches context from your prepared resume brief, and shows short draft answers in an adjustable desktop overlay.

**Current release · v0.5.1 ([Releases](https://github.com/hemanshulabs/Sidenote/releases)).** Native WASAPI audio capture, DPAPI workspace encryption, Windows Credential Manager key storage, and local Whisper.cpp/llama.cpp model setup target Windows 11 x64. Prebuilt macOS (`.dmg`) and Linux (`.deb`, `.AppImage`) installers package the desktop workspace. Live client compatibility and receiver-side screen-sharing checks remain open; see [ROADMAP.md](ROADMAP.md).

## Why Sidenote exists

Tools that stream raw microphone or full-system audio to remote servers take control of conversation data away from participants. Sidenote keeps audio, resume matching, and optional on-device inference local to your machine by default, captures only the selected meeting playback with your microphone off, stores keys in Windows Credential Manager only if you opt into Groq for a specific meeting, and leaves session audio, transcripts, and drafts out of persistent storage.

## Key capabilities

- **Scoped meeting audio (Windows):** Captures selected Chrome Meet window playback or `Zoom.exe` via WASAPI process-tree loopback with a live playback meter, explicit start/pause/stop controls, and zero microphone capture.
- **Local speech & answers (Windows):** Downloads pinned SHA-256 packages (~570 MB total; manifest in [src-tauri/models.json](src-tauri/models.json)) for `Whisper.cpp` + `Silero VAD` question detection and `llama.cpp` + `Qwen2.5 0.5B Instruct` generation, or uses brief-only resume matching when local AI is unchecked.
- **Optional Groq Cloud AI (Windows):** Disabled by default and opted in per meeting (`Allow & activate`). Supports up to five organization keys stored in Windows Credential Manager with ordered fallback to Local AI and resume matching.
- **Focused live overlay (`Ctrl+Shift+F8..F11`):** Keeps capture, hide/show, and `End` controls accessible, adapts to display size, and collapses to a compact bar when hidden. Customize reading fonts, colors, opacity, and layout in **Preferences** with a live preview before activation.
- **Local SQLite workspace:** Saves meeting briefs, skills indexes, setup progress, and appearance preferences locally in `%LOCALAPPDATA%\app.sidenote.desktop\workspace.sqlite3` (protected with user-scoped Windows DPAPI); `Delete meeting` removes the brief and agent index while leaving your original TXT/PDF resume file intact.

## Quick start (Users)

Download the latest installer from [Releases](https://github.com/hemanshulabs/Sidenote/releases) or [sidenote-five-topaz.vercel.app](https://sidenote-five-topaz.vercel.app):

- **Windows 11 x64 (`.exe` NSIS installer):** Unsigned installer, so Windows SmartScreen may show an unknown-publisher prompt. Verify the SHA-256 hash against the matching `.sha256` file from the same release before running setup:
  ```powershell
  Get-FileHash -Algorithm SHA256 -LiteralPath ".\Sidenote_0.5.1_x64-setup.exe"
  ```
  On first run, Windows setup starts a background worker to download pinned speech and answer models (~570 MB from GitHub and Hugging Face) without starting audio capture. Installs from `v0.4.0+` check GitHub for updates and upgrade in-app after confirmation.
- **macOS (`.dmg` Apple Silicon / Intel) & Linux (`.deb` / `.AppImage`):** Open the disk image on macOS and drag Sidenote to Applications, or install `.deb` / mark `.AppImage` executable on Linux. Native audio capture and local model setup currently require Windows.

## Privacy & safe operation

- Audio buffers, detected questions, generated drafts, and per-meeting Cloud AI opt-in remain session-only in memory and clear on pause, stop, or ending a meeting.
- Always run **Test overlay** with synthetic data before sharing your screen, and confirm visibility with a second participant. OS content-protection flags alone cannot guarantee capture exclusion across every client and sharing mode.
- Small local models can invent facts; verify draft answers before speaking.

## Using Sidenote in a session

1. Open **New meeting**, enter role details and skills, and paste resume text or import a TXT/text-based PDF (up to 5 MB, 20 pages, 50,000 characters).
2. Open **Audio sources** (and launch **Open Meet** for a dedicated Chrome Meet profile if needed), review permissions, and select **Start capture** once playback audio is verified.
3. Open a prepared meeting under **Today**, inspect the matched skill excerpts, choose **Local AI** or **Cloud AI**, and select **Activate** (or run **Test overlay** first to verify layout and shortcuts).
4. Use `Ctrl+Shift+F8` to focus the overlay, `F9` to hide/show content, and `F10`/`F11` to scroll. Select **End** when finished to restore the main workspace, stop capture, clear transient session data, and move the meeting to **Past**.

For optional Groq Cloud AI: save keys under **Preferences > Models & API keys** (create keys at `https://console.groq.com/keys`). Only the active question and up to three matching resume excerpts are sent when you explicitly approve Cloud AI for a meeting.

## Running from source (Windows)

Prerequisites: **Node.js >= 22.13.0** (`24` in CI) with `npm`, **Rust** (stable MSVC target), **Visual Studio C++ Build Tools** with the Windows SDK, **WebView2 Runtime**, and **Microsoft Edge** (for browser tests).

```powershell
npm ci
npm run desktop
```

`npm run desktop` starts Vite on `http://127.0.0.1:1420` and opens the Tauri desktop window. Stop it before running browser-only preview mode (`npm run dev`) or web tests.

| Command | Purpose |
| --- | --- |
| `npm run check` | ESLint (`--max-warnings=0`), Vitest unit tests, TypeScript check, and Vite build |
| `npm run test:e2e` | Playwright suite in Edge on port `1421` against the built app |
| `npm run check:rust` | `cargo fmt --check`, Clippy (`-D warnings`), and locked Rust tests |
| `npm run speech:setup` / `speech:test` | Download pinned `Whisper.cpp` + `Silero VAD` assets and test synthetic speech recognition |
| `npm run answers:setup` / `answers:test` | Download pinned `llama.cpp` + `Qwen2.5 0.5B` assets and run synthetic inference tests |
| `npm --prefix web run dev` / `typecheck` | Run or type-check the landing and download website (`web/`) |
| `npm run desktop:build` | Build an unsigned Windows release executable and NSIS installer |
| `npm run version:sync -- X.Y.Z` | Update all five synchronized desktop version manifests on a release branch |

### Updater signing (release maintainers)

Automated Windows release builds expect a dedicated Tauri updater signing pair stored outside git: repository variable `SIDENOTE_UPDATER_PUBLIC_KEY` and protected production environment secrets `TAURI_SIGNING_PRIVATE_KEY` and `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`. Stable release publishing signs the tested `.exe`, generates `latest.json`, and attaches platform installers and bare `.sha256` checksum files (see [.github/workflows/ci.yml](.github/workflows/ci.yml)).

## Documentation & community

- **[CONTRIBUTING.md](CONTRIBUTING.md)** — Local setup, project structure, test commands, and PR requirements.
- **[ROADMAP.md](ROADMAP.md)** — Shipped baseline, open receiver/audio verification, and future two-model pipeline plans.
- **[CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md)** — Community expectations and enforcement reporting.
- **[GitHub Issues](https://github.com/hemanshulabs/Sidenote/issues/new/choose)** — Report reproducible bugs or request scoped features. Beginners can check [`good first issue`](https://github.com/hemanshulabs/Sidenote/issues?q=is%3Aopen+label%3A%22good+first+issue%22) tasks.
- **[GitHub Discussions](https://github.com/hemanshulabs/Sidenote/discussions)** — Ask questions, share feedback, or propose ideas.
- **Security issues:** Do **not** file a public issue, pull request, or discussion. Contact [@hemanshulabs](https://github.com/hemanshulabs) privately or ask for a private channel before sharing sensitive details.

## License

Sidenote's source code is licensed under the [MIT License](LICENSE). Separately downloaded runtime and model packages listed in [src-tauri/models.json](src-tauri/models.json) (`whisper.cpp`, `Silero VAD`, `llama.cpp`, and `Qwen2.5-0.5B-Instruct`) remain under their own upstream licenses.
