# Cloudflare PWA Starter

[![CI](https://github.com/anishk123/cloudflare-pwa-starter/actions/workflows/ci.yml/badge.svg)](https://github.com/anishk123/cloudflare-pwa-starter/actions/workflows/ci.yml)
[![CodeQL](https://github.com/anishk123/cloudflare-pwa-starter/actions/workflows/codeql.yml/badge.svg)](https://github.com/anishk123/cloudflare-pwa-starter/actions/workflows/codeql.yml)
[![React Router](https://img.shields.io/badge/React_Router-8.3.0-ca4245)](https://reactrouter.com/)
[![Hono](https://img.shields.io/badge/Hono-4.12.32-e36002)](https://hono.dev/)
[![Wrangler](https://img.shields.io/badge/Wrangler-4.120.0-f6821f)](https://developers.cloudflare.com/workers/wrangler/)
[![pnpm](https://img.shields.io/badge/pnpm-10.14.0-f69220)](https://pnpm.io/)
[![Node.js](https://img.shields.io/badge/Node.js-22.22%2B-339933)](https://nodejs.org/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

> The CI and CodeQL badges point at this repository and become live after the first push to `main`. Cloned or generated projects get their own badges via `pnpm configure -- --github-repo owner/repository`.

A generic, agent-ready starter for building mobile-first full-stack applications on Cloudflare without deploying every development change.

It uses a **pnpm/Turborepo monorepo** with three independently deployable Workers:

- `apps/web`: React Router v8 SSR, PWA shell, offline IndexedDB outbox, semantic HTML, JSON-LD, Markdown and JSON representations.
- `apps/api`: Hono API Worker, D1 through Drizzle, R2 attachments, Queue producer, synchronization and idempotency boundaries.
- `apps/jobs`: Queue consumer Worker for retryable background work, D1 job state and R2 artifacts.

The included **Evidence Notes** example is intentionally small, but exercises every important boundary: create a note, work offline, synchronize it, queue a summary job, store an artifact, publish the note, and retrieve equivalent HTML, Markdown or JSON.

## Start here

### Use this repository directly

```bash
corepack enable
pnpm install
pnpm dev
```

Open the URL printed by the web process, normally `http://localhost:5173`.

`pnpm dev` does all of the following:

1. Applies local D1 migrations.
2. Starts the API Worker on port `8788`.
3. Starts the Queue consumer Worker on port `8789`.
4. Starts the React Router web Worker.
5. Uses local simulations for D1, R2, Queues and service bindings.
6. Persists local data under `.wrangler/state`.

Pass `--watch` (or use `pnpm dev:watch`) to also re-run the `pnpm verify` gate on every file change, so the CI chain is checked continuously while you develop.

**No Cloudflare login, API token or deployed resource is required for local development.**

### Create a new app from the starter

From an extracted copy or clone of this starter:

```bash
corepack enable
pnpm create:app -- --name my-product --title "My Product" --directory ../my-product --github-repo your-org/my-product
cd ../my-product
corepack enable
pnpm install
pnpm dev
```

This copies the starter, removes generated state, and renames Worker and resource identifiers. Run `pnpm create:app -- --help` for all options.

The full clone-and-configure flow is:

```bash
git clone https://github.com/anishk123/cloudflare-pwa-starter my-product
cd my-product
corepack enable
pnpm install
pnpm configure -- --name my-product --title "My Product" --github-repo your-org/my-product
pnpm dev
```

Run `configure` once on a clean clone before provisioning Cloudflare resources; it renames Worker and resource identifiers and rewrites the CI badge URLs to your repository slug.

## Command reference

These are the canonical commands for humans and coding agents.

| Command                       | Purpose                                                       | Cloudflare credentials required? |
| ----------------------------- | ------------------------------------------------------------- | -------------------------------: |
| `pnpm dev`                    | Start the complete local application                          |                               No |
| `pnpm dev:watch`              | Start the local app and re-run `pnpm verify` on every change  |                               No |
| `pnpm dev:web`                | Start only the web Worker                                     |                               No |
| `pnpm dev:api`                | Start only the API Worker                                     |                               No |
| `pnpm dev:jobs`               | Start only the jobs Worker                                    |                               No |
| `pnpm test`                   | Run all unit tests                                            |                               No |
| `pnpm test:coverage`          | Run unit tests and write coverage reports                     |                               No |
| `pnpm contracts:check`        | Validate the shared contract package                          |                               No |
| `pnpm template:check`         | Validate required files, scripts and pinned dependency policy |                               No |
| `pnpm template:smoke`         | Generate and inspect a throwaway app                          |                               No |
| `pnpm typecheck`              | Type-check all workspaces                                     |                               No |
| `pnpm build`                  | Build all Workers                                             |                               No |
| `pnpm format:check`           | Check formatting                                              |                               No |
| `pnpm verify`                 | Formatting, tests, types and builds                           |                               No |
| `pnpm cf:whoami`              | Verify Wrangler authentication                                |                              Yes |
| `pnpm cf:provision`           | Create D1, R2 and Queue resources and update configs          |                              Yes |
| `pnpm cf:migrate`             | Apply D1 migrations remotely                                  |                              Yes |
| `pnpm cf:deploy`              | Verify and deploy API, jobs and web in order                  |                              Yes |
| `pnpm create:app -- --help`   | Show project-generator usage                                  |                               No |
| `pnpm configure -- --help`    | Show in-place configuration usage                             |                               No |
| `pnpm cf:provision -- --help` | Show provisioning behavior                                    |                               No |
| `pnpm cf:deploy -- --help`    | Show deployment behavior                                      |                               No |

The same command list is maintained in `docs/COMMANDS.md` and `AGENTS.md` so agents do not need to infer how to run the repository.

## Why these components were chosen

### pnpm and Turborepo

`pnpm` provides efficient workspace dependency management and supports reproducible installs once `pnpm-lock.yaml` is generated and committed. This archive does not include a lockfile because package installation could not be completed in its build environment; run `pnpm install`, verify the repository, and commit the generated lockfile before publishing the starter on GitHub. Turborepo coordinates builds, tests and type-checking without hiding the individual application commands. This keeps the repository understandable to both developers and coding agents.

### React Router v8 Framework Mode

React Router provides Cloudflare-native SSR through the Cloudflare Vite plugin without an OpenNext adapter. SSR gives public routes meaningful initial HTML for accessibility, SEO and AI answer engines while route loaders/actions keep application code straightforward.

### Hono

Hono is small, Web Standards based and designed for edge runtimes. A separate API Worker creates an explicit authorization and data-mutation boundary and can later serve mobile clients or integrations without coupling them to the web framework.

### Cloudflare Workers and service bindings

The web, API and jobs applications deploy independently. The web Worker calls the API Worker through a service binding, avoiding public network hops and CORS for server-side requests. Local Wrangler sessions simulate these bindings.

### D1 and Drizzle

D1 provides Cloudflare-hosted SQLite with local simulation. Drizzle gives typed SQL and migration files while keeping the data model visible. Operational records belong in D1; large files do not.

### R2

R2 stores attachments and generated artifacts. D1 stores their metadata and object keys. This avoids putting large blobs into the relational database.

### Cloudflare Queues and a separate jobs Worker

The API publishes small reference-based job messages. The jobs Worker performs retryable work without extending request latency. A dead-letter queue captures repeated failures. Keeping the consumer separate prevents expensive jobs from affecting the interactive API.

### PWA service worker and Dexie/IndexedDB

The service worker provides installability, an offline shell and update handling. Dexie makes IndexedDB predictable. The browser outbox sends idempotent operations to the API after reconnection; Cloudflare Queues are used only after the server accepts an operation.

### Zod contracts

Shared Zod schemas validate browser, API, Queue, upload, authentication and model-output boundaries. The contract package is organized by purpose, exports inferred TypeScript types, publishes a machine-readable catalog, and can generate JSON Schema for documentation and agents. See `docs/CONTRACTS.md`.

### Semantic HTML, JSON-LD, Markdown and JSON

One canonical evidence model renders faithful representations for people, search engines and AI clients. The starter uses content negotiation and explicit formats rather than serving materially different facts based on crawler user agents.

### Vitest and TypeScript

Tests focus on deterministic contracts, serializers and job behavior. Strict TypeScript catches cross-package drift before deployment.

## Contract-first development

Anything crossing a process or trust boundary is defined in `packages/contracts`: browser requests, API responses, Queue messages, offline sync events, upload metadata, authenticated actors and structured AI output. Consumers import both the runtime schema and its inferred TypeScript type.

```ts
import { summarizeNoteOutputSchema, type SummarizeNoteOutput } from '@starter/contracts';

const output: SummarizeNoteOutput = summarizeNoteOutputSchema.parse(untrustedModelOutput);
```

The contract catalog can be converted to JSON Schema, allowing documentation generators and coding agents to inspect exact payload shapes. Read `docs/CONTRACTS.md` before adding a new cross-process type.

## GitHub Actions and repository health

The template includes:

- `.github/workflows/ci.yml`: template validation, formatting, unit tests with coverage, type-checking, Worker builds, and a real generator smoke test.
- `.github/workflows/codeql.yml`: JavaScript/TypeScript CodeQL analysis on pushes, pull requests and weekly schedule.
- `.github/workflows/dependency-review.yml`: blocks pull requests that introduce known high-severity dependency vulnerabilities.
- `.github/dependabot.yml`: weekly npm updates and monthly GitHub Actions updates, grouped by ecosystem.
- a pull-request checklist and structured bug-report template.

CI uses `pnpm install --frozen-lockfile` when `pnpm-lock.yaml` exists. For an untouched zip without a lockfile, it falls back to `--no-frozen-lockfile` and emits a warning. Commit the lockfile after the first successful local install for fully reproducible CI:

```bash
corepack enable
pnpm install
pnpm verify
git add pnpm-lock.yaml
git commit -m "chore: lock starter dependencies"
```

Recommended branch protection for `main`:

- require `Verify (Node 22)`;
- require `Analyze TypeScript`;
- require dependency review for pull requests;
- require at least one approving review;
- dismiss stale approvals when new commits are pushed;
- prevent direct pushes and force pushes.

## Repository structure

```text
apps/
  web/          React Router SSR Worker and PWA
  api/          Hono API, D1, R2 and Queue producer
  jobs/         Queue consumer and background processing
packages/
  contracts/    Entities, APIs, events, jobs, uploads, auth and LLM schemas
  auth/         Framework-neutral authorization helpers
  config/       Runtime environment validation
  ai/           Structured model-output validation
  offline/      Portable offline retry and outbox types
  observability/ Structured logging helpers
  shared/       Dependency-light utilities
  ui/           Reusable design primitives
  database/     Shared Drizzle schema
  seo/          HTML-adjacent metadata, JSON-LD and Markdown serializers
scripts/
  create-app.mjs
  configure-app.mjs
  dev.mjs
  cloudflare/
docs/
  ARCHITECTURE.md
  COMMANDS.md
  DEPLOYMENT.md
  LOCAL_DEVELOPMENT.md
  SECURITY.md
AGENTS.md        Rules and commands for any coding agent
CLAUDE.md        Claude entry point
CODEX.md         Codex entry point
OMNIAGENT.md     OmniAgent entry point
CONTRIBUTING.md   Contribution and verification workflow
SECURITY.md       Vulnerability and credential-handling policy
.github/          CI, CodeQL, dependency review and Dependabot
```

## Local development

Ordinary development should remain local:

```bash
pnpm dev
```

Local D1, R2, Queues and service-binding behavior use the same binding APIs as production. Data persists in `.wrangler/state`; delete that directory to reset everything:

```bash
rm -rf .wrangler/state
pnpm dev
```

For focused work:

```bash
pnpm dev:web
pnpm dev:api
pnpm dev:jobs
```

The complete workflow and troubleshooting guide is in `docs/LOCAL_DEVELOPMENT.md`.

## Cloudflare authentication

For interactive development, the simplest option is OAuth:

```bash
pnpm exec wrangler login
pnpm cf:whoami
```

For CI, agents or non-interactive deployment, use an **API token**, not the Global API Key.

### Cloudflare API token permissions

Create a **custom user token** at **My Profile → API Tokens → Create Token → Create Custom Token**. Give it a descriptive name such as `my-product-github-deploy` and add these account-level permissions:

| Permission         | Access | Why the starter needs it                        |
| ------------------ | ------ | ----------------------------------------------- |
| Workers Scripts    | Edit   | Deploy and update the web, API and jobs Workers |
| D1                 | Edit   | Create the database and apply migrations        |
| Workers R2 Storage | Edit   | Create and manage the attachment bucket         |
| Queues             | Edit   | Create the jobs queue and dead-letter queue     |

Under **Account Resources**, choose **Include → Specific account → your intended account**. Do not use “all accounts” unless the automation truly needs it. Zone permissions are not required unless you later add custom-domain routes or DNS automation.

Then:

1. Optionally restrict the token by client IP and set an expiration date.
2. Select **Continue to summary**, review the exact scope, and create the token.
3. Copy it immediately; Cloudflare shows the value only once.
4. Find the Account ID on the account overview page or in the dashboard URL.
5. Store the token only in a password manager or GitHub Actions secret.

Verify it before provisioning:

```bash
export CLOUDFLARE_API_TOKEN="replace-with-token"
export CLOUDFLARE_ACCOUNT_ID="replace-with-account-id"
pnpm cf:whoami
```

For GitHub Actions, add repository or environment secrets named exactly:

```text
CLOUDFLARE_API_TOKEN
CLOUDFLARE_ACCOUNT_ID
```

The included CI workflow does **not** deploy and therefore does not read these secrets. Add a separate protected deployment workflow only when you intentionally want automatic production deployment.

Export the credentials in the current shell:

```bash
export CLOUDFLARE_API_TOKEN="replace-with-token"
export CLOUDFLARE_ACCOUNT_ID="replace-with-account-id"
pnpm cf:whoami
```

Or use the provided shell-environment template:

```bash
cp .cloudflare.env.example .cloudflare.env
# Edit .cloudflare.env, then load it into the current shell:
set -a; source .cloudflare.env; set +a
pnpm cf:whoami
```

The file is deliberately not named `.env`, because Wrangler can expose `.env` values to Worker code during local development. Never commit `.cloudflare.env` or token values. Wrangler recognizes `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` for automation.

## Provision and deploy

Configure the application name first if this is a new clone:

```bash
pnpm configure -- --name my-product --title "My Product" --github-repo your-org/my-product
```

Then authenticate, provision, migrate and deploy:

```bash
export CLOUDFLARE_API_TOKEN="replace-with-token"
export CLOUDFLARE_ACCOUNT_ID="replace-with-account-id"
pnpm cf:whoami
pnpm cf:provision
pnpm cf:migrate
pnpm cf:deploy
```

`pnpm cf:provision` creates:

- `<app-name>-db`
- `<app-name>-attachments`
- `<app-name>-jobs`
- `<app-name>-jobs-dlq`

It parses the new D1 database ID and writes it into the API and jobs Wrangler configurations. If a resource already exists, inspect it with Wrangler and either reuse it manually or choose a new application name; the script intentionally avoids silently attaching to an unknown resource.

`pnpm cf:deploy` runs `pnpm verify`, then deploys in this dependency order:

1. API Worker
2. Jobs Worker
3. Web Worker

See `docs/DEPLOYMENT.md` for CI examples, environment strategy and recovery commands.

## Building with Claude, Codex, OmniAgent or another agent

Point the agent at the repository root and instruct it to read `AGENTS.md` before making changes. Tool-specific entry files also exist:

- Claude: `CLAUDE.md`
- Codex: `CODEX.md`
- OmniAgent: `OMNIAGENT.md`

A suitable initial prompt is:

```text
Read AGENTS.md and README.md first. Run pnpm install and pnpm verify before changing code.
Build the requested feature within the existing web/API/jobs boundaries.
Use shared Zod contracts for every cross-process payload.
Write tests before implementation, keep local development working with pnpm dev,
and run pnpm verify before reporting completion. Do not deploy unless explicitly asked.
```

Agent rules include exact commands, file ownership, architectural constraints, testing requirements, forbidden shortcuts and a completion checklist.

## Adapting the Evidence Notes example

Replace the domain incrementally rather than deleting all examples at once:

1. Define the new domain contracts in `packages/contracts`.
2. Add or replace tables and migrations in `packages/database` and `apps/api/migrations`.
3. Implement Hono routes in `apps/api`.
4. Add background job message types and consumers in `apps/jobs`.
5. Build routes and offline behavior in `apps/web`.
6. Keep public data represented from one canonical model as HTML, JSON-LD, Markdown and JSON.
7. Update tests and run `pnpm verify`.

## Security defaults

- Authorization belongs in the API, not only in the UI.
- Queue messages contain identifiers, not large or secret payloads.
- R2 objects are not public by default.
- Offline storage must be cleared on logout and scoped by tenant.
- Public publication is an explicit state transition.
- Secrets are never stored in Wrangler `vars`, source code, IndexedDB or Queue bodies.

Read `docs/SECURITY.md` before adding authentication, billing, OAuth or user-generated public content.
