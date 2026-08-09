# OmniAgent instructions

Treat `AGENTS.md` as the repository contract and `README.md` as the product and operational overview.

Bootstrap:

```bash
corepack enable
pnpm install
pnpm verify
```

Develop locally:

```bash
pnpm dev
```

Completion gate:

```bash
pnpm verify
```

Preserve the web/API/jobs boundaries, use shared Zod contracts, write tests before behavior changes, and do not deploy unless explicitly instructed.
