# Shared contracts

`packages/contracts` is the source of truth for data that crosses a trust or process boundary.

## Contract groups

| Directory   | Owns                                                                      |
| ----------- | ------------------------------------------------------------------------- |
| `common/`   | Reusable primitives such as identifiers, timestamps, slugs and pagination |
| `entities/` | Canonical domain entities returned by the application                     |
| `api/`      | Request, response and error envelopes                                     |
| `auth/`     | Authenticated actor and role shapes                                       |
| `events/`   | Browser-to-server synchronization and domain events                       |
| `jobs/`     | Versioned Cloudflare Queue messages                                       |
| `uploads/`  | Attachment metadata and upload responses                                  |
| `llm/`      | Structured model outputs that must be validated before use                |

## Rules

1. Parse all untrusted input at the boundary where it enters the process.
2. Export TypeScript types with `z.infer`; do not maintain duplicate interfaces.
3. Use `.strict()` for externally controlled object payloads unless forward-compatible unknown fields are intentional.
4. Give durable jobs and events an explicit version.
5. Keep Queue payloads small and reference records in D1 or objects in R2.
6. Validate model output before persistence or rendering.
7. Add metadata to public schemas so JSON Schema can support documentation, tools and agents.
8. Change a contract and its producers, consumers and tests in the same pull request.

## Adding a contract

1. Put it in the narrowest matching directory.
2. Add metadata with a stable `id`, title and description.
3. Export it from `src/index.ts`.
4. Add it to `contractCatalog` when it is part of the public cross-process surface.
5. Add acceptance and rejection tests.
6. Run `pnpm test --filter @starter/contracts` and then `pnpm verify`.

`contractJsonSchemas()` converts the catalog to JSON Schema Draft 2020-12. Agents can inspect this catalog instead of guessing payload shapes.
