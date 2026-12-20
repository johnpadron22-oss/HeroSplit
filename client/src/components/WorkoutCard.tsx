import { inPlayApp } from "@/lib/playApp";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "wouter";
import { AlertTriangle, ArrowRight, Activity, Clock, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Workout } from "@/hooks/use-workouts";
import { usePrefetchWorkout } from "@/hooks/use-workouts";
import { cn } from "@/lib/utils";

interface WorkoutCardProps {
  workout: Workout;
  isLocked?: boolean;
  onUnlock?: () => void;
  experienceLevel?: "beginner" | "intermediate" | "advanced" | "veteran";
}

const DIFFICULTY_ORDER = ["Beginner", "Intermediate", "Advanced", "Elite Level"];

function isTooAdvanced(difficulty: string, level?: string): boolean {
  if (!level || level === "advanced" || level === "veteran") return false;
  const diffIdx = DIFFICULTY_ORDER.indexOf(difficulty);
  if (level === "beginner") return diffIdx >= 2; // warn on Advanced+
  if (level === "intermediate") return diffIdx >= 3; // warn on Elite only
  return false;
}

export function WorkoutCard({ workout, isLocked = false, onUnlock, experienceLevel }: WorkoutCardProps) {
  const isVillain = workout.type === "villain" || workout.type === "anime";
  const showWarning = isTooAdvanced(workout.difficulty, experienceLevel);
  const prefetch = usePrefetchWorkout();
  // Detail 11: interruptible animations — respect reduced-motion preference
  const shouldReduce = useReducedMotion();

  // One accent per card = the tier (DESIGN 2+1). Gold is reserved as a state
  // color = the tier, EXCEPT when the workout is too advanced for this user —
  // then the whole card shifts to gold as an "elite / caution" signal. Tokens only.
  const accent = showWarning ? "var(--gold)" : isVillain ? "var(--villain)" : "var(--hero)";
  // Gold and cyan are light accents → dark button text; purple → white.
  const ctaText = isVillain && !showWarning ? "text-white" : "text-background";
  const monogram = workout.name.trim().charAt(0).toUpperCase();
  // Eyebrow: series + equipment, quietly.
  const eyebrow = [workout.series, workout.equipment].filter(Boolean).join(" · ");

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={shouldReduce ? {} : { y: -4 }}
      transition={{ duration: 0.3 }}
      // Detail 7: pre-fetch the workout program as soon as the user hovers
      onHoverStart={() => !isLocked && prefetch(workout.slug)}
      className="group relative flex flex-col overflow-hidden rounded-[26px] bg-card transition-shadow"
      style={{
        border: `1px solid hsl(${accent} / 0.22)`,
        boxShadow: `inset 0 1px 0 hsl(${accent} / 0.06), 0 26px 54px -30px hsl(${accent} / 0.35)`,
      }}
    >
      {/* ── Art header: accent glow + halftone + ghosted monogram (stands in for character art) ── */}
      <div className="relative flex h-44 items-end overflow-hidden p-4">
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: `radial-gradient(120% 95% at 85% 0%, hsl(${accent} / 0.5), transparent 60%)` }}
        />
        <div
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            backgroundImage: "radial-gradient(hsl(var(--background) / 0.85) 1.5px, transparent 1.6px)",
            backgroundSize: "9px 9px",
            WebkitMaskImage: "radial-gradient(120% 95% at 85% 0%, #000, transparent 65%)",
            maskImage: "radial-gradient(120% 95% at 85% 0%, #000, transparent 65%)",
          }}
        />
        {/* Giant ghosted archetype monogram */}
        <span
          aria-hidden
          className="pointer-events-none absolute -right-2 -top-7 select-none font-poster font-extrabold leading-none text-foreground/[0.06]"
          style={{ fontSize: "160px", letterSpacing: "-0.04em" }}
        >
          {monogram}
        </span>
        {/* Avatar emoji */}
        {workout.avatarEmoji && (
          <span className="pointer-events-none absolute right-5 top-5 select-none text-5xl drop-shadow-[0_8px_20px_rgba(0,0,0,0.5)]">
            {workout.avatarEmoji}
          </span>
        )}
        {/* Pro lock chip */}
        {isLocked && (
          <span className="absolute right-4 top-4 z-[2] inline-flex items-center gap-1 rounded-full bg-background/70 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-foreground backdrop-blur-sm">
            <Lock className="h-3 w-3" /> Pro
          </span>
        )}
        {/* Difficulty tag — follows the card accent (gold when too advanced) */}
        <span
          className="relative z-[2] rounded-lg px-2.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wider"
          style={{ color: `hsl(${accent})`, background: `hsl(${accent} / 0.16)`, border: `1px solid hsl(${accent} / 0.45)` }}
        >
          {workout.difficulty}
        </span>
      </div>

      {/* ── Body ── */}
      <div className="flex flex-1 flex-col px-5 pb-5 pt-4">
        {eyebrow && (
          <div className="mb-2 text-[10.5px] font-bold uppercase tracking-[0.18em] text-muted-foreground line-clamp-1">
            {eyebrow}
          </div>
        )}

        <h3 className="mb-3 font-poster text-[2rem] font-extrabold uppercase leading-[0.92] tracking-wide line-clamp-2">
          {workout.name}
        </h3>

        <p className="mb-4 line-clamp-2 flex-1 text-sm leading-relaxed text-muted-foreground">
          {workout.description}
        </p>

        {/* Beginner warning */}
        {showWarning && (
          <div
            className="mb-4 flex items-start gap-2 rounded-xl px-3 py-2.5 text-xs leading-snug"
            style={{ color: "hsl(var(--gold))", background: "hsl(var(--gold) / 0.07)", border: "1px solid hsl(var(--gold) / 0.25)" }}
          >
            <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
            <span>Built for experienced lifters — consider starting with an Intermediate workout.</span>
          </div>
        )}

        {/* Meta */}
        <div className="mb-5 flex items-center gap-5 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5 tabular-nums">
            <Clock className="h-3.5 w-3.5" />
            {workout.estDuration || "30–45"} min
          </span>
          <span className="flex items-center gap-1.5 tabular-nums">
            <Activity className="h-3.5 w-3.5" />
            {workout.exerciseCount || 5} exercises
          </span>
        </div>

        {/* CTA — Detail 13: min 44px tap target for gym use */}
        {isLocked && inPlayApp ? (
          <p className="flex h-[52px] w-full items-center justify-center rounded-xl border border-white/10 text-sm font-extrabold uppercase tracking-wide text-muted-foreground">
            Pro workout
          </p>
        ) : isLocked ? (
          <Button
            onClick={onUnlock}
            className={cn(
              "h-[52px] w-full rounded-xl text-sm font-extrabold uppercase tracking-wide transition-transform active:scale-[0.98]",
              ctaText
            )}
            style={{ background: `hsl(${accent})`, boxShadow: `0 10px 24px -12px hsl(${accent} / 0.7)` }}
          >
            Unlock Pro
          </Button>
        ) : (
          <Link href={`/workout/${workout.slug}`} className="w-full">
            <Button
              className={cn(
                "h-[52px] w-full rounded-xl text-sm font-extrabold uppercase tracking-wide transition-transform active:scale-[0.98]",
                ctaText
              )}
              style={{ background: `hsl(${accent})`, boxShadow: `0 10px 24px -12px hsl(${accent} / 0.7)` }}
            >
              Start Workout <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        )}
      </div>
    </motion.div>
  );
}
