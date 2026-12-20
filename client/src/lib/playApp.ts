/**
 * True inside the Google Play app (a Trusted Web Activity, see twa/).
 * Play policy: the app must not sell or link to the web subscription, so every
 * price, upgrade and billing control is hidden there.
 * A sign-in link from email reopens the app with no marker, so it is also
 * remembered, but only counts in a standalone window, never a browser tab.
 */
const KEY = "hs_play_app";

function detect(): boolean {
  try {
    const fromApp =
      document.referrer.startsWith("android-app://com.herosplit.app") ||
      new URLSearchParams(window.location.search).get("source") === "play";
    if (fromApp) {
      sessionStorage.setItem(KEY, "1");
      localStorage.setItem(KEY, "1");
    }
    const standalone = window.matchMedia("(display-mode: standalone)").matches;
    return (
      fromApp ||
      sessionStorage.getItem(KEY) === "1" ||
      (standalone && localStorage.getItem(KEY) === "1")
    );
  } catch {
    return false;
  }
}

export const inPlayApp = detect();
