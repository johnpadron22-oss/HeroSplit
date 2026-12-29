import type { VercelRequest, VercelResponse } from "./_lib/vercel.js";
import { z } from "zod";
import { applyCors, clientIp, parseBody, requireMethod, sendError } from "./_lib/http.js";
import { requireUser } from "./_lib/auth.js";
import { enforceRateLimit } from "./_lib/rateLimit.js";
import { syncPro } from "./_lib/revenuecat.js";

const Body = z.object({}).strict();

/** Called by the iPhone app after a purchase, so Pro unlocks without waiting for the webhook. */
export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (applyCors(req, res, ["POST"])) return;
  try {
    requireMethod(req, ["POST"]);
    await enforceRateLimit("rc-sync-ip", clientIp(req), 60, 60);
    const user = await requireUser(req);
    await enforceRateLimit("rc-sync-user", user.id, 20, 60);
    parseBody(req, Body);
    return res.status(200).json({ isPro: await syncPro(user.id) });
  } catch (err) {
    return sendError(res, "revenuecat-sync", err);
  }
}
