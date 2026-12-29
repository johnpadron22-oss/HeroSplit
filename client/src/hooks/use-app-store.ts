import { useEffect, useState } from "react";
import { useQueryClient, type QueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { callApi } from "@/hooks/use-workouts";
import { inIosApp } from "@/lib/iosApp";

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * The server decides who is Pro, so ask it to check RevenueCat, then refresh.
 * A new purchase can take a moment to appear there, hence the retries.
 */
async function syncWithServer(queryClient: QueryClient, expectPro: boolean): Promise<boolean> {
  let isPro = false;
  for (let attempt = 0; attempt < 4; attempt++) {
    if (attempt) await wait(1500 * attempt);
    isPro = Boolean((await callApi("/api/revenuecat-sync", {})).isPro);
    if (isPro || !expectPro) break;
  }
  await Promise.all(["userProgress", "isPro", "workout"].map((key) => queryClient.invalidateQueries({ queryKey: [key] })));
  return isPro;
}

/** Mount once. Connects the signed-in user to RevenueCat and picks up renewals and approvals. */
export function useAppStoreSession() {
  const { user, isLoading } = useAuth();
  const queryClient = useQueryClient();
  const userId = user?.id ?? null;

  useEffect(() => {
    if (!inIosApp || isLoading) return;
    let last: boolean | undefined;
    import("@/lib/revenuecat")
      .then(({ identify, hasPro }) =>
        identify(userId, (info) => {
          const now = hasPro(info);
          if (now === last || (!now && last === undefined)) return;
          last = now;
          syncWithServer(queryClient, now).catch(() => {});
        }))
      .catch((e) => console.error("RevenueCat setup failed:", e instanceof Error ? e.message : e));
  }, [userId, isLoading, queryClient]);
}

export function useAppStore() {
  const [isPending, setIsPending] = useState(false);
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const run = async (screen: "showPaywall" | "showCustomerCenter") => {
    setIsPending(true);
    try {
      const store = await import("@/lib/revenuecat");
      const owned = await store[screen]();
      if (screen === "showPaywall" && !owned) return;
      let unlocked = false;
      try {
        unlocked = await syncWithServer(queryClient, owned);
      } catch {
        // They may have paid already, so never call this a failed purchase.
      }
      if (owned) {
        toast(unlocked
          ? { title: "Pro unlocked", description: "Every program is open. Time to train." }
          : { title: "Purchase received", description: "Pro is still unlocking. Reopen the app in a minute. You won't be charged twice." });
      }
    } catch (e) {
      toast({
        title: "App Store error",
        description: e instanceof Error ? e.message : "Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsPending(false);
    }
  };

  return { openPaywall: () => run("showPaywall"), openCustomerCenter: () => run("showCustomerCenter"), isPending };
}
