import { Purchases, LOG_LEVEL, type CustomerInfo } from "@revenuecat/purchases-capacitor";
import { RevenueCatUI, PAYWALL_RESULT } from "@revenuecat/purchases-capacitor-ui";

// iPhone app only. Load it with import() so the website never downloads it.
export const ENTITLEMENT = "herosplit_pro";
const API_KEY = import.meta.env.VITE_REVENUECAT_IOS_KEY as string | undefined;

export const hasPro = (info: CustomerInfo) => ENTITLEMENT in info.entitlements.active;

let configured = false;
let currentUser: string | null = null;
let queue: Promise<void> = Promise.resolve();

/** Ties purchases to the signed-in HeroSplit account. Calls run one at a time. */
export function identify(userId: string | null, onChange: (info: CustomerInfo) => void): Promise<void> {
  const run = async () => {
    if (userId === currentUser) return;
    if (!userId) {
      await Purchases.logOut();
    } else if (configured) {
      await Purchases.logIn({ appUserID: userId });
    } else {
      if (!API_KEY) throw new Error("Missing VITE_REVENUECAT_IOS_KEY");
      if (API_KEY.startsWith("test_")) await Purchases.setLogLevel({ level: LOG_LEVEL.DEBUG });
      await Purchases.configure({ apiKey: API_KEY, appUserID: userId });
      configured = true;
      await Purchases.addCustomerInfoUpdateListener(onChange);
    }
    currentUser = userId;
  };
  queue = queue.catch(() => {}).then(run);
  return queue;
}

async function ready(): Promise<void> {
  await queue;
  if (!currentUser) throw new Error("Please sign in again.");
}

export async function isEntitled(): Promise<boolean> {
  await ready();
  return hasPro((await Purchases.getCustomerInfo()).customerInfo);
}

/** Shows the paywall designed in RevenueCat. Returns true if they now own Pro. */
export async function showPaywall(): Promise<boolean> {
  await ready();
  const { result } = await RevenueCatUI.presentPaywallIfNeeded({ requiredEntitlementIdentifier: ENTITLEMENT });
  if (result === PAYWALL_RESULT.ERROR) throw new Error("Could not reach the App Store. Please try again.");
  if (result === PAYWALL_RESULT.CANCELLED) return false;
  return isEntitled();
}

/** Apple-side cancel, refund and restore. Returns whether they own Pro afterwards. */
export async function showCustomerCenter(): Promise<boolean> {
  await ready();
  await RevenueCatUI.presentCustomerCenter();
  return isEntitled();
}
