# HeroSplit — Project Knowledge Base

HeroSplit is a comic-book themed workout app: pick a character-inspired split, log every set, earn XP, rank and streaks. FREE 4 splits are free; everything else is Pro. Launch target: Dec 31, 2026.

**Start of every session, read:** `docs/PRD.md` (what it is / is not, edge cases), `docs/AI_RULES.md` (non-negotiables), `docs/PLAN.md` (the one step we're on), `docs/ARCHITECTURE.md` (where code goes) and `docs/DESIGN.md` (locked design rules). Don't ask the owner to restate anything in them.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + TypeScript + Wouter (routing), built with Vite |
| State | TanStack React Query (server state) |
| UI | Tailwind CSS + shadcn/ui (Radix UI, New York style) |
| Animations | Framer Motion |
| Data | Supabase Postgres, queried from the browser with supabase-js under RLS |
| Server code | Vercel serverless functions in `api/` (payments, push, account deletion) |
| Auth | Supabase Auth (email magic link + Google, PKCE) |
| Payments | Website: Stripe Checkout + Billing Portal + webhook. iPhone app: RevenueCat (`docs/REVENUECAT.md`) |
| Mobile | Capacitor (`ios/`, `android/`), `npm run mobile:build` |

## Directory Structure

```
client/src/
  pages/          — Route-level page components (Landing, Home, WorkoutView, Privacy, Terms)
  components/     — Shared UI components
    ui/           — shadcn/ui primitives — do NOT modify these directly
  hooks/          — useAuth, useWorkouts (all Supabase queries + API calls), etc.
  lib/            — supabase client, queryClient, utils (cn())

api/              — Vercel functions (each non-underscore file is a public route)
  _lib/           — auth (JWT verify), http (CORS, zod parsing, safe errors), rateLimit, deps
supabase/
  schema.sql      — base tables
  migrations/     — security hardening (RLS, grants, triggers) — apply in order
  tests/          — RLS test suite (anon / user A / user B / Pro / service_role)
tests/api/        — Vitest tests for api/ routes
```

## Security Rules (do not regress)

- Every table has RLS. API roles get explicit column grants, never `ALL`. See `docs/SECURITY.md`.
- Never send `user_id` from the browser; the database sets it from `auth.uid()`.
- Profile stats (XP, streaks, totals) are computed by a DB trigger — never written by the client.
- Pro gating is `user_subscriptions` (written only by the Stripe and RevenueCat routes in `api/`). Pro workout programs are only returned by `get_workout()`.
- `SUPABASE_SERVICE_ROLE_KEY` is server-only (`api/`). Only `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` may reach the browser.
- API routes: `requireUser()` first, strict zod body, rate limit, `sendError()` for every failure.
- Never disable RLS, widen grants, or use CORS `*` to fix an error — fix the policy/grant instead.

## Core Patterns

### Adding a new API endpoint
1. Create `api/my-route.ts` using `applyCors`, `requireMethod`, `enforceRateLimit`, `requireUser`, `parseBody` (strict zod) and `sendError` from `api/_lib/`
2. Add tests in `tests/api/`
3. Call it from a hook with the Bearer token (see `callApi` in `client/src/hooks/use-workouts.ts`)

### Adding a new page
1. Create `client/src/pages/MyPage.tsx`
2. Register the route in `client/src/App.tsx` using Wouter `<Route>`
3. Use `useAuth()` for auth guards (UI only — the database enforces access)

### Adding a database table
1. Add a new file in `supabase/migrations/` that creates the table, enables RLS, adds own-row policies and explicit grants
2. Add cases to `supabase/tests/rls_test.sql`, run `npm run test:rls`

## Database Schema

| Table | Client access |
|-------|---------------|
| `workouts` | read catalog columns; `program` only via `get_workout(slug)` |
| `workout_logs` | read/insert/delete own; insert validated + max 30/day |
| `achievements` | read own |
| `feedback` | read/insert own; max 5/hour |
| `user_profiles` | read own; insert/update only path, archetype, alias, experience_level |
| `user_subscriptions` | read own (written only by the Stripe and RevenueCat routes) |

## API Routes

```
POST /api/create-checkout     { plan: "monthly" | "annual" }   (auth)
POST /api/customer-portal     {}                               (auth)
POST /api/delete-account      { confirm: "DELETE MY ACCOUNT" } (auth)
POST /api/stripe-webhook      Stripe-signed events only
POST /api/revenuecat-sync     {}                               (auth)
POST /api/revenuecat-webhook  RevenueCat events with our secret Authorization header
```

## Development Commands

```bash
npm run dev          # Vite dev server (frontend); `npx vercel dev` to include api/
npm run check        # TypeScript type check (run this before shipping)
npm test             # API security tests
npm run test:rls     # RLS tests on a throwaway local Postgres
npm run build        # Production build
```

## Design System

- **Theme:** Comic-book / superhero aesthetic, dark mode primary
- **Components:** 40+ shadcn/ui primitives in `client/src/components/ui/` — use these first
- **Colors:** CSS variables defined in `tailwind.config.ts` — never hardcode hex values
- **Icons:** `lucide-react` — use `lucide-react` icons only
- **Animations:** Framer Motion for transitions; `tw-animate-css` for Tailwind animations
- **Responsive:** Mobile-first; use `useMobile()` hook for breakpoint logic

## Coding Conventions

- All files are TypeScript with strict mode — no `any`
- Validate all external data with Zod
- Access control lives in the database (RLS + grants) and `api/_lib`, never only in the UI
- Use React Query for server state — avoid `useState` for data that comes from the API
- Use `cn()` from `client/src/lib/utils.ts` for conditional class names
- Never modify files in `components/ui/` — extend via composition

## How We Build (every task)

One step from `docs/PLAN.md` at a time, on its own branch and PR.

1. **Ask first.** If the request is vague or touches something PRD.md doesn't cover, ask (AskUserQuestion) before writing code.
2. **Goal + verification.** Restate what "done" means: what must work, which flows to test, what must not change. Then: build, test, fix what fails, test again. Only call it done when the checks pass; if blocked, say exactly what is stopping you.
3. **Build in loops, one change at a time.** Describe → build → test → fix → repeat. Don't move to the next screen until this one passes. Never batch ten edits.
4. **Check your own work.** After a UI change, open the app with Playwright, screenshot every changed screen at phone (390×844) and desktop (1440×900), fix what the screenshots show, and screenshot again. Then `npm run check`, `npm test`, `npm run build` (and `npm run test:rls` for database changes).
5. **Restart at 40–50% context.** Start a fresh session with this file, the docs above and the latest commit instead of pushing through a long session that has started to drift.
6. **Review in parallel, build in sequence.** Steps are built one after another. After a step is built, review subagents may run side by side (security/RLS, screenshot QA), reviewing only, never editing.
7. **Finish the step.** Tick it in `docs/PLAN.md` in the same PR. Production database changes and app-store submissions need the owner's explicit yes.

**Starter prompt for a step:**
> Work on Step N of docs/PLAN.md. Goal: … Verify by: … (flows to test, screens to screenshot). Don't change: … Fix anything that fails and test again; only mark it complete when the checks pass. If you're blocked, tell me what's stopping you.

## Behavioral Rules (Always Enforced)

- Do exactly what was asked — nothing more, nothing less
- NEVER create files unless absolutely necessary
- ALWAYS prefer editing existing files
- NEVER commit `.env` files or credentials
- NEVER hard-code API keys — always use environment variables
- ALWAYS read a file before editing it
