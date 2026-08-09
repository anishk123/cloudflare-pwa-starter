# Contributing

## Setup

```bash
corepack enable
pnpm install
pnpm dev
```

## Before opening a pull request

Run the same command set as GitHub Actions:

```bash
pnpm verify
```

`pnpm verify` validates template structure, formatting, unit tests and coverage, types, Worker builds, and project generation.

## Changes to shared boundaries

- Put browser/API/Queue payloads in `packages/contracts` and validate them with Zod.
- Add D1 schema changes to `packages/database` and include a migration in `apps/api/migrations`.
- Keep Queue messages small and reference records or R2 objects by ID.
- Keep the web Worker, API Worker and jobs Worker independently deployable.
- Update `README.md`, `AGENTS.md` and `docs/COMMANDS.md` when commands change.

## Pull requests

Keep changes focused, explain Cloudflare binding impacts, and include tests for behavioral changes. Do not deploy from an untrusted pull request.
