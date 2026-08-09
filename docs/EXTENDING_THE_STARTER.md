# Extending the starter safely

## Recommended sequence

1. Define or update the shared Zod contract.
2. Write a contract test that fails for the missing behavior.
3. Add the D1 migration and Drizzle schema change when persistence changes.
4. Implement the API boundary and authorization.
5. Add a versioned Queue contract before adding background work.
6. Implement the jobs consumer as an idempotent operation.
7. Add UI and offline behavior last, consuming the shared contracts.
8. Run `pnpm verify` and exercise `pnpm dev` before deployment.

## Package boundaries

- `contracts`: portable runtime schemas only; no Cloudflare or framework imports.
- `database`: D1/Drizzle schema and database helpers.
- `auth`: framework-neutral authorization helpers.
- `config`: runtime environment validation.
- `offline`: browser-sync policy and portable outbox helpers.
- `ai`: model-provider-neutral structured output validation.
- `observability`: structured logging types and helpers.
- `seo`: public representations derived from canonical entities.
- `ui`: small reusable design primitives; product-specific components stay in the app.
- `shared`: dependency-light utilities used by multiple packages.

Avoid turning `shared` into a dumping ground. A capability with a clear owner should receive its own package.
