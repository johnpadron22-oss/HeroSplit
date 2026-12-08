# HeroSplit — PRD

Read this before any change. If a request is not covered here, or conflicts with "What HeroSplit is NOT", stop and ask.

## What HeroSplit is

A dark, comic-book themed workout app. People pick a character-inspired training split, follow it set by set, log their weights and reps, and watch XP, rank (F → SSS), streaks and a muscle map grow.

- **Audience:** gym-goers from beginner to veteran who want structure and motivation, on their phone, in the gym.
- **Platforms:** web app (Vercel) and iPhone/Android apps (Capacitor wrapping the same web app).
- **Business model:** free to start, paid Pro.
  - **FREE 4:** Night Acrobat, Night Detective, Agile Climber, Solar Sentinel. Always free, fully usable.
  - **Pro:** everything else (Villain Arc, Anime Arc, Nemesis Series; 36 of 40 programs), plus full history with sets and weights.
  - **Price:** $4.99/month or $39.99/year, auto-renewing, cancel any time. Exact charge, renewal and cancellation terms are always shown before checkout.

## What HeroSplit is NOT

- Not a medical, nutrition or physiotherapy app. No diet plans, no injury advice.
- Not a social network. No feeds, DMs, comments or public profiles beyond the leaderboard alias.
- Not an AI coach. Programs are fixed and written by us.
- Not a light-mode app. Dark only (see DESIGN.md).
- Not a place for real franchise names. Characters are original archetypes ("Night Acrobat", not the character it nods to).
- No new features before launch unless they are in PLAN.md.

## Core flow

```
Onboarding quiz → Sign in (magic link or Google) → Pick a split → Preview → Start
  → Log each set (weight × reps) → Rest timer → Finish → XP / rank / streak / muscle map
  → Progress tab (history, stats, leaderboard) → Come back tomorrow (push reminder)
```

Pro path: tap a locked split → Paywall (prices + renewal terms) → Stripe Checkout → webhook marks Pro → split unlocks.

## Edge cases every change must keep working

| Situation | Expected behaviour |
|---|---|
| FREE user opens a Pro split (tap or direct URL) | Lock screen + paywall. The program itself is never sent to the device. |
| Payment fails or is cancelled at checkout | User stays free; no partial unlock; can retry. |
| Subscription lapses (unpaid / cancelled) | Pro removed by the webhook; history stays. |
| Account deletion | Billing cancelled, all user rows and the sign-in deleted. Cannot be undone; typed confirmation. |
| Offline / bad gym signal mid-workout | Workout in progress is not lost; clear error with retry when saving fails. |
| Finish tapped twice / slow network | One log only (idempotency). |
| More than 30 logs in a day | Database refuses; user sees a plain message, not a crash. |
| Magic link opened on another device or inside the phone app | Sign-in still completes, or the user is told exactly what to do. |
| Streak across time zones / midnight | A workout counts for the user's local date. |
| Empty states | New user with no logs sees a helpful first step, never a blank screen. |
| Privacy Mode on | No real numbers in the DOM or screenshots. |
