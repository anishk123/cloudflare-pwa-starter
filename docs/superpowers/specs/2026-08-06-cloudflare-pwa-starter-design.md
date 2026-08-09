# Cloudflare PWA Starter Design

A generic pnpm/Turborepo starter with three Cloudflare Workers: React Router web, Hono API, and Queue jobs. It demonstrates an Evidence Notes application with offline draft creation, D1 persistence, R2 attachment storage, asynchronous summarization, and public HTML/Markdown/JSON representations with JSON-LD.

## Boundaries

- `apps/web`: React Router SSR Worker, PWA shell, IndexedDB outbox, public pages.
- `apps/api`: Hono Worker, D1/Drizzle data access, R2, Queue producer, idempotent sync.
- `apps/jobs`: Queue consumer, deterministic example summarization, D1 updates.
- Shared contracts and database schema live in packages.

## Example flow

Create a note while online or offline, synchronize it to the API, enqueue a summary job, attach a text file to R2, publish it, and retrieve the same canonical content as semantic HTML, Markdown, or JSON.
