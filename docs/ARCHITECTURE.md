# Architecture

## Runtime boundaries

```text
Browser / installed PWA
        |
        v
Web Worker (React Router SSR)
        | private service binding
        v
API Worker (Hono)
   |        |         |
   v        v         v
  D1       R2      Queue producer
                       |
                       v
                 Jobs Worker
                    |     |
                    v     v
                   D1     R2
```

The web Worker owns rendering and browser interaction. The API Worker owns authorization, validation and authoritative mutations. The jobs Worker owns retryable asynchronous work.

## Data flow

1. The browser sends an online mutation or records it in the IndexedDB outbox.
2. The web Worker proxies `/api/*` through its API service binding.
3. The API validates shared Zod contracts and applies an idempotent D1 transaction.
4. Work that should leave the request path is represented by a small Queue message.
5. The jobs Worker consumes the message, checks job state, writes results to D1/R2 and acknowledges only after completion.
6. Public records render from one canonical model into HTML, JSON-LD, Markdown and JSON.

## Boundary rules

- Do not import API implementation code into the web app.
- Share data shapes only through `packages/contracts`.
- Do not put large content in Queue messages or D1 rows when R2 is appropriate.
- Do not let browser state become authoritative for approvals, publication, authentication or billing.
- Keep jobs idempotent because Queue delivery can be retried.
- Keep public representations factually equivalent.

## Shared package boundaries

Cross-process formats belong in `packages/contracts`, while behavior belongs in focused packages such as `auth`, `offline`, `ai`, `observability`, `seo`, and `database`. This prevents applications from importing implementation details from one another and gives coding agents narrow, discoverable ownership boundaries.

The dependency direction is one way: applications may consume shared packages; shared packages must not import applications. `contracts` remains framework-neutral and Cloudflare-neutral so it can be reused by browser code, Workers, tests, scripts and future clients.
