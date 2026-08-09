# Security Policy

## Reporting a vulnerability

Do not open a public issue for a suspected vulnerability. Use the repository owner's private security-reporting channel or GitHub private vulnerability reporting after the template is published.

Include the affected component, reproduction steps, impact, and any suggested mitigation. Avoid accessing data that does not belong to you.

## Deployment credentials

- Use scoped Cloudflare API tokens, never the Global API Key.
- Store `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in a protected secret store.
- Do not expose deployment credentials to pull-request workflows.
- Scope tokens to one Cloudflare account and set TTL or IP restrictions when practical.
- Rotate a token immediately if it appears in logs, commits, artifacts or caches.

## Browser and offline data

Treat IndexedDB and Cache Storage as user-readable storage. Do not persist secrets, OAuth tokens or unnecessarily sensitive content there. Clear tenant-scoped offline data on logout.
