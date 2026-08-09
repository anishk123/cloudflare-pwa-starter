# Local development

Local development is the default workflow. Cloudflare credentials and deployed resources are not required.

## Start everything

```bash
corepack enable
pnpm install
pnpm dev
```

`pnpm dev` first runs:

```bash
pnpm --filter @starter/api db:migrate:local
```

It then starts:

```bash
pnpm --filter @starter/api dev
pnpm --filter @starter/jobs dev
pnpm --filter @starter/web dev
```

Wrangler and the Cloudflare Vite plugin simulate D1, R2, Queues and service bindings locally. API and jobs use the shared persistence directory `.wrangler/state` so data and Queue behavior survive process restarts.

## Stop everything

Press `Ctrl+C` in the terminal running `pnpm dev`. The root process forwards termination to all child processes.

## Reset local resources

```bash
rm -rf .wrangler/state
pnpm dev
```

This deletes local D1, R2 and Queue state. It does not touch remote Cloudflare resources.

## Run one application

```bash
pnpm dev:web
pnpm dev:api
pnpm dev:jobs
```

A focused Worker may depend on another Worker. Run the required processes in separate terminals when testing a cross-Worker flow. Modern Wrangler development sessions can resolve service bindings across separate local commands.

## Local migrations

```bash
pnpm --filter @starter/api db:migrate:local
```

Create a numbered SQL migration in `apps/api/migrations` and restart `pnpm dev` to apply it.

## Local Queue testing

Create an Evidence Note through the UI or API. The API publishes to the locally simulated Queue and the jobs Worker consumes it. Queue consumers are not supported by `wrangler dev --remote`; use local mode for this workflow.

## Remote bindings are opt-in

Do not connect local code to production data by default. Cloudflare supports per-binding remote connections, but this starter intentionally uses local simulations unless a developer explicitly changes a binding configuration.

## Required checks before handing work off

```bash
pnpm verify
```
