import { inPlayApp } from "@/lib/playApp";
import { useState, useEffect } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useWorkouts, useUserProgress, useManageBilling } from "@/hooks/use-workouts";
import { useAuth } from "@/hooks/use-auth";
import { WorkoutCard } from "@/components/WorkoutCard";
import { WalkthroughTip } from "@/components/WalkthroughTip";
import { WorkoutGridSkeleton } from "@/components/WorkoutCardSkeleton";
import { Leaderboard } from "@/components/Leaderboard";
import { CommandMenu } from "@/components/CommandMenu";
import { UpgradeDialog } from "@/components/UpgradeDialog";
import { AppStoreSubscriptionCard } from "@/components/AppStoreSubscriptionCard";
import { inIosApp } from "@/lib/iosApp";
import { FeedbackDialog } from "@/components/FeedbackDialog";
import { ProgressChart } from "@/components/ProgressChart";
import { ProfileCard } from "@/components/ProfileCard";
import { DeleteAccountCard } from "@/components/DeleteAccountCard";
import { MuscleMap } from "@/components/MuscleMap";
import { Loader2, Flame, Trophy, Dumbbell, LogOut, TrendingUp, ChevronDown, ChevronUp, Zap, CreditCard, ExternalLink, MessageSquarePlus, Bell, BellOff, Search, Eye, EyeOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";
import { HeroSplitWordmark } from "@/components/HeroSplitWordmark";
import { supabase } from "@/lib/supabase";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { usePushNotifications } from "@/hooks/use-push-notifications";
import { getMuscleTrainingCounts, countToTier, MUSCLE_LABELS } from "@/lib/muscles";
import type { MuscleGroup, MuscleTrainingTier } from "@/lib/muscles";
import { motion, AnimatePresence } from "framer-motion";
import { usePrivacyMode, masked } from "@/contexts/privacy-mode";

// One neutral active state for every tab: the accent is reserved for Start / Save / Unlock.
const TAB_TRIGGER = "rounded-full data-[state=active]:bg-foreground data-[state=active]:text-background font-semibold text-xs";

export default function Home() {
  const [showPaywall, setShowPaywall] = useState(false);
  const [showFeedback, setShowFeedback] = useState(false);
  const [expandedLog, setExpandedLog] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("browse");
  const [recommendation, setRecommendation] = useState<string | null>(null);
  const [walkthroughStep, setWalkthroughStep] = useState<number>(() => {
    try {
      const v = localStorage.getItem("hs_walkthrough_v1");
      if (v === "done") return 99;
      return parseInt(v ?? "0", 10) || 0;
    } catch { return 99; }
  });
  const { openPortal, isPending: portalPending } = useManageBilling();
  const queryClient = useQueryClient();
  const { isPrivate, toggle: togglePrivacy } = usePrivacyMode();

  const { user, logout } = useAuth();
  const { toast } = useToast();
  const { permission, isSubscribed, isLoading: pushLoading, subscribe, unsubscribe } = usePushNotifications();

  const handlePushToggle = async () => {
    if (!user) return;
    try {
      if (isSubscribed) {
        await unsubscribe(user.id);
        toast({ title: "Notifications off", description: "You won't receive streak reminders." });
      } else {
        await subscribe(user.id);
        toast({ title: "Notifications on 🔔", description: "We'll remind you before your streak resets." });
      }
    } catch {
      toast({ title: "Couldn't update notifications", description: "Check your browser settings.", variant: "destructive" });
    }
  };
  const { data: heroWorkouts, isLoading: loadingHero } = useWorkouts("hero");
  const { data: villainWorkouts, isLoading: loadingVillain } = useWorkouts("villain");
  const { data: animeWorkouts, isLoading: loadingAnime } = useWorkouts("anime");
  const { data: progress, isLoading: loadingProgress } = useUserProgress();

  const isPro = progress?.stats?.isPro ?? false;

  // Show success toast when returning from Stripe checkout
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("checkout") === "success") {
      toast({
        title: "Welcome to Pro!",
        description: "Villain Mode is now unlocked. Time to dominate.",
      });
      window.history.replaceState({}, "", window.location.pathname);
    }
  }, [toast]);

  // Auto-create user_profile on first login (if none exists yet)
  useEffect(() => {
    if (!user || loadingProgress) return;
    if (!progress?.profile) {
      // Owner and stats are set by the database; the client only creates the row.
      supabase.from("user_profiles").insert({ alias: null }).then(() => {
        queryClient.invalidateQueries({ queryKey: ["userProgress"] });
      });
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id, loadingProgress, progress?.profile]);

  // Derive display name from email (e.g. "jonathan@gmail.com" → "Jonathan")
  const displayName = user?.email
    ? user.email.split("@")[0].replace(/[._-]/g, " ").split(" ")[0]
    : "Hero";
  const avatarInitial = displayName[0]?.toUpperCase() ?? "H";

  return (
    <div className="min-h-screen bg-background bg-halftone pb-20 md:pb-8 safe-bottom">
      {/* Detail 3: Command palette — Cmd/Ctrl+K */}
      <CommandMenu
        isPro={isPro}
        onNavigate={setActiveTab}
        onUpgrade={inPlayApp ? undefined : () => setShowPaywall(true)}
      />

      {/* Header — Detail 14: safe-top handles notch clearance; h-16 + padding = comfortable hit area */}
      <header className="sticky top-0 z-50 w-full glass-panel border-b border-white/5 safe-top">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <HeroSplitWordmark height={22} />

          <div className="flex items-center gap-2">
            {/* Detail 3: Cmd+K search shortcut hint */}
            <Button
              variant="ghost"
              size="icon"
              className="hidden md:flex size-11 text-muted-foreground hover:text-foreground"
              onClick={() => document.dispatchEvent(new KeyboardEvent("keydown", { key: "k", metaKey: true, bubbles: true }))}
              title="Search (⌘K)"
              aria-label="Open command palette (⌘K)"
            >
              <Search className="w-4 h-4" />
            </Button>

            {/* Detail 13: size-11 = 44px tap target on icon buttons */}
            {/* Push notification bell — hidden if unsupported */}
            {permission !== "unsupported" && (
              <Button
                variant="ghost"
                size="icon"
                className={cn(
                  "size-11 transition-colors",
                  isSubscribed
                    ? "text-cyan-400 hover:text-cyan-300"
                    : "text-muted-foreground hover:text-foreground"
                )}
                onClick={handlePushToggle}
                disabled={pushLoading || permission === "denied"}
                aria-label={
                  permission === "denied"
                    ? "Notifications blocked — enable in browser settings"
                    : isSubscribed
                    ? "Disable streak reminders"
                    : "Enable streak reminders"
                }
                title={
                  permission === "denied"
                    ? "Notifications blocked"
                    : isSubscribed
                    ? "Disable reminders"
                    : "Enable reminders"
                }
              >
                {isSubscribed ? (
                  <Bell className="w-5 h-5" />
                ) : (
                  <BellOff className="w-5 h-5" />
                )}
              </Button>
            )}

            {/* Feedback — always visible */}
            <Button
              variant="ghost"
              size="icon"
              className="size-11 text-muted-foreground hover:text-foreground"
              onClick={() => setShowFeedback(true)}
              aria-label="Share feedback"
              title="Share feedback"
            >
              <MessageSquarePlus className="w-5 h-5" />
            </Button>

            <Button
              variant="ghost"
              size="icon"
              className="md:hidden size-11"
              onClick={logout}
              aria-label="Sign out"
            >
              <LogOut className="w-5 h-5" />
            </Button>

            <div className="hidden md:flex items-center gap-3">
              <div className="text-right">
                <div className="text-sm font-semibold capitalize">{displayName}</div>
                <div className="text-xs text-muted-foreground">
                  {isPro ? "Villain Tier" : "Hero Tier"}
                </div>
              </div>
              <Avatar className="h-9 w-9 border border-white/10">
                <AvatarFallback className="bg-primary/10 text-primary font-bold">
                  {avatarInitial}
                </AvatarFallback>
              </Avatar>
              <Button variant="ghost" size="sm" onClick={logout}>
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="grid w-full grid-cols-5 max-w-2xl mx-auto p-1 bg-white/5 rounded-full">
            <TabsTrigger value="browse" className={TAB_TRIGGER}>
              Heroes
            </TabsTrigger>
            <TabsTrigger value="anime" className={TAB_TRIGGER}>
              Anime
            </TabsTrigger>
            <TabsTrigger value="villains" className={TAB_TRIGGER}>
              Villains
            </TabsTrigger>
            <TabsTrigger value="ranks" className={TAB_TRIGGER}>
              Ranks
            </TabsTrigger>
            <TabsTrigger value="progress" className={TAB_TRIGGER}>
              Progress
            </TabsTrigger>
          </TabsList>

          {/* === HERO WORKOUTS === */}
          <TabsContent value="browse" className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-end mb-6">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.28em] text-hero mb-1.5">Choose your arc</div>
                <h2 className="font-poster text-4xl font-extrabold uppercase tracking-wide leading-none">Hero Workouts</h2>
              </div>
              <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest border border-cyan-500/20 px-2 py-1 rounded bg-cyan-500/10">
                4 Free + Pro
              </span>
            </div>

            {/* Recommendation banner — shown briefly after onboarding */}
            {recommendation && (
              <div className="flex items-center justify-between gap-4 p-4 rounded-2xl border animate-in fade-in slide-in-from-top-2 duration-500 bg-cyan-500/10 border-cyan-500/30">
                <div className="flex items-center gap-3">
                  <span className="text-2xl">🎯</span>
                  <div>
                    <div className="text-sm font-bold text-cyan-400">
                      Start with: {recommendation}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      Recommended based on your experience level
                    </div>
                  </div>
                </div>
                <button
                  onClick={() => setRecommendation(null)}
                  className="text-muted-foreground hover:text-foreground text-lg leading-none shrink-0"
                >
                  ×
                </button>
              </div>
            )}

            {/* Walkthrough step 1 — shown once when hero workouts are loaded */}
            {walkthroughStep === 0 && !loadingHero && heroWorkouts && heroWorkouts.length > 0 && (
              <WalkthroughTip
                message="Pick a workout to preview it — then tap Start to begin your first battle."
                onDismiss={() => {
                  try { localStorage.setItem("hs_walkthrough_v1", "1"); } catch { /* ignore */ }
                  setWalkthroughStep(1);
                }}
              />
            )}

            {/* Detail 1: skeleton loaders replace spinner for workout grid */}
            {loadingHero ? (
              <WorkoutGridSkeleton count={6} />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {heroWorkouts.map((workout) => (
                  <WorkoutCard
                    key={workout.id}
                    workout={workout}
                    isLocked={workout.isPro && !isPro}
                    onUnlock={() => setShowPaywall(true)}
                    experienceLevel={progress?.profile?.experienceLevel}
                  />
                ))}
                {heroWorkouts.length === 0 && (
                  <div className="col-span-full text-center py-12 text-muted-foreground">
                    No workouts found. Run the seed script.
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          {/* === ANIME WORKOUTS === */}
          <TabsContent value="anime" className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-end mb-6">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.28em] text-villain mb-1.5">Pro · Anime arc</div>
                <h2 className="font-poster text-4xl font-extrabold uppercase tracking-wide leading-none">Anime Arc</h2>
              </div>
              <span className="text-xs font-mono text-purple-400 uppercase tracking-widest border border-purple-500/20 px-2 py-1 rounded bg-purple-500/10">
                Pro Only
              </span>
            </div>

            {!isPro && !inPlayApp && (
              <div className="mb-8 p-6 rounded-2xl bg-gradient-to-r from-purple-900/40 to-background border border-purple-500/30 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-white mb-1">Unlock Anime Mode</h3>
                  <p className="text-sm text-purple-200/70">
                    16 exclusive anime-inspired programs. Train like the legends.
                  </p>
                </div>
                <Button
                  onClick={() => setShowPaywall(true)}
                  className="bg-purple-600 hover:bg-purple-500 text-white font-bold"
                >
                  Unlock
                </Button>
              </div>
            )}

            {loadingAnime ? (
              <WorkoutGridSkeleton count={6} />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {animeWorkouts.map((workout) => (
                  <WorkoutCard
                    key={workout.id}
                    workout={workout}
                    isLocked={!isPro}
                    onUnlock={() => setShowPaywall(true)}
                    experienceLevel={progress?.profile?.experienceLevel}
                  />
                ))}
                {animeWorkouts.length === 0 && (
                  <div className="col-span-full text-center py-12 text-muted-foreground">
                    No anime workouts found.
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          {/* === VILLAIN WORKOUTS === */}
          <TabsContent value="villains" className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="flex justify-between items-end mb-6">
              <div>
                <div className="text-[11px] font-bold uppercase tracking-[0.28em] text-villain mb-1.5">Pro · Villain arc</div>
                <h2 className="font-poster text-4xl font-extrabold uppercase tracking-wide leading-none">Villain Arc</h2>
              </div>
              <span className="text-xs font-mono text-purple-400 uppercase tracking-widest border border-purple-500/20 px-2 py-1 rounded bg-purple-500/10">
                Pro Only
              </span>
            </div>

            {!isPro && !inPlayApp && (
              <div className="mb-8 p-6 rounded-2xl bg-gradient-to-r from-purple-900/40 to-background border border-purple-500/30 flex items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-white mb-1">Unlock Villain Mode</h3>
                  <p className="text-sm text-purple-200/70">
                    Access advanced splits and god-level intensity.
                  </p>
                </div>
                <Button
                  onClick={() => setShowPaywall(true)}
                  className="bg-purple-600 hover:bg-purple-500 text-white font-bold"
                >
                  Unlock
                </Button>
              </div>
            )}

            {loadingVillain ? (
              <WorkoutGridSkeleton count={6} />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {villainWorkouts.map((workout) => (
                  <WorkoutCard
                    key={workout.id}
                    workout={workout}
                    isLocked={!isPro}
                    onUnlock={() => setShowPaywall(true)}
                    experienceLevel={progress?.profile?.experienceLevel}
                  />
                ))}
              </div>
            )}
          </TabsContent>

          {/* === GLOBAL RANKS === */}
          <TabsContent value="ranks" className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <Leaderboard />
          </TabsContent>

          {/* === PROGRESS === */}
          <TabsContent value="progress" className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Privacy Mode toggle */}
            <div className="flex items-center justify-end">
              <button
                onClick={togglePrivacy}
                className={cn(
                  "flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold border transition-colors",
                  isPrivate
                    ? "bg-white/10 border-white/20 text-foreground"
                    : "bg-transparent border-white/10 text-muted-foreground hover:border-white/20 hover:text-foreground"
                )}
                aria-label={isPrivate ? "Show progress values" : "Hide progress values"}
              >
                {isPrivate ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                {isPrivate ? "Privacy on" : "Privacy"}
              </button>
            </div>
            {loadingProgress ? (
              /* Detail 1: progress skeleton — shows realistic layout while loading */
              <div className="space-y-4">
                {/* Skeleton: profile card */}
                <div className="bg-card border border-white/5 p-6 rounded-2xl space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-14 h-14 rounded-full bg-muted animate-pulse" />
                    <div className="space-y-2 flex-1">
                      <div className="h-5 w-1/3 bg-muted animate-pulse rounded" />
                      <div className="h-3 w-1/4 bg-muted animate-pulse rounded" />
                    </div>
                  </div>
                </div>
                {/* Skeleton: stats row */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {Array.from({ length: 4 }, (_, i) => (
                    <div key={i} className="bg-card border border-white/5 p-4 rounded-xl space-y-2">
                      <div className="h-3 w-16 bg-muted animate-pulse rounded" />
                      <div className="h-8 w-12 bg-muted animate-pulse rounded" />
                    </div>
                  ))}
                </div>
                {/* Skeleton: chart */}
                <div className="bg-card border border-white/5 p-6 rounded-2xl">
                  <div className="h-4 w-32 bg-muted animate-pulse rounded mb-4" />
                  <div className="h-32 w-full bg-muted animate-pulse rounded-xl" />
                </div>
              </div>
            ) : (progress?.logs ?? []).length === 0 ? (
              /* ── Empty state ── */
              <div className="flex flex-col items-center justify-center py-20 text-center space-y-5 max-w-sm mx-auto">
                <div className="text-6xl">⚔️</div>
                <div>
                  <h3 className="font-poster text-2xl font-extrabold uppercase tracking-wide mb-2">No sessions yet</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Complete your first workout to start earning XP, building your streak, and seeing your history here.
                  </p>
                </div>
                {progress?.profile && (
                  <div className="w-full p-4 rounded-2xl bg-white/[0.03] border border-white/10 text-left">
                    <div className="text-xs text-muted-foreground uppercase tracking-widest font-bold mb-2">Your starting tier</div>
                    {(() => {
                      const lvl = progress.profile.experienceLevel ?? "beginner";
                      const map: Record<string, { tier: string; color: string; emoji: string; desc: string }> = {
                        beginner:     { tier: "Foundation", color: "text-cyan-400",   emoji: "🌱", desc: "Full body, 3× per week" },
                        intermediate: { tier: "Blueprint",  color: "text-cyan-400",   emoji: "⚔️", desc: "Upper/Lower, 4× per week" },
                        advanced:     { tier: "Nemesis",    color: "text-purple-400", emoji: "🔥", desc: "PPL + Hypertrophy, 5–6× per week" },
                        veteran:      { tier: "Nemesis",    color: "text-purple-400", emoji: "⚡", desc: "PPL + Hypertrophy, 5–6× per week" },
                      };
                      const rec = map[lvl];
                      return (
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{rec.emoji}</span>
                          <div>
                            <div className={cn("font-poster font-extrabold uppercase tracking-wide text-sm", rec.color)}>{rec.tier} Series</div>
                            <div className="text-xs text-muted-foreground">{rec.desc}</div>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}
                <Button
                  className="w-full h-11 rounded-full font-bold bg-white text-black hover:bg-gray-100"
                  onClick={() => setActiveTab("browse")}
                >
                  Browse Workouts →
                </Button>
              </div>
            ) : (
              <>
                {/* Profile / Identity Card */}
                {progress?.profile && (
                  <ProfileCard
                    profile={progress.profile}
                    totalWorkouts={progress.stats.totalWorkouts}
                    currentStreak={progress.stats.currentStreak}
                  />
                )}

                {/* Quick stats row — metric first, label second (1B) */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                  {[
                    { key: "streak",   value: masked(progress?.stats?.currentStreak ?? 0, isPrivate), icon: <Flame className="w-3.5 h-3.5 text-orange-500" />, label: "Streak" },
                    { key: "best",     value: masked(progress?.stats?.longestStreak ?? 0, isPrivate),  icon: <Trophy className="w-3.5 h-3.5 text-yellow-500" />, label: "Best" },
                    { key: "sessions", value: masked(progress?.stats?.totalWorkouts ?? 0, isPrivate),  icon: <Dumbbell className="w-3.5 h-3.5 text-cyan-500" />, label: "Sessions" },
                    { key: "xp",       value: masked((progress?.profile?.totalXP ?? 0).toLocaleString(), isPrivate), icon: <Zap className="w-3.5 h-3.5 text-yellow-400" />, label: "Total XP" },
                  ].map(({ key, value, icon, label }) => (
                    <div key={key} className="bg-card border border-white/5 p-4 rounded-xl">
                      <AnimatePresence mode="wait" initial={false}>
                        <motion.div
                          key={value}
                          className="text-4xl font-poster font-extrabold tabular-nums mb-1 leading-none"
                          initial={{ opacity: 0, y: -6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 6 }}
                          transition={{ duration: 0.15 }}
                        >
                          {value}
                        </motion.div>
                      </AnimatePresence>
                      <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                        {icon} {label}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Training calendar */}
                <div className="bg-card border border-white/5 p-6 rounded-2xl">
                  <h3 className="font-poster text-2xl font-extrabold uppercase tracking-wide mb-2">Training Calendar</h3>
                  <ProgressChart logs={progress?.logs ?? []} />
                </div>

                {/* Muscle Training Map */}
                {(() => {
                  const counts = getMuscleTrainingCounts(progress?.logs ?? []);
                  const tierMap = Object.fromEntries(
                    (Object.entries(counts) as [MuscleGroup, number][]).map(
                      ([m, c]) => [m, countToTier(c)] as [MuscleGroup, MuscleTrainingTier]
                    )
                  ) as Record<MuscleGroup, MuscleTrainingTier>;

                  const hasAnyData = Object.values(counts).some((c) => c > 0);

                  const tierCounts = {
                    gold:   Object.values(tierMap).filter(t => t === "gold").length,
                    bronze: Object.values(tierMap).filter(t => t === "bronze").length,
                    wood:   Object.values(tierMap).filter(t => t === "wood").length,
                  };

                  const topMuscles = (Object.entries(counts) as [MuscleGroup, number][])
                    .filter(([, c]) => c > 0)
                    .sort(([, a], [, b]) => b - a)
                    .slice(0, 5);

                  return (
                    <div className="bg-card border border-white/5 p-6 rounded-2xl space-y-5">
                      <h3 className="font-poster text-2xl font-extrabold uppercase tracking-wide">Muscle Training Map</h3>

                      {hasAnyData ? (
                        <>
                          <MuscleMap tierMap={tierMap} view="both" size="lg" />

                          {/* Tier counts — matches reference app style */}
                          <div className="flex items-center justify-center gap-3">
                            {tierCounts.gold > 0 && (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                                Gold: {tierCounts.gold}
                              </span>
                            )}
                            {tierCounts.bronze > 0 && (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-orange-500/10 text-orange-400 border border-orange-500/20">
                                <span className="w-1.5 h-1.5 rounded-full bg-orange-400" />
                                Bronze: {tierCounts.bronze}
                              </span>
                            )}
                            {tierCounts.wood > 0 && (
                              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-yellow-900/30 text-yellow-600 border border-yellow-800/30">
                                <span className="w-1.5 h-1.5 rounded-full bg-yellow-700" />
                                Wood: {tierCounts.wood}
                              </span>
                            )}
                          </div>

                          {topMuscles.length > 0 && (
                            <div className="space-y-2 pt-2 border-t border-white/5">
                              <div className="text-xs text-muted-foreground uppercase tracking-widest font-bold">Most Trained</div>
                              <div className="space-y-1.5">
                                {topMuscles.map(([muscle, count]) => {
                                  const tier = countToTier(count);
                                  const barColor =
                                    tier === "gold"   ? "bg-amber-500" :
                                    tier === "bronze" ? "bg-orange-600" : "bg-yellow-800";
                                  const maxCount = topMuscles[0][1];
                                  return (
                                    <div key={muscle} className="flex items-center gap-3">
                                      <div className="w-24 text-xs text-muted-foreground shrink-0">
                                        {MUSCLE_LABELS[muscle]}
                                      </div>
                                      <div className="flex-1 bg-white/5 rounded-full h-1.5 overflow-hidden">
                                        <div
                                          className={cn("h-full rounded-full transition-all", barColor)}
                                          style={{ width: `${(count / maxCount) * 100}%` }}
                                        />
                                      </div>
                                      <div className="text-xs text-muted-foreground w-6 text-right shrink-0">{count}</div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </>
                      ) : (
                        <div className="text-center py-6 text-sm text-muted-foreground">
                          Complete workouts to see your muscle training map fill up.
                        </div>
                      )}
                    </div>
                  );
                })()}

                {/* Workout History with expandable sets detail */}
                <div className="bg-card border border-white/5 p-6 rounded-2xl">
                  <h3 className="font-poster text-2xl font-extrabold uppercase tracking-wide mb-4">Workout History</h3>
                  <div className="space-y-2">
                    {(progress?.logs ?? [])
                      .slice()
                      .sort((a, b) => b.completedAt - a.completedAt)
                      .slice(0, 10)
                      .map((log) => {
                        const isExpanded = expandedLog === log.id;
                        const hasSets = Array.isArray(log.setsData) && log.setsData.length > 0;
                        return (
                          <div
                            key={log.id}
                            className="rounded-xl border border-white/5 overflow-hidden"
                          >
                            {/* Log header row */}
                            <button
                              className="w-full flex items-center gap-3 p-3 hover:bg-white/5 transition-colors text-left"
                              onClick={() => setExpandedLog(isExpanded ? null : log.id)}
                            >
                              <div className="w-9 h-9 rounded-full bg-white/5 flex items-center justify-center shrink-0">
                                <Dumbbell className="w-4 h-4 text-muted-foreground" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="font-poster text-base font-bold uppercase tracking-wide truncate">{log.workoutName}</div>
                                <div className="text-xs text-muted-foreground flex items-center gap-2">
                                  <span>{log.date}</span>
                                  <span>·</span>
                                  <span className="tabular-nums">{masked(`${log.duration}m`, isPrivate)}</span>
                                  {log.xpEarned ? (
                                    <>
                                      <span>·</span>
                                      <span className="text-yellow-400 font-semibold tabular-nums">{masked(`+${log.xpEarned} XP`, isPrivate)}</span>
                                    </>
                                  ) : null}
                                </div>
                              </div>
                              {hasSets && (
                                <div className="shrink-0 text-muted-foreground">
                                  {isExpanded
                                    ? <ChevronUp className="w-4 h-4" />
                                    : <ChevronDown className="w-4 h-4" />}
                                </div>
                              )}
                            </button>

                            {/* Expanded sets detail */}
                            {isExpanded && hasSets && (
                              <div className="border-t border-white/5 px-3 pb-3 pt-2 space-y-3">
                                {log.setsData!.map((exercise, ei) => (
                                  <div key={ei}>
                                    <div className="text-xs font-bold text-muted-foreground uppercase tracking-wider mb-1.5">
                                      {exercise.name}
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                      {exercise.sets.map((s, si) => (
                                        <div
                                          key={si}
                                          className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/10 text-xs font-mono tabular-nums"
                                        >
                                          {isPrivate ? "•••" : (
                                            <>{s.weight !== "BW" ? `${s.weight} × ` : ""}{s.reps}{s.weight === "BW" ? " reps" : ""}</>
                                          )}
                                        </div>
                                      ))}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                    })}
                    {(!progress?.logs || progress.logs.length === 0) && (
                      <div className="text-center text-muted-foreground py-8 text-sm">
                        No workouts logged yet. Start your first battle!
                      </div>
                    )}
                  </div>
                </div>

                {/* Feedback card — neutral surface (2+1: no mixing both tier accents) */}
                <div className="bg-white/[0.03] border border-white/10 p-5 rounded-2xl flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <div className="text-2xl">💬</div>
                    <div>
                      <div className="font-semibold text-sm">Shape what's next</div>
                      <div className="text-xs text-muted-foreground">Request characters, share your journey, report bugs</div>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="shrink-0 border-white/20 hover:bg-white/10"
                    onClick={() => setShowFeedback(true)}
                  >
                    Give Feedback
                  </Button>
                </div>

                {/* Training system guide */}
                <div className="bg-card border border-white/5 p-6 rounded-2xl space-y-4">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-muted-foreground" />
                    <h3 className="font-poster text-2xl font-extrabold uppercase tracking-wide">Training System</h3>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {[
                      {
                        tier: "Foundation",
                        sessions: "3x / week",
                        time: "40–60 min",
                        style: "Full Body A/B/C",
                        desc: "Machines, dumbbells, stable patterns. Build confidence & technique.",
                      },
                      {
                        tier: "Blueprint",
                        sessions: "4x / week",
                        time: "55–75 min",
                        style: "Upper / Lower Split",
                        desc: "Free weights introduced. Split training builds muscle and strength.",
                      },
                      {
                        tier: "Nemesis",
                        sessions: "5–6x / week",
                        time: "60–90 min",
                        style: "Push / Pull / Legs",
                        desc: "Planned intensity, specialization, fatigue monitoring, deloads.",
                      },
                    ].map(({ tier, sessions, time, style, desc }) => (
                      // 2+1: the tier ladder is carried by type + order, not a third accent
                      <div key={tier} className="p-4 rounded-xl border border-white/10 bg-white/[0.03]">
                        <div className="text-xs font-bold uppercase tracking-widest mb-1 text-foreground">
                          {tier} Series
                        </div>
                        <div className="font-bold text-sm mb-1">{style}</div>
                        <div className="flex gap-2 mb-2 flex-wrap">
                          <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded-full">{sessions}</span>
                          <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded-full">{time}</span>
                        </div>
                        <p className="text-xs text-muted-foreground leading-snug">{desc}</p>
                      </div>
                    ))}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed border-t border-white/5 pt-3">
                    <strong>Double progression:</strong> add reps each session until you hit the top of the range across all sets, then add weight next time. Never jump tiers for XP alone — advance when technique is solid.
                  </p>
                </div>
              </>
            )}
            {/* Always available, even before the first logged session */}
            {!loadingProgress && (
              <div className="space-y-4">
                  {/* Subscription management — Pro users only */}
                  {inIosApp && <AppStoreSubscriptionCard />}
                  {!inPlayApp && !inIosApp && isPro && progress?.subscription?.stripeCustomerId && (
                    <div className="bg-card border border-purple-500/20 p-5 rounded-2xl flex items-center justify-between gap-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center shrink-0">
                          <CreditCard className="w-5 h-5 text-purple-400" />
                        </div>
                        <div>
                          <div className="font-semibold text-sm">Pro Subscription</div>
                          <div className="text-xs text-muted-foreground">Manage billing, cancel, or view invoices</div>
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="shrink-0 border-purple-500/30 text-purple-300 hover:bg-purple-500/10 hover:text-purple-200"
                        onClick={() => openPortal()}
                        disabled={portalPending}
                      >
                        {portalPending
                          ? <Loader2 className="w-4 h-4 animate-spin" />
                          : <><ExternalLink className="w-3.5 h-3.5 mr-1.5" /> Manage</>}
                      </Button>
                    </div>
                  )}

                  <DeleteAccountCard />
              </div>
            )}
          </TabsContent>
        </Tabs>
      </main>

      <UpgradeDialog open={showPaywall} onOpenChange={setShowPaywall} />
      <FeedbackDialog open={showFeedback} onOpenChange={setShowFeedback} profile={progress?.profile} />

    </div>
  );
}
