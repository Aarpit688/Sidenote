## Summary

<!-- Briefly explain what this change does and why. Reference related issues (e.g. Closes #123). -->

## Scope

- Areas changed: <!-- UI / IPC / Rust / CI / Web / Docs -->
- Linked issue or discussion: <!-- #... -->

## Verification

List exact commands run and clearly separate synthetic/simulated runs from real-device or live-client checks:

- [ ] `npm run check` (or lint/tests run locally)
- [ ] `npm run test:e2e`
- [ ] `npm run check:rust`
- [ ] `npm --prefix web run typecheck` (if `web/` modified)

## Privacy and Safety Checklist

- [ ] No real API keys, tokens, credentials, personal resumes, meeting links, or private logs are included in code, fixtures, screenshots, or PR notes.
- [ ] Changes respect consent, pause/stop, and local-first defaults (no silent cloud fallback or unapproved capture scope expansion).
- [ ] Documentation or test notes are updated cleanly if behavior changed.
