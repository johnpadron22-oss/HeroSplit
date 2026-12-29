import { useEffect, useRef } from "react";
import { PaywallDialog } from "@/components/PaywallDialog";
import { useAppStore } from "@/hooks/use-app-store";
import { inIosApp } from "@/lib/iosApp";

interface UpgradeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

// Opens RevenueCat's native paywall over the app; there is nothing to render.
function AppStorePaywall({ open, onOpenChange }: UpgradeDialogProps) {
  const { openPaywall } = useAppStore();
  const showing = useRef(false);

  useEffect(() => {
    if (!open || showing.current) return;
    showing.current = true;
    openPaywall().finally(() => {
      showing.current = false;
      onOpenChange(false);
    });
  });

  return null;
}

/** In-app purchase in the iPhone app, Stripe on the website. */
export const UpgradeDialog = inIosApp ? AppStorePaywall : PaywallDialog;
