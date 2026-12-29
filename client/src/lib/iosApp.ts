import { Capacitor } from "@capacitor/core";

/**
 * True inside the iPhone app. Apple requires in-app purchase there, so Pro is
 * sold through RevenueCat and the website's Stripe prices are hidden.
 */
export const inIosApp = Capacitor.isNativePlatform() && Capacitor.getPlatform() === "ios";

// The app's files are served from the phone, so /api needs the site's address.
export const API_BASE = inIosApp ? String(import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "") : "";

/** Where sign-in returns to the app. Must match Info.plist and Supabase's redirect URLs. */
export const IOS_SIGN_IN_URL = "com.herosplit.app://auth";

/** Reads a link that opened the app. Null when it isn't a sign-in link. */
export function readSignInReturn(url: string): { code: string } | { failed: true } | null {
  if (url !== IOS_SIGN_IN_URL && !/^com\.herosplit\.app:\/\/auth\/?[?#]/.test(url)) return null;
  const [beforeHash, hash = ""] = url.split("#");
  const query = new URLSearchParams(beforeHash.split("?")[1] ?? "");
  const code = query.get("code");
  if (code) return { code };
  const hasError = ["error", "error_code", "error_description"].some((k) => query.has(k) || new URLSearchParams(hash).has(k));
  return hasError ? { failed: true } : null;
}
