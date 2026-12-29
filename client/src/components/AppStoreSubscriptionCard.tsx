import { CreditCard, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useAppStore } from "@/hooks/use-app-store";

/** iPhone app only: RevenueCat's Customer Center (cancel, refund, restore). */
export function AppStoreSubscriptionCard() {
  const { openCustomerCenter, isPending } = useAppStore();
  return (
    <div className="bg-card border border-white/10 p-5 rounded-2xl flex items-center justify-between gap-4">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
          <CreditCard className="w-5 h-5 text-muted-foreground" />
        </div>
        <div>
          <div className="font-semibold text-sm">App Store purchases</div>
          <div className="text-xs text-muted-foreground">Manage, cancel or restore your Pro plan</div>
        </div>
      </div>
      <Button variant="outline" size="sm" className="shrink-0" onClick={openCustomerCenter} disabled={isPending}>
        {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Manage"}
      </Button>
    </div>
  );
}
