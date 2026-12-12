---
name: website-auth-rules
description: Use when changing any accounts page (login, register, verify, reset, OAuth/Patreon/Unity callbacks, profile), token handling, an API client in src/auth/, the admin panel or its permission gating, or env/build configuration of the website — and when reviewing such changes.
---

# Website auth and admin rules

Apply all of these; name this skill under `Skills applied:` in spec.md.

1. **Tokens** live only in `src/auth/storage.ts` (`aottg2_access`/`aottg2_refresh`). All API calls go through `request<T>()` in `src/auth/api.ts` (single refresh-and-retry on 401) via a `<domain>Api.ts` client with types in `<domain>Types.ts`.
2. **URLs**: OAuth returns only a one-time `code`; exchange it and remove it from the URL. Never put tokens, emails or secrets in query strings. Login `next` redirects must pass `loginRedirect.ts` origin checks (`VITE_WORKSHOP_URL` is the allowed external origin).
3. **No enumeration**: resend-verification and forgot-password show the same message whether or not the email exists.
4. **Admin gating**: every admin section and mutation is gated by the matching permission from `useAdminPermissions`. High-risk controls (emails.update, auth_methods.*, patreon.*) also require `isAdmin`. Hiding UI is not security — the auth service must also enforce it; note the endpoint's permission in spec.md.
5. **Secrets shown once** (API keys and similar): display in their own dialog with a copy button, never persist in state beyond the dialog, storage, logs or query cache.
6. **Env**: `VITE_*`/`SHOW_LOGIN_NAV` are public and build-time. Never add secrets to `.env*` (they are tracked). New variables go in `.env.example`, `vite-env.d.ts`, the Dockerfile build args and the CI workflow.
7. **Unity finish page** makes no API calls; the Unity client completes login by polling the auth service.

UI changes get checked in the browser with a screenshot; auth flow changes need the Playwright auth smoke spec run against a local dev server.
