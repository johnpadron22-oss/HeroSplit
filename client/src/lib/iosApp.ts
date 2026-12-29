import { Capacitor } from "@capacitor/core";

/**
 * True inside the iPhone app. Apple requires in-app purchase there, so Pro is
 * sold through RevenueCat and the website's Stripe prices are hidden.
 */
export const inIosApp = Capacitor.isNativePlatform() && Capacitor.getPlatform() === "ios";

// The app's files are served from the phone, so /api needs the site's address.
export const API_BASE = inIosApp ? String(import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/+$/, "") : "";
