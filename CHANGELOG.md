# Changelog

## 0.2.1 - 2026-08-08

- Upgrade to React Router 8.3.0 with React 19.2.8 and raise the minimum Node.js version to 22.22.
- Make `pnpm verify` pass end-to-end: add a Prettier configuration matching the repository style and fix the remaining formatting drift.
- Make `pnpm test` pass for every workspace with a dedicated web Vitest configuration and offline-outbox tests.
- Harden local development in `scripts/dev.mjs`: serialize Worker startup to avoid the D1 `SQLITE_BUSY` race, restart crashed Workers automatically, give each Worker its own inspector port and use process groups for clean shutdown.
- Add `GET /notes/:id` and the matching `getNoteResponse` contract.
- Add `pnpm dev --watch` to re-run the `pnpm verify` gate on every change.
- Publish as `anishk123/cloudflare-pwa-starter` with live CI and CodeQL badges.

## 0.2.0 - 2026-08-06

- Organize shared Zod contracts into entities, API, auth, events, jobs, uploads and LLM outputs.
- Add a contract catalog and JSON Schema export.
- Add focused auth, config, AI, offline, observability, shared and UI packages.
- Add contract-first development and extension documentation for humans and agents.
- Add boundary validation tests for strict payloads, Queue messages and structured model output.

## 0.1.0 - 2026-08-06

- Added GitHub Actions CI for template checks, formatting, coverage, type-checking, builds and generator smoke tests.
- Added CodeQL, dependency review, Dependabot, pull-request and issue templates.
- Added live CI and component-version badges with configurable GitHub repository slug.
- Replaced `latest` dependency ranges with explicit versions.
- Added exact Cloudflare API-token permissions and CI secret instructions.
- Added contributor, security, editor and Node-version conventions.

## 2026-08-06 — Usability and agent-ready revision

- Expanded README with component rationale and complete commands.
- Added one-command local development with local D1, R2, Queues and service bindings.
- Added project generation and in-place configuration scripts.
- Added Cloudflare provisioning, migration and ordered deployment commands.
- Added `AGENTS.md`, `CLAUDE.md`, `CODEX.md` and `OMNIAGENT.md`.
- Added architecture, commands and deployment documentation.
