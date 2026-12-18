# Contributing to Sidenote

Contributions to Sidenote are welcome, whether they fix a bug, improve tests, update documentation, or clarify platform support.

## Before You Start

- **Questions, ideas, and early feedback** belong in [GitHub Discussions](https://github.com/hemanshulabs/Sidenote/discussions) (use the `Ideas` form for feature proposals and `Q&A` for usage help).
- **Bugs and scoped feature requests** use the templates under [GitHub Issues](https://github.com/hemanshulabs/Sidenote/issues/new/choose). Check existing open issues first to avoid duplicates.
- **Looking for a starter task?** Filter open issues by [`good first issue`](https://github.com/hemanshulabs/Sidenote/issues?q=is%3Aopen+label%3A%22good+first+issue%22) or [`help wanted`](https://github.com/hemanshulabs/Sidenote/issues?q=is%3Aopen+label%3A%22help+wanted%22). Area labels (`area:ui`, `area:ipc`, `area:rust`, `area:ci`, `tests`) indicate which layer is involved.
- **Security or credential exposures** must **never** be submitted in public issues, pull requests, commit messages, or discussions. Request a private reporting route from [@hemanshulabs](https://github.com/hemanshulabs) without disclosing sensitive details publicly.
- Participation is governed by the [Code of Conduct](CODE_OF_CONDUCT.md).

## Data and Privacy Rules

Treat every issue, pull request, commit, log, and screenshot as public:

- Use only synthetic meeting transcripts, invented resumes, fake job briefs, and mock credentials in development, tests, and bug reports.
- Never include real API keys, tokens, meeting links, participant names, private recordings, or unredacted diagnostic logs.
- Session audio, transcripts, and generated replies stay transient; do not persist raw payloads or weaken consent and local-first defaults.

## Local Development Setup

Windows 11 x64 is the primary development environment (native WASAPI audio capture, Windows DPAPI protection, Windows Credential Manager, and model setup scripts target Windows; macOS and Linux builds package the Tauri workspace).

### Prerequisites

- **Node.js** `>= 22.13.0` (`24` in CI) with `npm`
- **Rust** stable toolchain (`x86_64-pc-windows-msvc` on Windows)
- **Windows build dependencies:** Visual Studio C++ Build Tools, Windows SDK, and WebView2 Runtime
- **Browser tests:** Microsoft Edge (used by `playwright.config.ts`)

### Running Locally

```powershell
npm ci
npm run desktop
```

- `npm run desktop` starts Vite on `127.0.0.1:1420` and launches the Tauri desktop window.
- `npm run dev` starts browser-only preview mode (`http://127.0.0.1:1420`) without native Rust audio/SQLite commands. Stop the active dev server before switching modes.
- `npm --prefix web run dev` runs the companion landing and download site under `web/`.

For local speech and answer model testing on Windows x64 (downloads ~570 MB total from pinned SHA-256 URLs in [src-tauri/models.json](src-tauri/models.json)):

```powershell
npm run speech:setup
npm run speech:test
npm run answers:setup
npm run answers:test
```

## Project Layout

| Path | Purpose |
| --- | --- |
| `src/` | React 19 + TypeScript desktop UI (`components/`, `features/audio/`, `features/home/`, `features/meetings/`, `features/feedback/`, `lib/`) |
| `src-tauri/` | Tauri 2 host, Rust WASAPI capture (`audio/`), SQLite + DPAPI storage, Credential Manager vault, updater, local model runners |
| `web/` | Companion Vite + Tailwind landing and multi-OS download site |
| `worker/feedback/` | Cloudflare Worker routing desktop feedback to GitHub Issues (`bug`) and Discussions (`idea`/`other`) |
| `scripts/` | Version sync, checksum-verified PowerShell model setup, installer validator, and PowerShell tests |
| `e2e/` | Playwright tests against the built desktop web app in Edge |

## Verification Before Opening a Pull Request

Run the checks covering your changes and list exact commands and scope in your PR description:

| Command | Covers |
| --- | --- |
| `npm run check` | ESLint (`--max-warnings=0`), Vitest unit tests (`npm test`), TypeScript check, and production Vite bundle |
| `npm run test:e2e` | Edge Playwright suite against the desktop web UI (`e2e/`) |
| `npm run check:rust` | `cargo fmt --check`, `cargo clippy --locked --all-targets -- -D warnings`, and Rust tests (`--locked`) |
| `npm --prefix web run typecheck` | TypeScript checks for `web/` |
| `powershell.exe -NoProfile -File scripts/test-verified-download.ps1` | PowerShell SHA-256 download verification tests |
| `node scripts/version.mjs` | Verifies that all 5 desktop version manifests agree without modifying them |

- Keep `package-lock.json` and `src-tauri/Cargo.lock` unchanged unless updating declared dependencies.
- Distinguish clearly between synthetic/simulated checks (mocked Tauri IPC or synthetic speech) and real-device or live-client checks. Do not claim untested live Google Meet screen sharing or live provider results.

## Pull Request Workflow

1. Branch from `main` with a focused change for one fix or feature.
2. Keep documentation accurate (`README.md`, `ROADMAP.md`, templates) when behavior changes.
3. Do not bump versions (`npm run version:sync -- X.Y.Z`) unless preparing a release.
4. Open a pull request using the PR template. Branch protection on `main` requires the Windows `Verify desktop` ([.github/workflows/ci.yml](.github/workflows/ci.yml)) check to pass, branches to be up to date with `main`, and all review threads to be resolved before merge.
