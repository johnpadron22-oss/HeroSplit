import { lazy, Suspense, useState } from "react";
import { arrivedFromSignIn } from "@/lib/supabase";
import { inIosApp } from "@/lib/iosApp";
import { Switch, Route, Redirect } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { useAppStoreSession } from "@/hooks/use-app-store";
import { hasPendingAnswers } from "@/features/onboarding/store";
import { PrivacyModeProvider } from "@/contexts/privacy-mode";
import { Loader2 } from "lucide-react";

// Lazy-loaded pages — each becomes its own JS chunk, keeping the
// initial bundle small. The loading fallback is the same spinner
// the auth check already shows, so there's no visible flash.
const Home               = lazy(() => import("@/pages/Home"));
const Landing            = lazy(() => import("@/pages/Landing"));
const Onboarding         = lazy(() => import("@/pages/Onboarding"));
const WorkoutView        = lazy(() => import("@/pages/WorkoutView"));
const Terms              = lazy(() => import("@/pages/Terms"));
const Privacy            = lazy(() => import("@/pages/Privacy"));
const SplitNightAcrobat  = lazy(() => import("@/pages/SplitNightAcrobat"));
const SplitAgileClimber  = lazy(() => import("@/pages/SplitAgileClimber"));
const SplitSolarSentinel = lazy(() => import("@/pages/SplitSolarSentinel"));
const NotFound           = lazy(() => import("@/pages/not-found"));

function PageLoader() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background">
      <Loader2 className="w-8 h-8 animate-spin text-muted-foreground" />
    </div>
  );
}

function SignInFailed() {
  const [dismissed, setDismissed] = useState(false);
  if (dismissed) return null;
  return (
    <div role="alert" className="fixed inset-x-4 top-4 z-50 mx-auto max-w-md rounded-2xl border border-destructive/50 bg-card p-4 text-sm shadow-2xl">
      <p className="font-bold">Sign-in didn't finish</p>
      <p className="mt-1 text-muted-foreground">
        Email links work once, expire, and must be opened {inIosApp ? "on this iPhone" : "in the same browser where you asked for them"}. Please try again.
      </p>
      <button type="button" onClick={() => setDismissed(true)} className="mt-2 font-semibold underline">
        Dismiss
      </button>
    </div>
  );
}

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <PageLoader />;

  return (
    <Suspense fallback={<PageLoader />}>
      {arrivedFromSignIn && !isAuthenticated && <SignInFailed />}
      <Switch>
        <Route path="/onboarding">
          <Onboarding />
        </Route>

        <Route path="/landing">
          {isAuthenticated ? <Redirect to="/" /> : <Landing />}
        </Route>

        <Route path="/">
          {/* A sign-in link can land here; finish saving the quiz first. This must be a
              function: saving clears the answers without re-rendering Router, and a
              stale check sends people back to onboarding forever. */}
          {() => (!isAuthenticated || hasPendingAnswers() ? <Redirect to="/onboarding" /> : <Home />)}
        </Route>

        <Route path="/workout/:slug">
          {isAuthenticated ? <WorkoutView /> : <Redirect to="/onboarding" />}
        </Route>

        <Route path="/terms" component={Terms} />
        <Route path="/privacy" component={Privacy} />

        {/* SEO landing pages — no auth required */}
        <Route path="/splits/night-acrobat"  component={SplitNightAcrobat} />
        <Route path="/splits/agile-climber"  component={SplitAgileClimber} />
        <Route path="/splits/solar-sentinel" component={SplitSolarSentinel} />

        <Route component={NotFound} />
      </Switch>
    </Suspense>
  );
}

function App() {
  useAppStoreSession();
  return (
    <PrivacyModeProvider>
      <TooltipProvider>
        <Router />
        <Toaster />
      </TooltipProvider>
    </PrivacyModeProvider>
  );
}

export default App;
