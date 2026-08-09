# Agent instructions

Read this file and `README.md` before changing code.

## Required command sequence

```bash
corepack enable
pnpm install
pnpm verify
```

Before implementation, run the relevant existing tests. After every meaningful change, run the narrowest relevant test. Before reporting completion, run:

```bash
pnpm verify
```

Do not claim completion when `pnpm verify` has not passed. Report exact failures and environmental blockers.

## Local execution

Start the full stack with:

```bash
pnpm dev
```

No Cloudflare credentials are required. Do not deploy merely to test a feature.

Focused commands:

```bash
pnpm dev:web
pnpm dev:api
pnpm dev:jobs
```

Re-run the CI gate on every change while developing:

```bash
pnpm dev:watch
```

Reset local state only when necessary:

```bash
rm -rf .wrangler/state
pnpm dev
```

## Architecture rules

1. Keep `apps/web`, `apps/api` and `apps/jobs` independently deployable.
2. Put cross-boundary schemas in `packages/contracts` and validate them with Zod.
3. The API is authoritative for authorization and mutations.
4. Queue messages contain IDs and small metadata, not large documents or secrets.
5. Store large attachments and generated artifacts in R2; store metadata in D1.
6. Make Queue consumers idempotent and safe to retry.
7. Keep offline mutations idempotent using operation IDs and base versions.
8. Render public HTML, JSON-LD, Markdown and JSON from one canonical model.
9. Do not serve materially different claims to crawler user agents.
10. Do not introduce a new framework, database, state manager or agent framework without documenting why the existing stack is insufficient.

## File ownership

- Web UI, SSR, PWA and IndexedDB: `apps/web`
- HTTP endpoints, auth checks, D1/R2 mutations and Queue production: `apps/api`
- Queue consumers and asynchronous processing: `apps/jobs`
- Cross-process request/response/job types: `packages/contracts`
- Drizzle schema: `packages/database`
- Structured data and Markdown serializers: `packages/seo`
- SQL migrations: `apps/api/migrations`

## Testing rules

- Write or update a test before changing behavior.
- Test contracts and serializers with deterministic inputs.
- Test jobs independently from the Queue transport where possible.
- Add integration coverage for sync idempotency and public representation parity when modifying those flows.
- Never make tests depend on deployed Cloudflare resources.

## Commands

```bash
pnpm dev
pnpm test
pnpm typecheck
pnpm build
pnpm format:check
pnpm verify
pnpm create:app -- --help
pnpm configure -- --help
pnpm cf:whoami
pnpm cf:provision
pnpm cf:migrate
pnpm cf:deploy
```

Cloudflare deployment is allowed only when the user explicitly asks for it and credentials are present.

## Completion checklist

- [ ] Requested behavior is implemented.
- [ ] Cross-boundary types are in `packages/contracts`.
- [ ] Tests cover new behavior.
- [ ] Local development still starts with `pnpm dev`.
- [ ] No token, secret or production data was committed.
- [ ] Documentation and commands were updated when behavior changed.
- [ ] `pnpm verify` passed, or exact blockers are reported.

## GitHub Actions parity

Before reporting completion, run the same checks as `.github/workflows/ci.yml`:

```bash
pnpm template:check
pnpm format:check
pnpm test:coverage
pnpm typecheck
pnpm build
pnpm template:smoke
```

Do not edit badges to claim success. The CI and CodeQL badges must reflect actual GitHub workflow runs.

## Contract-first rule

Before implementing a feature that changes browser/API, API/jobs, uploads, auth, offline sync, or AI output:

1. Read `docs/CONTRACTS.md`.
2. Add or update the schema in the appropriate `packages/contracts/src/*` directory.
3. Export the inferred TypeScript type rather than writing a duplicate interface.
4. Add acceptance and rejection tests.
5. Update every producer and consumer in the same change.
6. Validate untrusted input at the boundary before business logic or persistence.

Use `contractCatalog` and `contractJsonSchemas()` when exact machine-readable payload definitions are needed.

Use `pnpm contracts:check` while changing cross-process payloads, followed by `pnpm verify`.
