import { App } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import { readSignInReturn } from "@/lib/iosApp";
import { supabase } from "@/lib/supabase";

// iPhone app only. Load it with import() so the website never downloads it.

/** Google refuses to run inside an app's own web view, so use a Safari sheet. */
export async function openSignInPage(url: string): Promise<void> {
  await Browser.open({ url });
}

async function finishSignIn(url: string): Promise<void> {
  const result = readSignInReturn(url);
  if (!result) return;
  await Browser.close().catch(() => {}); // An email link has no sheet to close.
  const failed = "failed" in result || !!(await supabase.auth.exchangeCodeForSession(result.code)).error;
  // Start again from /onboarding, exactly as the website does after sign-in: it
  // saves finished quiz answers, or sends existing members to Home.
  window.location.replace(failed ? "/onboarding?error_code=sign_in_failed" : "/onboarding");
}

/** Handles Google, Apple and email links, including one that launched the app. */
export async function listenForSignIn(): Promise<void> {
  await App.addListener("appUrlOpen", ({ url }) => void finishSignIn(url));
}
