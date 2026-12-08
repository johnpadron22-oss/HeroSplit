# HeroSplit — Architecture

How the code and data are organised. Put new code where this says; do not invent new top-level folders or patterns.

## Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 + TypeScript (strict) + Wouter, built with Vite (not Next.js) |
| State | TanStack React Query for anything from the server |
| UI | Tailwind + shadcn/ui (`client/src/components/ui/` is never edited), Framer Motion |
| Data | Supabase Postgres, queried from the browser with supabase-js under RLS |
| Server code | Vercel serverless functions in `api/` |
| Auth | Supabase Auth: email magic link + Google, PKCE |
| Payments | Stripe Checkout, Billing Portal, webhook |
| Push | Web push: `api/push-subscribe`, daily `api/push-send` (Vercel cron) |
| Mobile | Capacitor (`ios/`, `android/`, `capacitor.config.ts`), `npm run mobile:build` |

## Folders

```
client/src/
  pages/        one file per route (registered in App.tsx)
  components/   shared components; ui/ = shadcn primitives (do not edit)
  hooks/        all data access: use-workouts.ts (Supabase + API calls), use-auth.ts, use-push-notifications.ts
  contexts/     app-wide UI state (privacy-mode)
  lib/          supabase client, queryClient, rank, muscles, utils (cn)
api/            public routes; api/_lib/ = auth, http (CORS, zod, safe errors), rateLimit, deps
supabase/
  schema.sql    base tables (fresh install)
  migrations/   every schema/RLS change, applied in name order
  tests/        RLS suite (anon, user A, user B, Pro, service_role) + live-schema replica
tests/api/      Vitest tests for api/ routes
docs/           PRD, ARCHITECTURE, AI_RULES, PLAN, DESIGN, SECURITY
branding/       app icon and splash source images
```

## Data and access

| Table | Browser can |
|---|---|
| `workouts` | read catalog columns; program only via `get_workout(slug)` (checks Pro) |
| `workout_logs` | read / insert / delete own; validated; max 30 per day |
| `achievements` | read own |
| `feedback` | read / insert own; max 5 per hour |
| `user_profiles` | read own; write only path, archetype, alias, experience_level |
| `user_subscriptions` | read own; written only by the Stripe webhook |
| leaderboard, push subscriptions | see their migrations |

- XP, streaks and totals are computed by a database trigger, never by the browser.
- `user_id` is always set by the database from the signed-in user.
- Full detail and the reasons: `docs/SECURITY.md`.

## Where a change goes

| Change | Steps |
|---|---|
| New screen | `client/src/pages/X.tsx` → route in `App.tsx` → data through a hook in `hooks/` |
| New data the browser reads/writes | migration in `supabase/migrations/` (RLS + explicit grants) → case in `supabase/tests/rls_test.sql` → hook |
| Anything needing a secret (Stripe, service key) | new `api/` route using `api/_lib/` helpers → test in `tests/api/` |
| Style | tokens from `docs/DESIGN.md` only |

## Checks

```bash
npm run check      # types
npm test           # API tests
npm run test:rls   # database access rules (local Postgres)
npm run build      # production build
```
