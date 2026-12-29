import type Stripe from "stripe";
import { z } from "zod";
import { ConfigError, getAdmin, getStripe } from "./deps.js";

export const ENTITLEMENT = "herosplit_pro";
export const PRO_STATUSES = new Set<Stripe.Subscription.Status>(["active", "trialing", "past_due"]);

const Purchase = z.object({ store: z.string() });
const Subscriber = z.object({
  entitlements: z.record(z.string(), z.object({
    product_identifier: z.string(),
    // Required: null means "never expires", so a missing date must be an error.
    expires_date: z.string().nullable(),
    grace_period_expires_date: z.string().nullish(),
  })).optional(),
  subscriptions: z.record(z.string(), Purchase).optional(),
  non_subscriptions: z.record(z.string(), z.array(Purchase)).optional(),
});
export type Subscriber = z.infer<typeof Subscriber>;

export interface EntitlementState {
  isPro: boolean;
  /** False when RevenueCat has never seen this person own Pro. */
  known: boolean;
  plan: "monthly" | "annual" | "lifetime" | null;
}

function planOf(productId: string): EntitlementState["plan"] {
  if (/lifetime/i.test(productId)) return "lifetime";
  if (/year|annual/i.test(productId)) return "annual";
  if (/month/i.test(productId)) return "monthly";
  return null;
}

/**
 * Reads herosplit_pro from a RevenueCat customer record. Apple's sandbox counts,
 * because App Review buys through it. RevenueCat's Test Store does not: anyone
 * holding the public test key can "buy" there for free.
 */
export function readEntitlement(sub: Subscriber, now = Date.now(), allowTestStore = false): EntitlementState {
  const ent = sub.entitlements?.[ENTITLEMENT];
  if (!ent) return { isPro: false, known: false, plan: null };

  const id = ent.product_identifier;
  const store = sub.subscriptions?.[id]?.store ?? sub.non_subscriptions?.[id]?.at(-1)?.store;
  const trusted = store === "app_store" || store === "promotional" || (allowTestStore && store === "test_store");
  if (!trusted) return { isPro: false, known: false, plan: null };

  const ends = [ent.expires_date, ent.grace_period_expires_date].filter((d): d is string => !!d).map(Date.parse);
  const isPro = ent.expires_date === null || ends.some((t) => t > now);
  return { isPro, known: true, plan: planOf(id) };
}

export const revenueCatEnabled = () => !!process.env.REVENUECAT_SECRET_KEY;

async function callRevenueCat(method: "GET" | "DELETE", userId: string): Promise<Response> {
  const key = process.env.REVENUECAT_SECRET_KEY;
  if (!key) throw new ConfigError("Missing env var REVENUECAT_SECRET_KEY");
  return fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(userId)}`, {
    method,
    headers: { Authorization: `Bearer ${key}` },
    signal: AbortSignal.timeout(8000),
  });
}

export async function fetchEntitlement(userId: string): Promise<EntitlementState> {
  const res = await callRevenueCat("GET", userId);
  if (!res.ok) throw Object.assign(new Error("RevenueCat request failed"), { code: `revenuecat_${res.status}` });
  const body = z.object({ subscriber: Subscriber }).safeParse(await res.json());
  if (!body.success) throw Object.assign(new Error("Unexpected RevenueCat reply"), { code: "revenuecat_shape" });
  return readEntitlement(body.data.subscriber, Date.now(), process.env.REVENUECAT_ALLOW_TEST_STORE === "true");
}

export async function deleteCustomer(userId: string): Promise<void> {
  const res = await callRevenueCat("DELETE", userId);
  if (!res.ok && res.status !== 404) {
    throw Object.assign(new Error("RevenueCat delete failed"), { code: `revenuecat_${res.status}` });
  }
}

async function hasActiveStripe(customerId: string): Promise<boolean> {
  try {
    const { data } = await getStripe().subscriptions.list({ customer: customerId, status: "all", limit: 20 });
    return data.some((s) => PRO_STATUSES.has(s.status));
  } catch (err) {
    if ((err as { code?: string }).code === "resource_missing") return false;
    throw err;
  }
}

/**
 * Makes user_subscriptions match RevenueCat and returns whether the user is Pro.
 * A Stripe subscription bought on the website is never switched off from here,
 * nor is Pro that RevenueCat knows nothing about, unless a transfer took it away.
 */
export async function syncPro(userId: string, transferredAway = false): Promise<boolean> {
  const state = await fetchEntitlement(userId);
  const admin = getAdmin();
  const { data: row, error } = await admin
    .from("user_subscriptions")
    .select("is_pro, stripe_customer_id")
    .eq("user_id", userId)
    .maybeSingle();
  if (error) throw error;
  const wasPro = Boolean(row?.is_pro);

  if (!state.isPro) {
    if (!wasPro) return false;
    if (!state.known && !transferredAway) return true;
    if (row?.stripe_customer_id && (await hasActiveStripe(row.stripe_customer_id))) return true;
  }

  const change = state.isPro
    ? { is_pro: true, cancelled_at: null, ...(state.plan ? { plan: state.plan } : {}), ...(wasPro ? {} : { subscribed_at: Date.now() }) }
    : { is_pro: false, cancelled_at: Date.now() };
  const { error: writeError } = await admin
    .from("user_subscriptions")
    .upsert({ user_id: userId, ...change }, { onConflict: "user_id" });
  if (writeError) throw writeError;
  await admin.from("user_profiles").update({ is_pro: state.isPro }).eq("user_id", userId);
  return state.isPro;
}
