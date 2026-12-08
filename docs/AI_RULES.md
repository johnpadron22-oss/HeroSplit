# HeroSplit — AI Rules (non-negotiable)

These apply to every Claude session on this repo. If a task would break one, stop and say so instead of working around it.

## Product and legal
1. **No real franchise names** in code, copy, slugs, comments, images or commit messages. Use the original archetype names ("Night Acrobat", "Solar Sentinel"). This includes placeholder and example text.
2. **Programs in our own words.** Never copy workout programs, descriptions or quotes from other sources.
3. **FREE 4 stay free and complete.** Never put a FREE 4 split behind the paywall, and never let a Pro program reach a free user's device.
4. **Prices and renewal terms are always visible before checkout.** Never hide auto-renewal.
5. **No new features outside docs/PLAN.md.** Suggest them; don't build them.

## Security (full detail in CLAUDE.md and docs/SECURITY.md)
6. `SUPABASE_SERVICE_ROLE_KEY` and Stripe secrets live only in `api/`. Only `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` may reach the browser.
7. Every table has RLS with explicit grants. Never disable RLS, widen grants, or use CORS `*` to fix an error; fix the policy.
8. Never send `user_id`, stats, or Pro status from the browser.
9. Never commit `.env` files, keys, or personal data (`backups/` is gitignored).

## Design
10. `docs/DESIGN.md` is locked: tokens only, no hex values in components, dark mode only, 44px tap targets, respect reduced motion.
11. Never edit `client/src/components/ui/`; extend by composition.

## Working style
12. **One change at a time.** Finish, test and commit one thing before starting the next. Never batch ten edits.
13. **No new dependencies** without asking first.
14. **Prove it works before saying it's done:** checks pass, and changed screens screenshotted at phone and desktop width (see "How we build" in CLAUDE.md).
15. **Production database and app-store submissions need the owner's explicit yes**, every time.
