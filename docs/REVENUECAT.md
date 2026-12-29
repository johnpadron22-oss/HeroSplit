# iPhone purchases with RevenueCat

The iPhone app sells Pro through Apple using RevenueCat. The website keeps Stripe.
Both unlock the same `user_subscriptions.is_pro` flag, and neither can switch off the other's active plan.

HeroSplit is a Capacitor app, so it uses RevenueCat's Capacitor plugin, not SwiftUI code.
The plugin brings in RevenueCat's iOS SDK through Swift Package Manager by itself. Do not add `purchases-ios-spm` in Xcode as well.

## How it works
1. Sign-in connects RevenueCat to the Supabase user id (`useAppStoreSession`).
2. Unlock opens the RevenueCat paywall if `herosplit_pro` is not active (`UpgradeDialog`).
3. The app calls `/api/revenuecat-sync`. The server asks RevenueCat and unlocks Pro. The app is never trusted.
4. Renewals, expiries, refunds and transfers arrive at `/api/revenuecat-webhook`.
5. Progress → App Store purchases → Manage opens Customer Center (cancel, refund, restore).

## 1. App Store Connect
1. Sign the Paid Apps agreement and add tax and bank details.
2. Create one subscription group with `monthly` ($5.99) and `yearly` ($34.99).
3. Create `lifetime` as a non-consumable. Its price is not decided yet.

Product ids can never be reused, so type them carefully.

## 2. RevenueCat
1. Add an App Store app with bundle id `com.herosplit.app` and upload the In-App Purchase key it asks for.
2. Add the three products and attach all of them to the entitlement `herosplit_pro` (the identifier must match exactly).
3. Make an offering with Monthly, Annual and Lifetime packages and set it as the default.
4. Design a paywall for that offering, with a restore button and Terms and Privacy links.
5. Set up Customer Center.
6. Create a secret API key, version V1.
7. Add a webhook to `https://<live site>/api/revenuecat-webhook` with a long random Authorization header value.

## 3. Vercel (Production)
| Name | Value |
|---|---|
| `REVENUECAT_SECRET_KEY` | the V1 secret key (`sk_...`) |
| `REVENUECAT_WEBHOOK_AUTH` | exactly the webhook's Authorization header value |

Redeploy, then send a test event from RevenueCat; it should return 200.
Never set `REVENUECAT_ALLOW_TEST_STORE` in production: Test Store purchases are free, so anyone could unlock Pro.

## 4. Build on the Mac
In a local `.env.local` (never committed), next to the existing `VITE_SUPABASE_*` values:

    VITE_REVENUECAT_IOS_KEY=test_...
    VITE_API_BASE_URL=https://<live site>

1. `npm install`, then `npm run mobile:build`, then `npx cap open ios`.
2. In Xcode: App target → Signing & Capabilities → add **In-App Purchase**.
3. Run on a simulator or phone.

**Before TestFlight or the App Store**, change the key to the App Store one (`appl_...`) and build again.
A release build with a `test_` key crashes on purpose.

## 5. What to test
- `test_` key: the paywall, products and purchase screens. Production will not unlock Pro for these; the app says "Purchase received".
- `appl_` key with an Apple sandbox account: monthly, yearly and lifetime each unlock Pro; cancel; expiry; restore after reinstalling; Customer Center.

## Known gaps before App Store review
- Email-link and Google sign-in do not return to the app yet (PLAN Step 4.3), and buying needs a signed-in user.
- Apple usually requires Sign in with Apple when Google sign-in is offered (guideline 4.8).
- Terms and Privacy mention only Stripe; they need App Store billing and RevenueCat.
- Buying lifetime does not cancel an existing Apple subscription; the customer has to cancel it.
