# Cloudflare deployment

## Authentication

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

Create the token in Cloudflare Dashboard under **My Profile → API Tokens**. Prefer a scoped API token over the Global API Key. It must be able to manage Workers Scripts, D1, R2 Storage and Queues for the selected account.

## First deployment

```bash
pnpm configure -- --name my-product --title "My Product"
pnpm cf:provision
pnpm cf:migrate
pnpm cf:deploy
```

## What provisioning changes

`pnpm cf:provision` creates named resources and replaces `REPLACE_WITH_D1_DATABASE_ID` in:

```text
apps/api/wrangler.jsonc
apps/jobs/wrangler.jsonc
```

Review the resulting diff before committing it.

## Deployment order

```bash
pnpm --filter @starter/api deploy
pnpm --filter @starter/jobs deploy
pnpm --filter @starter/web deploy
```

The root `pnpm cf:deploy` command performs this order after running `pnpm verify`.

## CI example

Store `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` as encrypted CI secrets, then run:

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm cf:deploy
```

Provision resources separately and commit the resulting resource identifiers. Do not create infrastructure on every CI deployment.

## Troubleshooting

Verify credentials:

```bash
pnpm cf:whoami
```

List resources:

```bash
pnpm exec wrangler d1 list
pnpm exec wrangler r2 bucket list
pnpm exec wrangler queues list
```

Run a dry build without deployment:

```bash
pnpm build
```

## Cloudflare API token permissions

Use an API token rather than the legacy Global API Key.

1. Open **Cloudflare Dashboard → My Profile → API Tokens**.
2. Select **Create Token → Create Custom Token**.
3. Add these account permissions with **Edit** access:
   - **Workers Scripts**
   - **D1**
   - **Workers R2 Storage**
   - **Queues**
4. Under **Account Resources**, include only the account that will own the starter resources.
5. Optionally set a TTL and client-IP restriction.
6. Create the token and copy it immediately.
7. Store it as `CLOUDFLARE_API_TOKEN`; store the account ID as `CLOUDFLARE_ACCOUNT_ID`.

```bash
export CLOUDFLARE_API_TOKEN="replace-with-token"
export CLOUDFLARE_ACCOUNT_ID="replace-with-account-id"
pnpm cf:whoami
pnpm cf:provision
pnpm cf:migrate
pnpm cf:deploy
```

The standard CI workflow never consumes deployment credentials. For automated deployment, create a separate workflow protected by a GitHub Environment and require manual approval for production.
