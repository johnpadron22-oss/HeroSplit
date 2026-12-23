import { inPlayApp } from "@/lib/playApp";
import { motion, useReducedMotion } from "framer-motion";
import { Link } from "wouter";
import { AlertTriangle, ArrowRight, CalendarDays, Clock, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { Workout } from "@/hooks/use-workouts";
import { usePrefetchWorkout } from "@/hooks/use-workouts";
import { CharacterEmblem } from "@/components/CharacterEmblem";
import { decoderFor } from "@/lib/decoders";

interface WorkoutCardProps {
  workout: Workout;
  isLocked?: boolean;
  onUnlock?: () => void;
  experienceLevel?: "beginner" | "intermediate" | "advanced" | "veteran";
}

// Dark text on every accent: white on --villain is only 4.2:1, --background is 4.9:1.
const CTA_CLASS =
  "h-[52px] w-full rounded-xl text-sm font-extrabold uppercase tracking-wide text-background transition-transform active:scale-[0.98]";

const DIFFICULTY_ORDER = ["Beginner", "Intermediate", "Advanced", "Elite Level"];

function isTooAdvanced(difficulty: string, level?: string): boolean {
  if (!level || level === "advanced" || level === "veteran") return false;
  const diffIdx = DIFFICULTY_ORDER.indexOf(difficulty);
  if (level === "beginner") return diffIdx >= 2; // warn on Advanced+
  if (level === "intermediate") return diffIdx >= 3; // warn on Elite only
  return false;
}

// "4-day split" when the description states it, otherwise the exercise count.
function splitLabel({ description, exerciseCount }: Workout): string | null {
  const days = description.match(/\b([1-7])-day\b/i)?.[1] ?? description.match(/\b([1-7])x\/week\b/i)?.[1];
  if (days) return `${days}-day split`;
  return exerciseCount > 0 ? `${exerciseCount} exercises` : null;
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
  const split = splitLabel(workout);
  const decoder = decoderFor(workout.slug);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={shouldReduce ? {} : { y: -4 }}
      transition={{ duration: 0.3 }}
      // Detail 7: pre-fetch the workout program as soon as the user hovers
      onHoverStart={() => !isLocked && prefetch(workout.slug)}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card shadow-lg"
      style={{ borderColor: `hsl(${accent} / 0.35)` }}
    >
      {/* ── Ink emblem panel: flat accent, halftone, one character mark, slanted edge ── */}
      <div
        className="relative h-56 shrink-0 text-background"
        style={{ background: `hsl(${accent})`, clipPath: "polygon(0 0, 100% 0, 100% 80%, 0 100%)" }}
      >
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 opacity-50"
          style={{
            backgroundImage: "radial-gradient(hsl(var(--background)) 2.6px, transparent 3px)",
            backgroundSize: "11px 11px",
            WebkitMaskImage: "linear-gradient(200deg, transparent 45%, #000)",
            maskImage: "linear-gradient(200deg, transparent 45%, #000)",
          }}
        />
        <CharacterEmblem
          slug={workout.slug}
          name={workout.name}
          className="pointer-events-none absolute right-3 top-0 size-[12.5rem]"
        />
        <div className="absolute left-4 top-4 flex flex-col items-start gap-2 text-xs font-bold text-foreground">
          <span className="rounded-lg bg-background px-2.5 py-1.5">{workout.difficulty}</span>
          {isLocked && (
            <span className="inline-flex items-center gap-1.5 rounded-lg bg-background px-2.5 py-1.5">
              <Lock className="h-3 w-3" aria-hidden /> Pro
            </span>
          )}
        </div>
      </div>

      {/* ── Body ── */}
      <div className="flex flex-1 flex-col px-5 pb-5 pt-3">
        {workout.series && (
          <div className="mb-2 text-xs font-semibold text-muted-foreground line-clamp-1">{workout.series}</div>
        )}

        <h3 className="mb-1.5 font-poster text-4xl font-extrabold uppercase leading-[0.92] tracking-wide line-clamp-2">
          {workout.name}
        </h3>

        {decoder && (
          <p className="mb-3 text-xs font-medium italic leading-snug text-muted-foreground line-clamp-1">
            {decoder}
          </p>
        )}

        <div className="mb-4 flex-1">
          <p className="line-clamp-3 text-sm leading-relaxed text-muted-foreground">{workout.description}</p>
        </div>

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
          {split && (
            <span className="flex items-center gap-1.5 tabular-nums">
              <CalendarDays className="h-3.5 w-3.5" />
              {split}
            </span>
          )}
        </div>

        {/* CTA — Detail 13: min 44px tap target for gym use */}
        {isLocked && inPlayApp ? (
          <p className="flex h-[52px] w-full items-center justify-center rounded-xl border border-white/10 text-sm font-extrabold uppercase tracking-wide text-muted-foreground">
            Pro workout
          </p>
        ) : isLocked ? (
          <Button
            onClick={onUnlock}
            className={CTA_CLASS}
            style={{ background: `hsl(${accent})` }}
          >
            Unlock Pro
          </Button>
        ) : (
          <Link href={`/workout/${workout.slug}`} className="w-full">
            <Button
              className={CTA_CLASS}
              style={{ background: `hsl(${accent})` }}
            >
              Start Workout <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        )}
      </div>
    </motion.div>
  );
}
