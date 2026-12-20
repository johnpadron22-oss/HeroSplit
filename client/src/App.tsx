import { lazy, Suspense } from "react";
import { Switch, Route, Redirect } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/use-auth";
import { PrivacyModeProvider } from "@/contexts/privacy-mode";
import { HeroSplitWordmark } from "@/components/HeroSplitWordmark";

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
    <div className="min-h-screen bg-background bg-halftone flex flex-col items-center justify-center gap-5">
      <HeroSplitWordmark height={30} className="animate-pulse motion-reduce:animate-none" />
      <div className="h-1 w-24 overflow-hidden rounded-full bg-white/5">
        <div className="h-full w-1/2 rounded-full bg-hero animate-loader-sweep motion-reduce:animate-none motion-reduce:w-full" />
      </div>
    </div>
  );
}

function Router() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) return <PageLoader />;

  return (
    <Suspense fallback={<PageLoader />}>
      <Switch>
        <Route path="/onboarding">
          {isAuthenticated ? <Onboarding /> : <Onboarding />}
        </Route>

        <Route path="/landing">
          {isAuthenticated ? <Redirect to="/" /> : <Landing />}
        </Route>

        <Route path="/">
          {isAuthenticated ? <Home /> : <Redirect to="/onboarding" />}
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
