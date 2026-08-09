# Security extension checklist

The example is intentionally unauthenticated. Before using it for user data:

- Add authentication and enforce tenant authorization in the API Worker.
- Scope every D1 query and R2 key by tenant.
- Clear IndexedDB and Cache Storage on logout.
- Encrypt third-party OAuth tokens and never place them in queue payloads.
- Add CSP, rate limits, webhook signature validation, and Turnstile where appropriate.
- Keep publication as an explicit state transition; private records must never be fetchable by public slug.
- Review whether offline storage is appropriate for the sensitivity of each field.
