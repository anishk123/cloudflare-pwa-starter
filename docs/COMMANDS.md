# Commands

Run commands from the repository root unless a section explicitly says otherwise.

## First-time setup

```bash
corepack enable
pnpm install
```

## Local development

```bash
pnpm dev
```

This applies local D1 migrations and starts web, API and jobs. No Cloudflare credentials are required.

Focused processes:

```bash
pnpm dev:web
pnpm dev:api
pnpm dev:jobs
```

Re-run the quality gate on every change while developing:

```bash
pnpm dev:watch
```

Reset local state:

```bash
rm -rf .wrangler/state
pnpm dev
```

## Quality gates

```bash
pnpm test
pnpm typecheck
pnpm build
pnpm format:check
pnpm verify
```

`pnpm verify` is the required completion gate and runs formatting, tests, types and builds.

## Create or configure an application

```bash
pnpm create:app -- --name my-product --title "My Product" --directory ../my-product
pnpm configure -- --name my-product --title "My Product"
```

Help:

```bash
pnpm create:app -- --help
pnpm configure -- --help
```

## Cloudflare authentication

Interactive:

```bash
pnpm exec wrangler login
pnpm cf:whoami
```

Automation:

```bash
export CLOUDFLARE_API_TOKEN="replace-with-token"
export CLOUDFLARE_ACCOUNT_ID="replace-with-account-id"
pnpm cf:whoami
```

## Cloudflare provisioning and deployment

```bash
pnpm cf:provision
pnpm cf:migrate
pnpm cf:deploy
```

Help:

```bash
pnpm cf:provision -- --help
pnpm cf:deploy -- --help
```

## Direct workspace commands

```bash
pnpm --filter @starter/web dev
pnpm --filter @starter/api dev
pnpm --filter @starter/jobs dev
pnpm --filter @starter/api db:migrate:local
pnpm --filter @starter/api db:migrate:remote
pnpm --filter @starter/api deploy
pnpm --filter @starter/jobs deploy
pnpm --filter @starter/web deploy
```

## Template and CI checks

```bash
pnpm template:check   # required files, scripts, docs and dependency policy
pnpm test:coverage    # all Vitest suites plus coverage output
pnpm template:smoke   # generates and validates a temporary renamed project
pnpm verify           # full local equivalent of CI
```

```bash
pnpm contracts:check
```

Runs the shared Zod contract tests, including JSON Schema export and boundary rejection cases.
