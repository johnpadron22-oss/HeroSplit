import { createHash, timingSafeEqual } from "node:crypto";
import type { VercelRequest, VercelResponse } from "./_lib/vercel.js";
import { z } from "zod";
import { ConfigError } from "./_lib/deps.js";
import { HttpError, requireMethod, sendError } from "./_lib/http.js";
import { syncPro } from "./_lib/revenuecat.js";

const ids = z.array(z.string()).nullish();
const Payload = z.object({
  event: z.object({
    type: z.string(),
    app_user_id: z.string().nullish(),
    original_app_user_id: z.string().nullish(),
    aliases: ids,
    transferred_from: ids,
    transferred_to: ids,
  }),
});

// Our app user ids are Supabase user ids; RevenueCat's anonymous ids are skipped.
const UUID = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

function matches(given: string, expected: string): boolean {
  const hash = (s: string) => createHash("sha256").update(s).digest();
  return timingSafeEqual(hash(given), hash(expected));
}

/**
 * RevenueCat says a purchase changed. The event only tells us whom to check:
 * the state is always read back from RevenueCat, so late, repeated or
 * out-of-order events are harmless. Any error status makes RevenueCat retry.
 */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  try {
    requireMethod(req, ["POST"]);
    const secret = process.env.REVENUECAT_WEBHOOK_AUTH;
    if (!secret) throw new ConfigError("Missing env var REVENUECAT_WEBHOOK_AUTH");
    if (!matches(String(req.headers.authorization ?? ""), secret)) throw new HttpError(401, "Unauthorized");

    const parsed = Payload.safeParse(req.body);
    if (!parsed.success) throw new HttpError(400, "Invalid request");
    const { event } = parsed.data;

    if (event.type !== "TEST") {
      const lost = event.transferred_from ?? [];
      const users = new Set([
        event.app_user_id, event.original_app_user_id,
        ...(event.aliases ?? []), ...(event.transferred_to ?? []), ...lost,
      ].filter((id): id is string => !!id && UUID.test(id)));
      for (const id of Array.from(users)) await syncPro(id, lost.includes(id));
    }
    return res.status(200).json({ received: true });
  } catch (err) {
    return sendError(res, "revenuecat-webhook", err);
  }
}
