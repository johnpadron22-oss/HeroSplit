# HeroSplit — Launch Plan (target: Dec 31, 2026)

Work **one step at a time, in order**, each on its own branch and PR. A step is done only when its "Done when" checks pass. Tick it off here in the same PR.

Already shipped: security hardening, 40 character programs (FREE 4 + Pro), muscle map, onboarding quiz, leaderboard, push reminders, polish 1–4.

## Step 1 — Polish Prompt 5 ✅ (top 5 fixes done; deferred items listed in the PR)
- **Prompt (summary of the owner's text, 2026-12-07):** audit home, split list, split detail, workout log, progress/stats and paywall against 5A 2+1 color, 5B flat backgrounds (one named texture per flat screen), 5C A24 minimalism, 5D staggered motion + distinct loading phases, 5E type pairing + margins/grid, 5F designed stats. Rank by impact, fix **only the top 5**, defer the rest with reasons. Do not change polish 1–4 work, pricing, FREE/PAID tiers or onboarding order; verify them instead. No invented hex values, stats or URLs; no gated installs; no new animation library.
- **Done when:** the prompt's own VERIFY list passes; phone + desktop screenshots before/after of every changed screen; `npm run check`, `npm test` and `npm run build` pass; polish 1–4 still work.

## Step 1b — Ink emblem workout cards ✅ (owner request, 2026-12-23)
- Workout cards use a flat accent panel, halftone and a one-color character mark (`CharacterEmblem.tsx`). Drawn so far: the FREE 4 and Banished Prince; every other character shows its initial until its mark is drawn.
- **Done when:** phone + desktop screenshots of Home checked; `npm run check`, `npm test` and `npm run build` pass; Pro locking and buttons behave as before.
- Landing page phone preview uses the same emblem panel and real catalog characters.

## Step 2 — Pre-launch checklist
Go through each item; fix only what fails, one item per commit.

| # | Check | Status |
|---|---|---|
| 1 | Onboarding works start to finish on a phone (fixes tested at 390px against a stand-in database; still needs one real-phone run with real sign-in) | ☐ |
| 2 | Sign-up / sign-in: magic link and Google, on web and inside the app (web code fixed; needs one real run of each on production. In-app sign-in moves to Step 4.3: the native apps have no deep links yet) | ☐ |
| 3 | Email verification (magic link only signs in verified emails) | ☐ |
| 4 | Account deletion works end to end (flow fixed and tested against a stand-in; still needs one real deletion of a test account on production) | ☐ |
| 5 | Loading, empty, error and offline states on every screen | ☐ |
| 6 | Workout in progress survives a lost connection | ☐ |
| 7 | Data persists across sign-out / sign-in and devices | ☐ |
| 8 | Payment flow: success, cancel, failed card, cancel subscription | ☐ |
| 9 | Push notifications: permission prompt, daily reminder arrives | ☐ |
| 10 | Analytics: know signups, first workout, upgrades | ☐ |
| 11 | Crash / error reporting in production | ☐ |
| 12 | Privacy policy and terms current; linked from paywall and sign-up | ☐ |
| 13 | Accessibility ship-gate in DESIGN.md | ☐ |
| 14 | Responsive at 375px, 430px, tablet, desktop | ☐ |
| 15 | Every PRD edge case behaves as written | ☐ |
| 16 | 5+ beta testers have used it for a week | ☐ |
| 17 | **Bug:** onboarding "All-Rounder" saves `all_rounder`, which the `user_profiles_archetype_fmt` check (`^[a-z0-9-]{1,40}$`) rejects, so the profile save fails. Fixed 2026-12-08: migration `20261208000000_archetype_allow_underscore.sql` applied to production | ✅ |

- **Done when:** every row is ticked or has a written reason to skip.

## Step 3 — Mobile payments decision (on hold)
Apple and usually Google require in-app purchase for digital subscriptions bought inside the app.
- **A:** hide upgrade buttons inside the Capacitor app; users subscribe on the web and Pro unlocks on sign-in.
- **B:** Apple/Google in-app purchase in the app, verified server-side into `user_subscriptions`; Stripe stays for web.
- **Done when:** the owner picks A or B and it is built and tested.
- **2026-12-19:** A is built for Android (the Play app hides prices, upgrade and billing controls; see `client/src/lib/playApp.ts`). Still to test on a real phone; iOS not decided.
- **2026-12-29:** the owner chose B for iPhone, through RevenueCat. The code is built and tested against a simulated store; still to do: store setup and a real-device test. See `docs/REVENUECAT.md`.

## Step 4 — App store release (Capacitor)
Needs the owner's Mac (Xcode) and Android Studio, plus Apple Developer ($99/yr) and Google Play ($25) accounts.
1. App icon and splash from `branding/` into the iOS and Android projects.
2. `npm run mobile:build`; run on a real iPhone and Android phone.
3. Sign-in inside the app: magic link and Google return to the app (deep links / universal links). iPhone: built 2026-12-29 with Sign in with Apple; still to do: Supabase and Apple setup and a real-device test (`docs/REVENUECAT.md` section 6).
4. Store listings (copy in `docs/aso-seo.md`), screenshots, privacy labels.
5. TestFlight + Play internal testing with the beta group.
6. Submit for review only after the owner says yes.
- **Done when:** both apps are approved and live.
- **Android (decided 2026-12-19):** ships as a Trusted Web Activity from `twa/`, not the Capacitor `android/` project. Build the upload file with `twa/build-release.sh <keystore>`. After the first upload, add Play's app-signing SHA-256 to `client/public/.well-known/assetlinks.json`.
- **Date:** the Play account is personal, so production needs a closed test with 12+ testers for 14 days first; a public release by Dec 31 is not possible.

## Parallel review (after Step 2, before Step 4)
Run at the same time on the finished branch: security review, phone-screenshot QA, cost check. Review only, no building.
