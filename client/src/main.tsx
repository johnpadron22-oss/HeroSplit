import { createRoot } from "react-dom/client";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { inIosApp } from "@/lib/iosApp";
import App from "./App";
import "./index.css";

// Register service worker for offline support + push notifications
if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("/sw.js", { scope: "/" }).catch(() => {
      // SW registration failed silently — app still works without it
    });
  });
}

if (inIosApp) {
  import("@/lib/nativeAuth")
    .then(({ listenForSignIn }) => listenForSignIn())
    .catch((e) => console.error("Sign-in setup failed:", e instanceof Error ? e.message : e));
}

createRoot(document.getElementById("root")!).render(
  <QueryClientProvider client={queryClient}>
    <App />
  </QueryClientProvider>
);
