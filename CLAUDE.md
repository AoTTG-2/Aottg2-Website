# AoTTG2 Website

Vite + React 18 SPA for aottg2.com: landing site, the player accounts UI (login, register, OAuth/Unity/Patreon callbacks, profile) and the admin panel. The auth service is the source of truth; this site never holds provider secrets. Served by nginx in Docker; deploy is owned by the AoTTG2-Infra repo (production runs the `main-no-login` image).

## Adding features
New features go through the intent process in `intent/README.md`: `intent.md` → `spec.md` → `plan.md` (approved by a human) → build → verify. Use the `new-feature` skill. Bug fixes, small tweaks and chores skip it. Commit, branch and push as usual, only when asked.

## Commands
- Install: `npm ci` (`@aottg2/ui` is a GitHub dependency pinned by commit)
- Dev: `npm run dev` → http://localhost:5173 (API same-origin `/v1`). `dev:local` (needs `../AoTTG-2-auth-service` and bash) and `dev:prod` (hits **production** auth) use POSIX env syntax: Git Bash/WSL only.
- Lint: `npm run lint` → exit 0, `--max-warnings 0`
- Build (includes typecheck): `npm run build` → `tsc` clean, then `✓ built in ...`
- E2E (dev server must be running on :5173): `npx playwright test tests/ --browser=chromium`; the real-login test skips unless `AOTTG2_TEST_EMAIL`/`AOTTG2_TEST_PASSWORD` are set.
- Docker smoke: `docker build --build-arg VITE_AUTH_API_BASE_URL= --build-arg SHOW_LOGIN_NAV=false -t aottg2-website:no-login .`

## Verifying your work
- `npm run lint` and `npm run build` both exit 0.
- UI changes: run `npm run dev`, open the changed route, screenshot it and compare against the spec/mock; iterate (2–3 rounds). Run the Playwright specs touching that area.
- Run all of the above before reporting any task complete, and paste the output. Then run the `verifier` subagent.
- If a test fails, fix the code, not the test.

## Architecture
- `src/App.tsx`: all routes (react-router v6, `React.lazy`) under three layouts: `LandingLayout`, `AccountsLayout` (auth pages), `AdminLayout` (`/admin`). New auth routes also go in `AUTH_ROUTE_PREFIXES`.
- `src/screens/*`: landing sections. `src/page/*`: routed pages; `src/page/Admin/` is sliced into `sections/`, `hooks/useAdminX.ts`, `components/*Dialog.tsx`, `constants.ts`, `types.ts`.
- `src/auth/`: `api.ts` (`request<T>()` with one refresh-and-retry on 401, `authApi`), per-domain clients `<domain>Api.ts` + `<domain>Types.ts`, `AuthProvider`, token storage, `adminPermissions.ts`, `loginRedirect.ts`.
- Config: `VITE_*` and `SHOW_LOGIN_NAV` are baked in at build time (`vite.config.ts` `envPrefix`). Runtime knob is only nginx `ACCOUNTS_API_UPSTREAM`. CI builds with empty `VITE_AUTH_API_BASE_URL` (same-origin `/v1`); local Docker defaults to `/accounts-api`.
- UI: `@aottg2/ui` (Radix-based), Tailwind 3, react-icons, framer-motion, recharts, dnd-kit. Dark mode forced.

## Conventions
- Pages/screens are folders with `index.tsx`; PascalCase components; named exports.
- New admin module: read permission in `ADMIN_ACCESS_PERMISSIONS` → flag in `useAdminPermissions` → field in `AdminPermissions` (`types.ts`) → `sectionItems` entry + section in `Admin.tsx` → `canManage`-style props for mutations (86d473d touched exactly this set).
- Data hooks `useAdminX(canRead, canManage, ...)` load only when their section is active and refetch audits after mutations.
- Dialogs: `@aottg2/ui` `Dialog` with `ADMIN_DIALOG_SCROLL_CLASS`/`ADMIN_DETAIL_DIALOG_CLASS` (z-1200); portaled menus inside dialogs use `ADMIN_PORTAL_CONTENT_CLASS` (z-1300).

## Policy skills
`website-auth-rules` (auth pages, tokens, API clients, admin permissions, env).

## Things Claude gets wrong
- Opening a second Radix dialog in the same tick the first closes leaves the first on top; defer it (`revealAfterClose` in `useAdminApiKeys.ts`).
- High-risk admin controls (emails.update, auth_methods.*, patreon.*) need `isAdmin && can(...)`; content modules (credits, changelogs, api_keys) use the plain permission (6d43678).
- `components.json` aliases point at folders that don't exist: never run `shadcn add`; use `@aottg2/ui`.
- `tsc` runs with `noUnusedLocals/Parameters`; lint has `--max-warnings 0`.
- Don't hand-edit `package-lock.json`, `dist/`, compressed `*.br`/`*.gz`, or generated `.webp` variants in `src/assets/images`. Edit `public/robots.txt`/`public/sitemap.xml`, not the root copies.
- `docs/auth-flow.md` still mentions `accounts.aottg2.com` and `.env.local`; the code uses `https://aottg2.com` and `.env.local-auth`/`.env.prod-auth`.
