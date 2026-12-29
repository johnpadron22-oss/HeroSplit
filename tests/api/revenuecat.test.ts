import { beforeEach, describe, expect, it, vi } from "vitest";
import { USERS, makeReq, makeRes, bearer } from "./testkit.js";

type Row = { user_id: string; is_pro: boolean; stripe_customer_id: string | null };
const db = vi.hoisted(() => ({ rows: [] as Row[], stripeStatus: "canceled", writes: [] as Record<string, unknown>[] }));

vi.mock("../../api/_lib/deps.js", async () => {
  const { USERS, TOKENS } = await import("./testkit.js");
  const StripeLib = (await import("stripe")).default;
  class ConfigError extends Error {}
  const admin = {
    auth: { getUser: async (t: string) => (TOKENS[t] ? { data: { user: USERS[TOKENS[t]] }, error: null } : { data: { user: null }, error: new Error("bad") }) },
    rpc: async () => ({ data: true, error: null }),
    from: (table: string) => {
      let find: (r: Row) => boolean = () => false;
      const q = {
        select: () => q,
        eq: (col: keyof Row, val: unknown) => { find = (r) => r[col] === val; return q; },
        maybeSingle: async () => ({ data: db.rows.find(find) ?? null, error: null }),
        upsert: async (row: Record<string, unknown>) => { db.writes.push(row); return { error: null }; },
        update: (row: Record<string, unknown>) => ({ eq: async () => { if (table === "user_subscriptions") db.writes.push(row); return { error: null }; } }),
      };
      return q;
    },
  };
  const stripe = {
    webhooks: new StripeLib("sk_test_dummy").webhooks,
    subscriptions: { list: async () => ({ data: [{ status: db.stripeStatus }] }) },
  };
  return { ConfigError, getAdmin: () => admin, getStripe: () => stripe, frontendUrl: () => "https://herosplit.vercel.app" };
});

import Stripe from "stripe";
import sync from "../../api/revenuecat-sync.js";
import hook from "../../api/revenuecat-webhook.js";
import stripeHook from "../../api/stripe-webhook.js";
import { readEntitlement, type Subscriber } from "../../api/_lib/revenuecat.js";

const FUTURE = "2999-01-01T00:00:00Z";
const PAST = "2020-01-01T00:00:00Z";
const owns = (product: string, expires: string | null, store = "app_store", grace: string | null = null): Subscriber => ({
  entitlements: { herosplit_pro: { product_identifier: product, expires_date: expires, grace_period_expires_date: grace } },
  ...(product === "lifetime" ? { non_subscriptions: { lifetime: [{ store }] } } : { subscriptions: { [product]: { store } } }),
});

let subscriber: Subscriber;
const fetchMock = vi.fn();
const AUTH = "Bearer a-long-random-string";
const A = USERS.A.id, B = USERS.B.id;

beforeEach(() => {
  db.rows = []; db.writes = []; db.stripeStatus = "canceled";
  subscriber = {};
  process.env.REVENUECAT_SECRET_KEY = "sk_dummy";
  process.env.REVENUECAT_WEBHOOK_AUTH = AUTH;
  process.env.STRIPE_WEBHOOK_SECRET = "whsec_x";
  delete process.env.REVENUECAT_ALLOW_TEST_STORE;
  fetchMock.mockReset().mockImplementation(async () => new Response(JSON.stringify({ subscriber })));
  vi.stubGlobal("fetch", fetchMock);
});

const post = async (handler: typeof sync, body: unknown, headers: Record<string, string>) => {
  const res = makeRes();
  await handler(makeReq({ headers, body }), res);
  return res.captured;
};
const event = (e: object, auth = AUTH) => post(hook, { api_version: "1.0", event: { type: "RENEWAL", ...e } }, { authorization: auth });

describe("readEntitlement", () => {
  it.each([
    ["monthly", owns("monthly", FUTURE), true, "monthly"],
    ["yearly", owns("yearly", FUTURE), true, "annual"],
    ["lifetime, which never expires", owns("lifetime", null), true, "lifetime"],
    ["expired", owns("monthly", PAST), false, "monthly"],
    ["expired but in Apple's grace period", owns("monthly", PAST, "app_store", FUTURE), true, "monthly"],
    ["never bought", {}, false, null],
  ])("%s", (_n, sub, isPro, plan) => {
    expect(readEntitlement(sub as Subscriber)).toMatchObject({ isPro, plan });
  });

  it("refuses free Test Store purchases unless explicitly allowed", () => {
    expect(readEntitlement(owns("yearly", FUTURE, "test_store")).isPro).toBe(false);
    expect(readEntitlement(owns("yearly", FUTURE, "test_store"), Date.now(), true).isPro).toBe(true);
  });
});

describe("revenuecat-sync", () => {
  it("needs a signed-in user and accepts no user id from the app", async () => {
    expect((await post(sync, {}, {})).statusCode).toBe(401);
    expect((await post(sync, { userId: B }, bearer("token-a"))).statusCode).toBe(400);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("unlocks Pro for the caller only", async () => {
    subscriber = owns("yearly", FUTURE);
    expect((await post(sync, {}, bearer("token-a"))).body).toEqual({ isPro: true });
    expect(fetchMock.mock.calls[0][0]).toBe(`https://api.revenuecat.com/v1/subscribers/${A}`);
    expect(db.writes).toEqual([expect.objectContaining({ user_id: A, is_pro: true, plan: "annual" })]);
  });

  it("allows the iPhone app's origin", async () => {
    const res = await post(sync, {}, { ...bearer("token-a"), origin: "capacitor://localhost" });
    expect(res.headers["access-control-allow-origin"]).toBe("capacitor://localhost");
  });

  it("changes nothing when RevenueCat is down", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    db.rows = [{ user_id: A, is_pro: true, stripe_customer_id: null }];
    fetchMock.mockImplementation(async () => new Response("{}", { status: 503 }));
    expect((await post(sync, {}, bearer("token-a"))).statusCode).toBe(500);
    expect(db.writes).toEqual([]);
  });
});

it("changes nothing when RevenueCat's reply is malformed", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  fetchMock.mockImplementation(async () => new Response(JSON.stringify({
    subscriber: { entitlements: { herosplit_pro: { product_identifier: "yearly" } }, subscriptions: { yearly: { store: "app_store" } } },
  })));
  expect((await post(sync, {}, bearer("token-a"))).statusCode).toBe(500);
  expect(db.writes).toEqual([]);
});

describe("revenuecat-webhook", () => {
  it("rejects a missing or wrong secret", async () => {
    expect((await event({ app_user_id: A }, "Bearer wrong")).statusCode).toBe(401);
    expect((await event({ app_user_id: A }, "")).statusCode).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("removes Pro when an App Store plan expires", async () => {
    db.rows = [{ user_id: A, is_pro: true, stripe_customer_id: null }];
    subscriber = owns("monthly", PAST);
    expect((await event({ type: "EXPIRATION", app_user_id: A })).statusCode).toBe(200);
    expect(db.writes).toEqual([expect.objectContaining({ user_id: A, is_pro: false })]);
  });

  it("keeps Pro when the website subscription is still active", async () => {
    db.rows = [{ user_id: A, is_pro: true, stripe_customer_id: "cus_A" }];
    db.stripeStatus = "active";
    subscriber = owns("monthly", PAST);
    await event({ type: "EXPIRATION", app_user_id: A });
    expect(db.writes).toEqual([]);
  });

  it("leaves Pro that RevenueCat knows nothing about alone", async () => {
    db.rows = [{ user_id: A, is_pro: true, stripe_customer_id: null }];
    await event({ app_user_id: A });
    expect(db.writes).toEqual([]);
  });

  it("moves Pro on a transfer", async () => {
    db.rows = [{ user_id: A, is_pro: true, stripe_customer_id: null }];
    fetchMock.mockImplementation(async (url: string) =>
      new Response(JSON.stringify({ subscriber: url.endsWith(B) ? owns("yearly", FUTURE) : {} })));
    await event({ type: "TRANSFER", transferred_from: [A], transferred_to: [B] });
    expect(db.writes).toEqual([
      expect.objectContaining({ user_id: B, is_pro: true }),
      expect.objectContaining({ user_id: A, is_pro: false }),
    ]);
  });

  it("ignores anonymous ids and test events", async () => {
    expect((await event({ app_user_id: "$RCAnonymousID:abc" })).statusCode).toBe(200);
    expect((await event({ type: "TEST", app_user_id: A })).statusCode).toBe(200);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("stripe-webhook with an App Store purchase", () => {
  const cancelStripe = async () => {
    const raw = JSON.stringify({ id: "evt", object: "event", type: "customer.subscription.deleted", data: { object: { object: "subscription", status: "canceled", customer: "cus_A" } } });
    const header = new Stripe("sk_test_dummy").webhooks.generateTestHeaderString({ payload: raw, secret: "whsec_x" });
    const res = makeRes();
    await stripeHook(makeReq({ raw, headers: { "stripe-signature": header } }), res);
    expect(res.captured.statusCode).toBe(200);
  };

  it("keeps Pro if the App Store plan is active, and ends it otherwise", async () => {
    db.rows = [{ user_id: A, is_pro: true, stripe_customer_id: "cus_A" }];
    subscriber = owns("lifetime", null);
    await cancelStripe();
    expect(db.writes).toEqual([]);
    subscriber = {};
    await cancelStripe();
    expect(db.writes).toEqual([expect.objectContaining({ is_pro: false })]);
  });
});
