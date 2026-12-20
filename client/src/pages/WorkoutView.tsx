import { inPlayApp } from "@/lib/playApp";
import { useEffect, useRef, useState } from "react";
import { useRoute, Link } from "wouter";
import { useWorkout, useCreateLog, useIsPro } from "@/hooks/use-workouts";
import { PaywallDialog } from "@/components/PaywallDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  ArrowLeft, CheckCircle, ChevronRight, Dumbbell,
  Flame, Loader2, Play, SkipForward, Timer, Trophy, Zap,
  Info, TrendingUp, Wind, ArrowUpRight, Target,
} from "lucide-react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import confetti from "canvas-confetti";
import { format } from "date-fns";
import { MuscleMap } from "@/components/MuscleMap";
import { MuscleGroupCard } from "@/components/MuscleGroupCard";
import { WalkthroughTip } from "@/components/WalkthroughTip";
import { getProgramMuscles, getExerciseMuscles, MUSCLE_LABELS } from "@/lib/muscles";
import type { MuscleGroup, MuscleStatus } from "@/lib/muscles";

// ── Types ─────────────────────────────────────────────────────────────────────

interface Exercise {
  name: string;
  sets?: string;
  reps?: string;
  rest?: string;
  notes?: string;
}

interface CompletedSet {
  weight: string;
  reps: string;
}

type Phase = "preview" | "active" | "rest" | "done";

const REST_PRESETS = [45, 60, 90, 120, 180];

// ── Helpers ───────────────────────────────────────────────────────────────────

function formatTime(s: number) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

function parseSetCount(s?: string): number {
  if (!s) return 3;
  const n = parseInt(s, 10);
  return isNaN(n) ? 3 : n;
}

function parseDefaultRest(s?: string): number {
  if (!s) return 90;
  const n = parseInt(s, 10);
  return isNaN(n) ? 90 : n;
}

// ── Component ─────────────────────────────────────────────────────────────────

export default function WorkoutView() {
  const [, params] = useRoute("/workout/:slug");
  const slug = params?.slug ?? "";
  const { data: workout, isLoading, error } = useWorkout(slug);
  const { mutate: createLog, isPending: isSaving } = useCreateLog();
  const isPro = useIsPro();
  const [showPaywall, setShowPaywall] = useState(false);

  // Walkthrough tips (1A)
  const [walkthroughStep, setWalkthroughStep] = useState<number>(() => {
    try {
      const v = localStorage.getItem("hs_walkthrough_v1");
      if (v === "done") return 99;
      return parseInt(v ?? "0", 10) || 0;
    } catch { return 99; }
  });

  // Phase
  const [phase, setPhase] = useState<Phase>("preview");

  // Workout timer
  const [elapsed, setElapsed] = useState(0);
  const elapsedRef = useRef(0);

  // Exercise state
  const [exIndex, setExIndex] = useState(0);
  const [setIndex, setSetIndex] = useState(0); // current set (0-based)
  const [completedSets, setCompletedSets] = useState<Record<number, CompletedSet[]>>({});
  const [weight, setWeight] = useState("");
  const [reps, setReps] = useState("");

  // Rest timer
  const [restRemaining, setRestRemaining] = useState(90);
  const [restDuration, setRestDuration] = useState(90);

  // XP
  const [xpEarned, setXpEarned] = useState(0);

  const shouldReduce = useReducedMotion();

  // ── Timers ──────────────────────────────────────────────────────────────────

  // Workout elapsed timer
  useEffect(() => {
    if (phase !== "active" && phase !== "rest") return;
    const id = setInterval(() => {
      elapsedRef.current += 1;
      setElapsed(elapsedRef.current);
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  // Rest countdown
  useEffect(() => {
    if (phase !== "rest") return;
    if (restRemaining <= 0) {
      setPhase("active");
      return;
    }
    const id = setInterval(() => {
      setRestRemaining((r) => {
        if (r <= 1) { clearInterval(id); return 0; }
        return r - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [phase, restRemaining]);

  // ── Derived ─────────────────────────────────────────────────────────────────

  if (isLoading) {
    // Detail 1: skeleton loader for workout page instead of a full-page spinner
    return (
      <div className="min-h-screen bg-background p-6 max-w-2xl mx-auto space-y-6 pt-12">
        <Skeleton className="h-8 w-32 rounded-full" />
        <Skeleton className="h-14 w-3/4 rounded-xl" />
        <Skeleton className="h-5 w-full rounded" />
        <Skeleton className="h-5 w-5/6 rounded" />
        <div className="flex gap-3 pt-4">
          <Skeleton className="h-10 w-28 rounded-full" />
          <Skeleton className="h-10 w-28 rounded-full" />
        </div>
        <div className="space-y-3 pt-6">
          {Array.from({ length: 5 }, (_, i) => (
            <Skeleton key={i} className="h-16 w-full rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4 p-6 text-center">
        <div className="text-4xl">⚡</div>
        <h1 className="text-2xl font-bold">Couldn't load workout</h1>
        <p className="text-sm text-muted-foreground max-w-xs">
          Check your connection and try again.
        </p>
        <Button variant="outline" onClick={() => window.location.reload()}>
          Retry
        </Button>
      </div>
    );
  }

  if (!workout) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background gap-4">
        <h1 className="text-2xl font-bold">Workout not found</h1>
        <Link href="/"><Button variant="outline">Return Home</Button></Link>
      </div>
    );
  }

  // Pro gate. The server already withholds the program for non-Pro users;
  // this only decides what to show instead.
  if ((workout.isPro && !isPro) || !workout.program) {
    return (
      <>
        <div className="min-h-screen bg-background flex flex-col items-center justify-center p-6 text-center gap-6">
          <div className="text-6xl">{workout.avatarEmoji ?? "🔒"}</div>
          <div className="space-y-2">
            <h1 className="font-poster text-4xl font-extrabold uppercase tracking-wide">{workout.name}</h1>
            <p className="text-muted-foreground text-sm max-w-xs mx-auto">
              {inPlayApp ? "This workout is part of the Pro tier." : "This workout is part of the Pro tier. Unlock it to start training."}
            </p>
          </div>
          <div className="flex flex-col gap-3 w-full max-w-xs">
            {!inPlayApp && (
              <Button
                size="lg"
                className="h-13 rounded-full bg-purple-600 hover:bg-purple-500 text-white font-bold"
                onClick={() => setShowPaywall(true)}
              >
                Unlock Pro
              </Button>
            )}
            <Link href="/">
              <Button variant="ghost" className="w-full">← Back to workouts</Button>
            </Link>
          </div>
        </div>
        <PaywallDialog open={showPaywall} onOpenChange={setShowPaywall} />
      </>
    );
  }

  const program = workout.program as {
    exercises: Exercise[];
    duration?: string | number;
    rpe?: string;
    warmup?: string;
    notes?: string;
    schedule?: string;
  };
  const exercises: Exercise[] = program.exercises ?? [];
  const currentEx = exercises[exIndex];
  const totalSets = parseSetCount(currentEx?.sets);
  const setsForCurrent = completedSets[exIndex] ?? [];
  const progressPct = ((exIndex + setIndex / Math.max(totalSets, 1)) / exercises.length) * 100;
  const isVillain = workout.type === "villain" || workout.type === "anime";
  const accentClass = isVillain ? "text-purple-400" : "text-cyan-400";
  const btnClass = isVillain
    ? "bg-purple-600 hover:bg-purple-500 text-white"
    : "bg-cyan-600 hover:bg-cyan-500 text-black";

  // ── Actions ─────────────────────────────────────────────────────────────────

  const startWorkout = () => {
    setPhase("active");
    setExIndex(0);
    setSetIndex(0);
    setWeight("");
    setReps("");
  };

  const completeSet = () => {
    const set: CompletedSet = { weight: weight || "BW", reps: reps || currentEx.reps || "—" };
    setCompletedSets((prev) => ({
      ...prev,
      [exIndex]: [...(prev[exIndex] ?? []), set],
    }));
    setXpEarned((x) => x + 25);

    const nextSet = setIndex + 1;
    if (nextSet < totalSets) {
      // Start rest before next set
      const r = parseDefaultRest(currentEx.rest);
      setRestDuration(r);
      setRestRemaining(r);
      setSetIndex(nextSet);
      setWeight("");
      setReps(reps); // keep last reps as suggestion
      setPhase("rest");
    } else {
      // Move to next exercise
      advanceExercise();
    }
  };

  const advanceExercise = () => {
    const nextEx = exIndex + 1;
    if (nextEx >= exercises.length) {
      finishWorkout();
    } else {
      setExIndex(nextEx);
      setSetIndex(0);
      setWeight("");
      setReps("");
      // Short rest between exercises
      const r = parseDefaultRest(exercises[nextEx]?.rest) || 60;
      setRestDuration(r);
      setRestRemaining(r);
      setPhase("rest");
    }
  };

  const skipRest = () => {
    setRestRemaining(0);
    setPhase("active");
  };

  const finishWorkout = () => {
    setPhase("done");
    const totalXp = Object.values(completedSets).reduce((sum, sets) => sum + sets.length * 25, 0);
    setXpEarned(totalXp);

    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 },
      colors: isVillain ? ["#a855f7", "#7e22ce", "#ec4899"] : ["#22d3ee", "#0891b2", "#facc15"],
    });

    // Build setsData: map exercise index → exercise name + completed sets
    const setsData = exercises
      .map((ex, i) => ({
        name: ex.name,
        sets: completedSets[i] ?? [],
      }))
      .filter((e) => e.sets.length > 0);

    createLog({
      workoutId: workout.id,
      workoutName: workout.name,
      duration: Math.max(1, Math.ceil(elapsedRef.current / 60)),
      date: format(new Date(), "yyyy-MM-dd"),
      xpEarned: totalXp,
      setsData,
    });
  };

  // ── RENDER ───────────────────────────────────────────────────────────────────

  // ── Preview ─────────────────────────────────────────────────────────────────
  if (phase === "preview") {
    return (
      <motion.div
        className="min-h-screen bg-background bg-halftone flex flex-col"
        initial={{ opacity: 0, y: shouldReduce ? 0 : 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.2, ease: "easeOut" }}
      >
        <header className="px-4 h-14 flex items-center border-b border-white/5 fixed top-0 w-full z-10 bg-background/80 backdrop-blur-sm">
          <Link href="/">
            <Button variant="ghost" size="icon" className="-ml-2">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
        </header>

        <main className="flex-1 pt-14 max-w-2xl mx-auto w-full px-4 py-8 space-y-8">
          {/* Hero */}
          <div className="text-center space-y-3 pt-4">
            <div className="text-6xl">{workout.avatarEmoji ?? "💪"}</div>
            <div className={cn("text-xs font-mono uppercase tracking-widest", accentClass)}>
              {workout.difficulty}
            </div>
            <h1 className="font-poster text-4xl font-extrabold uppercase tracking-wide leading-[0.92]">{workout.name}</h1>
            <p className="text-muted-foreground text-sm max-w-md mx-auto">{workout.description}</p>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: "Exercises", value: exercises.length },
              { label: "Est. Time", value: program.duration ? `${program.duration}m` : "30m" },
              { label: "XP Available", value: `~${exercises.reduce((s, e) => s + parseSetCount(e.sets) * 25, 0)}` },
            ].map(({ label, value }) => (
              <div key={label} className="bg-card border border-white/5 rounded-xl p-3 text-center">
                <div className="text-2xl font-poster font-extrabold tabular-nums">{value}</div>
                <div className="text-[10px] text-muted-foreground uppercase tracking-wider mt-0.5">{label}</div>
              </div>
            ))}
          </div>

          {/* Warm-up guidance */}
          {program.warmup && (
            <div className={cn(
              "flex items-start gap-3 p-4 rounded-2xl border",
              isVillain
                ? "bg-purple-500/5 border-purple-500/20"
                : "bg-cyan-500/5 border-cyan-500/20"
            )}>
              <Wind className={cn("w-4 h-4 shrink-0 mt-0.5", accentClass)} />
              <div>
                <div className="text-xs font-bold uppercase tracking-widest mb-1 text-muted-foreground">Warm-Up First</div>
                <p className="text-sm leading-snug">{program.warmup}</p>
              </div>
            </div>
          )}

          {/* RPE + Schedule tags */}
          <div className="flex flex-wrap gap-2">
            {program.rpe && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-semibold">
                <Flame className="w-3.5 h-3.5 text-orange-400" />
                <span>RPE {program.rpe}</span>
              </div>
            )}
            {program.schedule && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-semibold">
                <Timer className="w-3.5 h-3.5 text-blue-400" />
                <span>{program.schedule}</span>
              </div>
            )}
            {workout.series && (
              <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-semibold text-muted-foreground">
                {workout.series}
              </div>
            )}
          </div>

          {/* Progression notes */}
          {program.notes && (
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-white/[0.03] border border-white/10">
              <TrendingUp className="w-4 h-4 shrink-0 mt-0.5 text-green-400" />
              <div>
                <div className="text-xs font-bold uppercase tracking-widest mb-1 text-muted-foreground">Progression</div>
                <p className="text-sm leading-snug text-muted-foreground">{program.notes}</p>
              </div>
            </div>
          )}

          {/* Muscles Targeted */}
          {(() => {
            const muscleMap = getProgramMuscles(exercises);
            const entries = Object.entries(muscleMap) as [MuscleGroup, MuscleStatus][];
            const primaryMuscles = entries.filter(([, s]) => s === "primary");
            if (entries.length === 0) return null;
            return (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Target className={cn("w-4 h-4", accentClass)} />
                  <h2 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">Muscles Targeted</h2>
                </div>

                {/* Body map */}
                <div className={cn("rounded-2xl p-4 border", isVillain ? "bg-purple-500/5 border-purple-500/10" : "bg-cyan-500/5 border-cyan-500/10")}>
                  <MuscleMap statusMap={muscleMap} view="both" size="md" variant={isVillain ? "villain" : "hero"} />
                  <div className="flex items-center justify-center gap-4 mt-3 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5"><span className={cn("w-2 h-2 rounded-full", isVillain ? "bg-purple-400" : "bg-cyan-400")} />Primary</div>
                    <div className="flex items-center gap-1.5"><span className="w-2 h-2 rounded-full bg-amber-400" />Secondary</div>
                  </div>
                </div>

                {/* Muscle cards grid */}
                {primaryMuscles.length > 0 && (
                  <div className="grid grid-cols-2 gap-2">
                    {primaryMuscles.slice(0, 4).map(([muscle, status]) => {
                      const setCount = exercises
                        .filter((ex) => getExerciseMuscles(ex.name).primary.includes(muscle))
                        .reduce((sum, ex) => sum + (parseInt(ex.sets ?? "3", 10) || 3), 0);
                      return (
                        <MuscleGroupCard
                          key={muscle}
                          muscle={muscle}
                          status={status}
                          setCount={setCount || undefined}
                          variant={isVillain ? "villain" : "hero"}
                        />
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })()}

          {/* Exercise list */}
          <div className="space-y-2">
            <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-widest">Exercises</h2>
            {exercises.map((ex, i) => (
              <div key={i} className="flex items-start gap-3 p-3 rounded-xl bg-card border border-white/5">
                <div className={cn("w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 mt-0.5", isVillain ? "bg-purple-500/10 text-purple-400" : "bg-cyan-500/10 text-cyan-400")}>
                  {i + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-sm truncate">{ex.name}</div>
                  <div className="text-xs text-muted-foreground tabular-nums">
                    {ex.sets ? `${ex.sets} sets` : ""}{ex.sets && ex.reps ? " × " : ""}{ex.reps ? ex.reps : ""}
                    {ex.rest ? ` · ${ex.rest} rest` : ""}
                  </div>
                  {ex.notes && (
                    <div className="text-[11px] text-muted-foreground/70 mt-0.5 italic">{ex.notes}</div>
                  )}
                </div>
                <Dumbbell className="w-4 h-4 text-muted-foreground shrink-0 mt-0.5" />
              </div>
            ))}
          </div>

          {/* Walkthrough step 2 — shown once on preview phase */}
          <AnimatePresence>
            {walkthroughStep === 1 && (
              <WalkthroughTip
                message="Ready? Tap Start Battle to begin the workout and start logging sets."
                onDismiss={() => {
                  try { localStorage.setItem("hs_walkthrough_v1", "2"); } catch { /* ignore */ }
                  setWalkthroughStep(2);
                }}
              />
            )}
          </AnimatePresence>

          <Button
            size="lg"
            className={cn("w-full h-14 text-lg font-bold rounded-2xl gap-2", btnClass)}
            onClick={startWorkout}
          >
            <Play className="w-5 h-5 fill-current" />
            Start Battle
          </Button>
        </main>
      </motion.div>
    );
  }

  // ── Done ────────────────────────────────────────────────────────────────────
  if (phase === "done") {
    const totalSetsCompleted = Object.values(completedSets).reduce((s, sets) => s + sets.length, 0);
    const isFoundation = workout.series === "Foundation Series";
    const isBlueprint = workout.series === "Blueprint Series";

    // Build muscle map from completed exercises
    const completedExNames = Object.entries(completedSets)
      .filter(([, sets]) => sets.length > 0)
      .map(([i]) => exercises[parseInt(i, 10)])
      .filter((ex): ex is Exercise => ex !== undefined)
      .map((ex) => ({ name: ex.name }));
    const workedMuscles = getProgramMuscles(completedExNames);
    const primaryWorked = Object.entries(workedMuscles)
      .filter(([, s]) => s === "primary")
      .map(([m]) => MUSCLE_LABELS[m as MuscleGroup])
      .slice(0, 4);

    return (
      <motion.div
        className="min-h-screen bg-background flex flex-col items-center pb-10 pt-8 px-4"
        initial={{ opacity: 0, scale: shouldReduce ? 1 : 0.97 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.25, ease: "easeOut" }}
      >
        {/* Trophy header */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: "spring", bounce: 0.5 }}
          className={cn(
            "w-20 h-20 rounded-full border-2 flex items-center justify-center mb-5",
            isVillain
              ? "bg-purple-500/10 border-purple-500/30"
              : "bg-yellow-500/10 border-yellow-500/30"
          )}
        >
          <Trophy className={cn("w-10 h-10", isVillain ? "text-purple-400" : "text-yellow-400")} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="text-center mb-6"
        >
          <h1 className="font-poster text-5xl font-extrabold uppercase tracking-wide">Battle Complete</h1>
          <p className="text-muted-foreground text-sm mt-1">{workout.name}</p>
        </motion.div>

        {/* Shareable summary card */}
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className={cn(
            "w-full max-w-sm rounded-3xl border p-5 space-y-5 shadow-xl mb-6",
            isVillain
              ? "bg-gradient-to-b from-purple-950/60 to-card border-purple-500/20"
              : "bg-gradient-to-b from-cyan-950/40 to-card border-cyan-500/15"
          )}
        >
          {/* XP banner */}
          <div className={cn(
            "flex items-center justify-center gap-2 py-2 rounded-xl font-bold text-lg",
            isVillain ? "bg-purple-500/10" : "bg-yellow-500/10"
          )}>
            <Flame className={cn("w-5 h-5", isVillain ? "text-purple-400" : "text-yellow-400")} />
            <span className={cn("tabular-nums", isVillain ? "text-purple-300" : "text-yellow-300")}>
              +{xpEarned} XP Earned
            </span>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-3 gap-3">
            {[
              { icon: <Timer className="w-4 h-4" />, label: "Duration", value: formatTime(elapsed) },
              { icon: <Dumbbell className="w-4 h-4" />, label: "Sets Done", value: String(totalSetsCompleted) },
              { icon: <Zap className="w-4 h-4" />, label: "XP", value: `+${xpEarned}` },
            ].map(({ icon, label, value }) => (
              <div key={label} className="bg-white/5 rounded-xl p-3 text-center">
                <div className={cn("flex justify-center mb-1", accentClass)}>{icon}</div>
                <div className="text-2xl font-poster font-extrabold tabular-nums">{value}</div>
                <div className="text-[9px] text-muted-foreground uppercase tracking-wider mt-0.5">{label}</div>
              </div>
            ))}
          </div>

          {/* Muscles worked visualization */}
          {Object.keys(workedMuscles).length > 0 && (
            <div className="space-y-2">
              <div className="text-[10px] text-muted-foreground uppercase tracking-widest font-bold flex items-center gap-1.5">
                <Target className="w-3 h-3" />
                Muscles Worked
              </div>
              <MuscleMap statusMap={workedMuscles} view="both" size="md" variant={isVillain ? "villain" : "hero"} />
              {primaryWorked.length > 0 && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {primaryWorked.map((name) => (
                    <span
                      key={name}
                      className={cn(
                        "px-2.5 py-0.5 rounded-full text-[10px] font-bold border",
                        isVillain
                          ? "bg-purple-500/10 text-purple-400 border-purple-500/20"
                          : "bg-cyan-500/10 text-cyan-400 border-cyan-500/20"
                      )}
                    >
                      {name}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}
        </motion.div>

        {/* Progression nudges + CTA */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="w-full max-w-sm space-y-3"
        >
          {program.notes && (
            <div className={cn(
              "flex items-start gap-2 p-3 rounded-xl border",
              isVillain
                ? "bg-purple-500/5 border-purple-500/20"
                : "bg-cyan-500/5 border-cyan-500/20"
            )}>
              <TrendingUp className={cn("w-4 h-4 shrink-0 mt-0.5", isVillain ? "text-purple-400" : "text-cyan-400")} />
              <p className={cn("text-xs leading-snug", isVillain ? "text-purple-300/80" : "text-cyan-300/80")}>{program.notes}</p>
            </div>
          )}
          {isFoundation && (
            <div className="flex items-start gap-3 p-3 rounded-xl bg-cyan-500/5 border border-cyan-500/20">
              <ArrowUpRight className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
              <p className="text-xs text-cyan-300/80 leading-snug">
                Foundation feeling solid? The <strong>Blueprint Series</strong> is your next challenge.
              </p>
            </div>
          )}
          {isBlueprint && (
            <div className="flex items-start gap-3 p-3 rounded-xl bg-purple-500/5 border border-purple-500/20">
              <ArrowUpRight className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
              <p className="text-xs text-purple-300/80 leading-snug">
                Blueprint smooth? The <strong>Nemesis Series</strong> (Pro) runs PPL for maximum gains.
              </p>
            </div>
          )}
          <Link href="/" className="block">
            <Button size="lg" className={cn("w-full h-12 font-bold rounded-2xl", btnClass)}>
              Back to HeroSplit
            </Button>
          </Link>
        </motion.div>
      </motion.div>
    );
  }

  // ── Rest Timer ───────────────────────────────────────────────────────────────
  if (phase === "rest") {
    const pct = restRemaining / restDuration;
    return (
      <div className="min-h-screen bg-background bg-halftone flex flex-col">
        <header className="px-4 h-14 flex items-center justify-between border-b border-white/5 fixed top-0 w-full z-10 bg-background/80 backdrop-blur-sm">
          <div className="font-mono text-sm text-muted-foreground tabular-nums">{formatTime(elapsed)}</div>
          <div className="text-sm font-medium">Rest</div>
          <div className="w-16" />
        </header>

        <main className="flex-1 pt-14 flex flex-col items-center justify-center gap-10 px-6">
          {/* Circular countdown */}
          <div className="relative w-48 h-48">
            <svg className="absolute inset-0 w-full h-full -rotate-90" viewBox="0 0 100 100">
              <circle cx="50" cy="50" r="44" fill="none" stroke="currentColor" strokeWidth="4" className="text-white/5" />
              <circle
                cx="50" cy="50" r="44" fill="none"
                stroke={isVillain ? "#a855f7" : "#22d3ee"}
                strokeWidth="4"
                strokeLinecap="round"
                strokeDasharray={`${2 * Math.PI * 44}`}
                strokeDashoffset={`${2 * Math.PI * 44 * (1 - pct)}`}
                className="transition-all duration-1000"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <div className="text-6xl font-poster font-extrabold tabular-nums">{restRemaining}</div>
              <div className="text-xs text-muted-foreground uppercase tracking-widest">seconds</div>
            </div>
          </div>

          {/* What's coming up */}
          <div className="text-center space-y-1">
            <div className="text-xs text-muted-foreground uppercase tracking-widest">Next up</div>
            <div className="font-poster text-2xl font-extrabold uppercase tracking-wide">{currentEx?.name}</div>
            <div className={cn("text-sm font-mono", accentClass)}>
              Set {setIndex + 1} of {totalSets}
            </div>
          </div>

          {/* Preset buttons */}
          <div className="flex gap-2">
            {REST_PRESETS.map((s) => (
              <button
                key={s}
                onClick={() => { setRestDuration(s); setRestRemaining(s); }}
                className={cn(
                  "px-3 py-1.5 rounded-full text-xs font-mono border transition-colors",
                  restDuration === s
                    ? isVillain ? "bg-purple-600 border-purple-500 text-white" : "bg-cyan-600 border-cyan-500 text-black"
                    : "border-white/10 text-muted-foreground hover:border-white/30"
                )}
              >
                {s < 60 ? `${s}s` : `${s / 60}m`}
              </button>
            ))}
          </div>

          <Button variant="outline" className="gap-2" onClick={skipRest}>
            <SkipForward className="w-4 h-4" />
            Skip Rest
          </Button>
        </main>
      </div>
    );
  }

  // ── Active Workout ───────────────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-background bg-halftone flex flex-col">
      {/* Header */}
      <header className="px-4 h-14 flex items-center justify-between border-b border-white/5 fixed top-0 w-full z-10 bg-background/80 backdrop-blur-sm">
        <Link href="/">
          <Button variant="ghost" size="icon" className="-ml-2">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <div className="font-mono tabular-nums text-sm flex items-center gap-1.5">
          <Timer className="w-3.5 h-3.5 text-green-500 animate-pulse" />
          {formatTime(elapsed)}
        </div>
        <div className="text-xs text-muted-foreground font-mono">
          {exIndex + 1}/{exercises.length}
        </div>
      </header>

      {/* Progress bar */}
      <div className="fixed top-14 left-0 right-0 h-0.5 bg-white/5 z-10">
        <motion.div
          className={cn("h-full", isVillain ? "bg-purple-500" : "bg-cyan-500")}
          animate={{ width: `${progressPct}%` }}
          transition={{ duration: 0.4 }}
        />
      </div>

      <main className="flex-1 pt-16 pb-40 max-w-lg mx-auto w-full px-4 flex flex-col gap-6 justify-center">
        {/* Exercise card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={`${exIndex}-${setIndex}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-card border border-white/5 rounded-3xl p-6 relative overflow-hidden"
          >
            {/* Big background number */}
            <div className="absolute -right-3 -bottom-8 text-[8rem] font-black text-white/[0.03] select-none pointer-events-none leading-none">
              {setIndex + 1}
            </div>

            <div className="relative z-10 space-y-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className={cn("text-xs font-mono uppercase tracking-widest mb-1", accentClass)}>
                    Set {setIndex + 1} of {totalSets}
                  </div>
                  <h2 className="font-poster text-3xl font-extrabold uppercase tracking-wide leading-[0.95]">
                    {currentEx.name}
                  </h2>
                </div>
                <div className="shrink-0 w-10 h-10 rounded-full bg-white/5 flex items-center justify-center">
                  <Dumbbell className="w-5 h-5 text-muted-foreground" />
                </div>
              </div>

              {/* Target */}
              <div className="flex flex-wrap gap-2">
                {currentEx.reps && (
                  <div className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm font-bold">
                    {currentEx.reps} <span className="text-muted-foreground font-normal text-xs">reps</span>
                  </div>
                )}
                {currentEx.rest && (
                  <div className="px-3 py-1.5 rounded-lg bg-white/5 border border-white/10 text-sm font-bold">
                    {currentEx.rest} <span className="text-muted-foreground font-normal text-xs">rest</span>
                  </div>
                )}
              </div>

              {/* Form cue */}
              {currentEx.notes && (
                <div className="flex items-start gap-2 mt-1 p-2.5 rounded-xl bg-white/[0.03] border border-white/10">
                  <Info className="w-3.5 h-3.5 text-muted-foreground shrink-0 mt-0.5" />
                  <p className="text-xs text-muted-foreground leading-snug">{currentEx.notes}</p>
                </div>
              )}
            </div>
          </motion.div>
        </AnimatePresence>

        {/* Weight + Reps inputs — re-animate on each exercise change */}
        <motion.div
          key={`inputs-${exIndex}`}
          className="grid grid-cols-2 gap-3"
          initial={{ opacity: 0, y: shouldReduce ? 0 : -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.18, ease: "easeOut" }}
        >
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground uppercase tracking-widest">Weight (lbs/kg)</label>
            <Input
              type="number"
              inputMode="decimal"
              placeholder="BW"
              value={weight}
              onChange={(e) => setWeight(e.target.value)}
              className="h-12 text-center text-lg font-bold bg-card border-white/10"
            />
          </div>
          <div className="space-y-1.5">
            <label className="text-xs text-muted-foreground uppercase tracking-widest">Reps</label>
            <Input
              type="number"
              inputMode="numeric"
              placeholder={currentEx?.reps ?? "—"}
              value={reps}
              onChange={(e) => setReps(e.target.value)}
              className="h-12 text-center text-lg font-bold bg-card border-white/10"
            />
          </div>
        </motion.div>

        {/* Previous sets */}
        {setsForCurrent.length > 0 && (
          <div className="space-y-1.5">
            <div className="text-xs text-muted-foreground uppercase tracking-widest">Previous Sets</div>
            <div className="space-y-1">
              {setsForCurrent.map((s, i) => (
                <div key={i} className="flex items-center justify-between px-3 py-2 rounded-lg bg-white/[0.03] border border-white/5 text-sm">
                  <span className="text-muted-foreground">Set {i + 1}</span>
                  <span className="font-mono font-semibold tabular-nums">
                    {s.weight} × {s.reps}
                  </span>
                  <CheckCircle className="w-3.5 h-3.5 text-green-500" />
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      {/* Footer controls */}
      <footer className="fixed bottom-0 w-full px-4 py-4 border-t border-white/5 bg-background/90 backdrop-blur-md z-10">
        <div className="max-w-lg mx-auto space-y-2">
          {/* Walkthrough step 3 — shown once on first active set */}
          <AnimatePresence>
            {walkthroughStep === 2 && (
              <WalkthroughTip
                message="Enter your weight and reps above — then tap here to log the set."
                onDismiss={() => {
                  try { localStorage.setItem("hs_walkthrough_v1", "done"); } catch { /* ignore */ }
                  setWalkthroughStep(99);
                }}
              />
            )}
          </AnimatePresence>

          <div className="flex gap-3">
            {/* Skip exercise */}
            <Button
              variant="outline"
              size="icon"
              className="shrink-0 h-12 w-12"
              onClick={advanceExercise}
              title="Skip exercise"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>

            {/* Complete set */}
            <Button
              size="lg"
              className={cn("flex-1 h-12 font-bold text-base gap-2", btnClass)}
              onClick={completeSet}
            >
              <CheckCircle className="w-5 h-5" />
              {setIndex + 1 < totalSets
                ? `Complete Set ${setIndex + 1}`
                : exIndex + 1 < exercises.length
                ? "Finish & Next Exercise"
                : "Finish Workout"}
            </Button>
          </div>
        </div>
      </footer>
    </div>
  );
}
