import { inPlayApp } from "@/lib/playApp";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { InfoCard } from "@/components/ui/info-card";
import { motion } from "framer-motion";
import { ArrowRight, CalendarDays, Clock, Zap, TrendingUp, Flame, Trophy, Lock, ChevronDown } from "lucide-react";
import { MagicLinkModal } from "@/components/MagicLinkModal";
import { cn } from "@/lib/utils";
import { EmblemPanel } from "@/components/CharacterEmblem";
import { HeroSplitWordmark } from "@/components/HeroSplitWordmark";
import { inIosApp } from "@/lib/iosApp";

// The website's Stripe prices must not appear inside either store app.
const hidePrices = inPlayApp || inIosApp;

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0 },
};

const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

// ── App UI preview — mirrors the real app as closely as possible ──────────────
function AppMockup() {
  return (
    <div className="relative mx-auto w-full max-w-[300px] select-none pointer-events-none">
      {/* Subtle drop shadow only — no orb glow */}
      <div className="absolute inset-0 translate-y-4 scale-95 bg-black/40 blur-2xl rounded-[2.5rem]" />

      {/* Phone frame — tight bezels, pill notch */}
      <div className="relative rounded-[2.5rem] border border-white/10 bg-[#0a0a0a] shadow-2xl overflow-hidden">

        {/* Status bar */}
        <div className="flex items-center justify-between px-6 pt-3 pb-1">
          <span className="text-[10px] text-white/50 font-semibold tracking-tight">9:41</span>
          {/* Pill notch */}
          <div className="absolute left-1/2 -translate-x-1/2 top-0 w-20 h-5 bg-[#0a0a0a] rounded-b-2xl" />
          <div className="flex items-center gap-1 text-white/50">
            <svg className="w-2.5 h-2.5" viewBox="0 0 12 12" fill="currentColor">
              <rect x="0" y="3" width="2" height="9" rx="0.5"/><rect x="3.5" y="2" width="2" height="10" rx="0.5"/><rect x="7" y="0.5" width="2" height="11.5" rx="0.5"/><rect x="10.5" y="1" width="1.5" height="11" rx="0.5" fillOpacity="0.3"/>
            </svg>
            <svg className="w-3 h-3" viewBox="0 0 14 10" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M1 4.5C3 2.5 5 1.5 7 1.5s4 1 6 3"/><path d="M3 6.5C4.3 5.2 5.6 4.5 7 4.5s2.7.7 4 2"/><circle cx="7" cy="8.5" r="1" fill="currentColor" stroke="none"/>
            </svg>
            <div className="w-5 h-2.5 rounded-sm border border-white/40 flex items-center px-0.5">
              <div className="h-1.5 w-3.5 rounded-[1px] bg-white/70" />
            </div>
          </div>
        </div>

        {/* App header */}
        <div className="flex items-center justify-between px-4 py-2 border-b border-white/5">
          <div>
            <HeroSplitWordmark height={14} />
          </div>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-white/5 border border-white/10 flex items-center justify-center">
              <span className="text-[10px] font-bold text-white/60">J</span>
            </div>
          </div>
        </div>

        {/* Tab bar */}
        <div className="flex items-center gap-0.5 mx-3 my-2 p-0.5 bg-white/5 rounded-full">
          {[
            { label: "Heroes",   active: true,  color: "bg-foreground text-background" },
            { label: "Anime",    active: false, color: "" },
            { label: "Villains", active: false, color: "" },
            { label: "Progress", active: false, color: "" },
          ].map((t) => (
            <div
              key={t.label}
              className={cn(
                "flex-1 text-center text-[9px] font-bold py-1 rounded-full transition-all",
                t.active ? t.color : "text-white/30"
              )}
            >
              {t.label}
            </div>
          ))}
        </div>

        <div className="px-3 pb-3 space-y-2">
          {/* Section label */}
          <div className="flex items-center justify-between px-0.5">
            <span className="text-sm font-poster font-extrabold uppercase tracking-wide">Hero Workouts</span>
            <span className="text-[8px] font-mono uppercase tracking-widest text-white/30 border border-white/10 px-1.5 py-0.5 rounded">Free</span>
          </div>

          {/* Workout cards — small versions of WorkoutCard, same EmblemPanel */}
          <div className="overflow-hidden rounded-2xl border bg-card" style={{ borderColor: "hsl(var(--hero) / 0.35)" }}>
            <EmblemPanel slug="night-acrobat" name="Night Acrobat" accent="var(--hero)" className="h-28" emblemClassName="right-2 size-[6.25rem]">
              <span className="absolute left-2.5 top-2.5 rounded-md bg-background px-1.5 py-1 text-[8px] font-bold text-foreground">Intermediate</span>
            </EmblemPanel>
            <div className="px-3 pb-3 pt-0.5">
              <div className="font-poster text-xl font-extrabold uppercase leading-none tracking-wide">Night Acrobat</div>
              <div className="mt-1.5 flex items-center gap-3 text-[9px] text-muted-foreground">
                <span className="flex items-center gap-1"><Clock className="h-2.5 w-2.5" />55-70 min</span>
                <span className="flex items-center gap-1"><CalendarDays className="h-2.5 w-2.5" />4-day split</span>
              </div>
              <div className="mt-2.5 flex h-7 items-center justify-center gap-1.5 rounded-lg bg-hero text-[9px] font-extrabold uppercase tracking-wide text-background">
                Start Workout <ArrowRight className="h-2.5 w-2.5" />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            {[
              { slug: "solar-sentinel",  name: "Solar Sentinel",  accent: "var(--hero)",    split: "3-day split", pro: false },
              { slug: "banished-prince", name: "Banished Prince", accent: "var(--villain)", split: "4-day split", pro: true },
            ].map((w) => (
              <div key={w.slug} className="overflow-hidden rounded-xl border bg-card" style={{ borderColor: `hsl(${w.accent} / 0.35)` }}>
                <EmblemPanel slug={w.slug} name={w.name} accent={w.accent} className="h-20" emblemClassName="right-1 size-[4.5rem]">
                  {w.pro && (
                    <span className="absolute left-1.5 top-1.5 inline-flex items-center gap-0.5 rounded bg-background px-1 py-0.5 text-[8px] font-bold text-foreground">
                      <Lock className="h-2 w-2" /> Pro
                    </span>
                  )}
                </EmblemPanel>
                <div className="px-2 pb-2">
                  <div className="truncate font-poster text-sm font-extrabold uppercase leading-none tracking-wide">{w.name}</div>
                  <div className="mt-1 text-[8px] text-muted-foreground">{w.split}</div>
                </div>
              </div>
            ))}
          </div>

          {/* Loot drop — compact */}
          <div className="flex items-center gap-2.5 p-2.5 rounded-xl border border-yellow-500/30 bg-yellow-500/[0.06]">
            <div className="w-9 h-9 rounded-xl bg-yellow-500/10 border border-yellow-500/20 flex items-center justify-center text-base shrink-0">⚡</div>
            <div className="flex-1 min-w-0">
              <div className="text-[8px] font-bold uppercase tracking-widest text-yellow-300/50">Loot Drop Earned</div>
              <div className="text-[11px] font-black text-white">Lightning Gauntlet</div>
              <div className="text-[8px] text-yellow-400 font-semibold">Legendary · +50 STR</div>
            </div>
          </div>
        </div>

        {/* Home indicator */}
        <div className="flex justify-center pb-2 pt-1">
          <div className="w-24 h-1 rounded-full bg-white/20" />
        </div>
      </div>
    </div>
  );
}

// ── Main ──────────────────────────────────────────────────────────────────────
export default function Landing() {
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [billingPlan, setBillingPlan] = useState<"annual" | "monthly">("annual");

  return (
    <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
      {showAuthModal && <MagicLinkModal onClose={() => setShowAuthModal(false)} />}

      {/* ── Subtle top vignette — not orbs, just a hint of depth ── */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
        <div className="absolute top-0 left-0 right-0 h-[40vh] bg-gradient-to-b from-cyan-950/20 to-transparent" />
      </div>

      {/* ══════════════════════════════════════════════
          NAV
      ══════════════════════════════════════════════ */}
      <nav className="sticky top-0 z-50 w-full border-b border-white/5 bg-background/80 backdrop-blur-xl">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <HeroSplitWordmark height={22} />
          <div className="flex items-center gap-3">
            {!hidePrices && <a href="#pricing" className="hidden md:block text-sm text-muted-foreground hover:text-foreground transition-colors">Pricing</a>}
            <Button
              size="sm"
              className="rounded-full px-5 bg-white text-black hover:bg-gray-200 font-semibold"
              onClick={() => setShowAuthModal(true)}
            >
              Start Free
            </Button>
          </div>
        </div>
      </nav>

      {/* ══════════════════════════════════════════════
          HERO
      ══════════════════════════════════════════════ */}
      <section className="max-w-6xl mx-auto px-6 pt-14 pb-16">
        <div className="grid md:grid-cols-2 gap-16 items-center">
          {/* Left: copy */}
          <motion.div
            variants={stagger}
            initial="hidden"
            animate="visible"
            className="text-left"
          >
            <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10 mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-pulse" />
              <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">The Fitness RPG</span>
            </motion.div>

            <motion.h1 variants={fadeUp} className="font-poster text-6xl md:text-7xl font-extrabold uppercase tracking-wide leading-[0.9] mb-6">
              Train Like Your<br />
              <span className="text-hero">
                Favorite Hero
              </span>
            </motion.h1>

            <motion.p variants={fadeUp} className="text-lg text-muted-foreground leading-relaxed mb-8 max-w-md">
              Anime-inspired workout programs with XP ranks, loot drops, and real progressive overload. Beginner to elite, all in one app.
            </motion.p>

            <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-3">
              <Button
                size="lg"
                className="h-13 px-8 rounded-full text-base bg-white text-black hover:bg-gray-100 font-bold shadow-[0_0_30px_rgba(255,255,255,0.15)]"
                onClick={() => setShowAuthModal(true)}
              >
                Start for Free <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
              {!hidePrices && (
                <a href="#pricing">
                  <Button variant="ghost" size="lg" className="h-13 px-8 rounded-full text-base hover:bg-white/5 w-full sm:w-auto">
                    See Plans <ChevronDown className="ml-1 w-4 h-4" />
                  </Button>
                </a>
              )}
            </motion.div>

            {/* Mini stats */}
            <motion.div variants={fadeUp} className="flex flex-wrap gap-x-6 gap-y-2 mt-6">
              {[
                { value: "40", label: "Workouts" },
                { value: "3", label: "Training Tiers" },
                { value: "8", label: "XP Ranks" },
                { value: "Free", label: "To Start" },
              ].map((s) => (
                <div key={s.label}>
                  <span className="text-2xl font-poster font-extrabold text-white tabular-nums">{s.value}</span>
                  <span className="text-sm text-muted-foreground ml-1.5">{s.label}</span>
                </div>
              ))}
            </motion.div>
          </motion.div>

          {/* Right: app mockup */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3, duration: 0.8 }}
            className="hidden md:block"
          >
            <AppMockup />
          </motion.div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          HOW IT WORKS
      ══════════════════════════════════════════════ */}
      <section className="border-t border-white/5 py-14">
        <div className="max-w-5xl mx-auto px-6">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            className="text-center mb-8"
          >
            <motion.p variants={fadeUp} className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">How it works</motion.p>
            <motion.h2 variants={fadeUp} className="font-poster text-4xl md:text-5xl font-extrabold uppercase tracking-wide">Three steps to your first session</motion.h2>
          </motion.div>

          <div className="flex flex-wrap justify-center gap-6">
            {[
              {
                step: "01",
                title: "Choose Your Path",
                desc: "Pick your hero style and sign up with your email. Then train like Night Acrobat, Solar Sentinel, Banished Prince, and more.",
                image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600&auto=format&fit=crop",
                borderColor: "rgba(255,255,255,0.1)",
                effectBgColor: "rgba(255,255,255,0.04)",
                hoverTextColor: "#f5f5f5",
              },
              {
                step: "02",
                title: "Train & Earn XP",
                desc: "Log real weights, reps, and sets. Every completed set earns XP. Watch your rank climb from F to D to C to B to A to S to SS to SSS.",
                image: "https://images.unsplash.com/photo-1517836357463-d25dfeac3438?w=600&auto=format&fit=crop",
                borderColor: "rgba(255,255,255,0.1)",
                effectBgColor: "rgba(255,255,255,0.04)",
                hoverTextColor: "#f5f5f5",
              },
              {
                step: "03",
                title: "Level Up & Loot",
                desc: "Finish a workout and get a loot drop — Common, Rare, Epic, or Legendary. Build your streak. Progress through Foundation, Blueprint, Nemesis.",
                image: "https://images.unsplash.com/photo-1549476464-37392f717541?w=600&auto=format&fit=crop",
                borderColor: "rgba(255,255,255,0.1)",
                effectBgColor: "rgba(255,255,255,0.04)",
                hoverTextColor: "#f5f5f5",
              },
            ].map((item, i) => (
              <motion.div
                key={item.step}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-60px" }}
                transition={{ delay: i * 0.1, duration: 0.5 }}
              >
                <InfoCard
                  image={item.image}
                  title={`${item.step} — ${item.title}`}
                  description={item.desc}
                  width={300}
                  height={358}
                  imageHeight={162}
                  borderColor={item.borderColor}
                  effectBgColor={item.effectBgColor}
                  hoverTextColor={item.hoverTextColor}
                  borderBgColor="#09090b"
                  cardBgColor="#09090b"
                />
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          TRAINING TIERS
      ══════════════════════════════════════════════ */}
      <section className="border-t border-white/5 py-12 bg-white/[0.01]">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-8">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Progressive system</p>
            <h2 className="font-poster text-4xl md:text-5xl font-extrabold uppercase tracking-wide">Built to scale with you</h2>
            <p className="text-muted-foreground mt-3 max-w-md mx-auto">Start where you are. Every tier uses <strong className="text-foreground">double progression</strong> — add reps, then add weight. No guesswork.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            {[
              {
                tier: "Foundation",
                badge: "Free",
                badgeColor: "bg-green-500/20 text-green-300 border-green-500/30",
                borderColor: "border-green-500/20",
                accentColor: "text-green-400",
                sessions: "3× / week",
                time: "40–60 min",
                style: "Full Body A / B / C",
                level: "Beginner",
                perks: ["Machine-based lifts", "Stable movement patterns", "Build technique & confidence"],
                emoji: "🛡️",
              },
              {
                tier: "Blueprint",
                badge: "Free",
                badgeColor: "bg-cyan-500/20 text-cyan-300 border-cyan-500/30",
                borderColor: "border-cyan-500/30",
                accentColor: "text-cyan-400",
                sessions: "4× / week",
                time: "55–75 min",
                style: "Upper / Lower Split",
                level: "Intermediate",
                perks: ["Free weights introduced", "Upper/lower split", "Hypertrophy focus"],
                emoji: "⚔️",
                featured: true,
              },
              {
                tier: "Nemesis",
                badge: "Pro",
                badgeColor: "bg-purple-500/20 text-purple-300 border-purple-500/30",
                borderColor: "border-purple-500/20",
                accentColor: "text-purple-400",
                sessions: "5–6× / week",
                time: "60–90 min",
                style: "Push / Pull / Legs",
                level: "Advanced",
                perks: ["Full PPL + hypertrophy days", "Intensity techniques", "Fatigue & deload planning"],
                emoji: "💀",
              },
            ].map((tier) => (
              <motion.div
                key={tier.tier}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-60px" }}
                className={cn(
                  "p-6 rounded-2xl border bg-card relative",
                  tier.borderColor,
                  tier.featured && "ring-1 ring-cyan-500/30"
                )}
              >
                {tier.featured && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-cyan-500 text-black text-[10px] font-black uppercase tracking-widest px-3 py-1 rounded-full">
                    Most Popular
                  </div>
                )}
                <div className="flex items-start justify-between mb-5">
                  <div>
                    <div className="text-3xl mb-2">{tier.emoji}</div>
                    <div className={cn("font-poster text-xl font-extrabold uppercase tracking-wide", tier.accentColor)}>{tier.tier} Series</div>
                    <div className="text-xs text-muted-foreground">{tier.level}</div>
                  </div>
                  <div className={cn("text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded border", tier.badgeColor)}>
                    {tier.badge}
                  </div>
                </div>

                <div className="flex gap-2 flex-wrap mb-4">
                  <span className="text-[11px] bg-white/5 border border-white/10 px-2 py-1 rounded-full">{tier.sessions}</span>
                  <span className="text-[11px] bg-white/5 border border-white/10 px-2 py-1 rounded-full">{tier.time}</span>
                  <span className="text-[11px] bg-white/5 border border-white/10 px-2 py-1 rounded-full">{tier.style}</span>
                </div>

                <ul className="space-y-2">
                  {tier.perks.map((p) => (
                    <li key={p} className="flex items-center gap-2 text-sm text-muted-foreground">
                      <span className={cn("shrink-0 font-bold text-xs w-3.5 text-center", tier.accentColor)}>—</span>
                      {p}
                    </li>
                  ))}
                </ul>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          FEATURES GRID
      ══════════════════════════════════════════════ */}
      <section className="border-t border-white/5 py-12">
        <div className="max-w-5xl mx-auto px-6">
          <div className="text-center mb-8">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Everything included</p>
            <h2 className="font-poster text-4xl md:text-5xl font-extrabold uppercase tracking-wide">The full system</h2>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              {
                emoji: "🎖️",
                title: "XP Rank System",
                desc: "Earn 25 XP per completed set. Climb 8 ranks — F, D, C, B, A, S, SS, SSS. Your rank reflects your real-world consistency.",
                color: "border-yellow-500/20",
              },
              {
                emoji: "🎁",
                title: "Loot Drops",
                desc: "Finish a workout and receive a randomized loot drop — 4 rarities, hero and villain item pools. Common to Legendary.",
                color: "border-amber-500/20",
              },
              {
                emoji: "🔥",
                title: "Streak Tracking",
                desc: "Build consecutive-day streaks. Your longest streak is permanently recorded on your profile. Miss a day, the counter resets.",
                color: "border-orange-500/20",
              },
              {
                emoji: "📖",
                title: "Workout History",
                desc: "Every session is saved with actual weights, reps, and sets logged per exercise. Full double-progression reference built in.",
                color: "border-blue-500/20",
              },
              {
                emoji: "🦹",
                title: "4 Hero Styles",
                desc: "Powerhouse, Speedster, Warrior, or All-Rounder. Pick the style that fits you and wear it on your profile.",
                color: "border-purple-500/20",
              },
              {
                emoji: "⛩️",
                title: "Anime Arcs",
                desc: "Pro unlocks 16 anime-inspired programs, from Banished Prince to Shadow Hunter. Train like the legends.",
                color: "border-red-500/20",
              },
            ].map((f) => (
              <motion.div
                key={f.title}
                variants={fadeUp}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-40px" }}
                className={cn("p-6 rounded-2xl bg-white/[0.02] border hover:bg-white/[0.04] transition-colors", f.color)}
              >
                <div className="text-3xl mb-3">{f.emoji}</div>
                <h3 className="font-poster font-extrabold uppercase tracking-wide text-base mb-2">{f.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">{f.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════
          PRICING
      ══════════════════════════════════════════════ */}
      {!hidePrices && (
      <section id="pricing" className="border-t border-white/5 py-12 bg-white/[0.01]">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-8">
            <p className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-3">Pricing</p>
            <h2 className="font-poster text-4xl md:text-5xl font-extrabold uppercase tracking-wide">Simple. No tricks.</h2>
            <p className="text-muted-foreground mt-3">Start free. Unlock everything for less than a protein bar a week.</p>

            {/* Toggle */}
            <div className="inline-flex items-center gap-1 mt-6 p-1 rounded-full bg-white/5 border border-white/10">
              {(["annual", "monthly"] as const).map((plan) => (
                <button
                  key={plan}
                  onClick={() => setBillingPlan(plan)}
                  className={cn(
                    "px-5 py-2 rounded-full text-sm font-semibold transition-all",
                    billingPlan === plan
                      ? "bg-white text-black"
                      : "text-muted-foreground hover:text-foreground"
                  )}
                >
                  {plan === "annual" ? "Annual (save 33%)" : "Monthly"}
                </button>
              ))}
            </div>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* Free */}
            <div className="p-8 rounded-2xl border border-white/10 bg-card">
              <div className="mb-6">
                <div className="text-xs font-bold uppercase tracking-widest text-muted-foreground mb-2">Free</div>
                <div className="text-6xl font-poster font-extrabold mb-1 tabular-nums">$0</div>
                <div className="text-sm text-muted-foreground">forever</div>
              </div>
              <Button
                size="lg"
                variant="outline"
                className="w-full h-12 rounded-full font-bold mb-8 border-white/20 hover:bg-white/5"
                onClick={() => setShowAuthModal(true)}
              >
                Start Free
              </Button>
              <ul className="space-y-3">
                {[
                  "4 Hero programs",
                  "Night Acrobat, Agile Climber, Night Detective, Solar Sentinel",
                  "Workout history with sets & weights",
                  "XP rank progression",
                  "Streak & session tracking",
                  "Loot drops",
                ].map((f) => (
                  <li key={f} className="flex items-center gap-3 text-sm">
                    <span className="w-4 shrink-0 text-center text-white/30 font-bold text-xs">—</span>
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            {/* Pro */}
            <div className="p-8 rounded-2xl border border-purple-500/30 bg-gradient-to-b from-purple-950/40 to-card relative overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-2xl rounded-full" />
              <div className="relative">
                <div className="flex items-center justify-between mb-2">
                  <div className="text-xs font-bold uppercase tracking-widest text-purple-300">Pro</div>
                  {billingPlan === "annual" && (
                    <div className="flex items-center gap-1 bg-purple-500/20 text-purple-300 text-[10px] font-bold px-2 py-1 rounded-full border border-purple-500/30">
                      <Zap className="w-2.5 h-2.5" /> BEST VALUE
                    </div>
                  )}
                </div>
                <div className="text-6xl font-poster font-extrabold mb-1 tabular-nums">
                  {billingPlan === "annual" ? "$39.99" : "$4.99"}
                </div>
                <div className="text-sm text-muted-foreground mb-6">
                  {billingPlan === "annual" ? "per year · $3.33/mo" : "per month"}
                </div>
                <Button
                  size="lg"
                  className="w-full h-12 rounded-full font-bold mb-8 bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-900/30"
                  onClick={() => setShowAuthModal(true)}
                >
                  Unlock Pro
                </Button>
                <ul className="space-y-3">
                  {[
                    "Everything in Free",
                    "All 40 programs — 36 more than Free",
                    "11 more Hero programs",
                    "9 Villain Arc programs",
                    "16 Anime Arc programs",
                    "Cancel anytime via billing portal",
                  ].map((f) => (
                    <li key={f} className="flex items-center gap-3 text-sm">
                      <span className="w-4 shrink-0 text-center text-purple-400 font-bold text-xs">—</span>
                      {f}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground mt-6">
            Secured by Stripe · Cancel anytime · No hidden fees
          </p>
        </div>
      </section>
      )}

      {/* ══════════════════════════════════════════════
          FINAL CTA
      ══════════════════════════════════════════════ */}
      <section className="border-t border-white/5 py-16">
        <div className="max-w-2xl mx-auto px-6 text-center">
          <motion.div
            variants={stagger}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
          >
            <motion.div variants={fadeUp} className="text-6xl mb-6">⚔️</motion.div>
            <motion.h2 variants={fadeUp} className="font-poster text-5xl md:text-6xl font-extrabold uppercase tracking-wide mb-4">
              Your next PR is waiting
            </motion.h2>
            <motion.p variants={fadeUp} className="text-lg text-muted-foreground mb-8 max-w-md mx-auto">
              Join free. Pick your hero style. Log your first session today.
            </motion.p>
            <motion.div variants={fadeUp}>
              <Button
                size="lg"
                className="h-14 px-10 rounded-full text-lg bg-white text-black hover:bg-gray-100 font-bold shadow-[0_0_40px_rgba(255,255,255,0.15)] transition-all hover:shadow-[0_0_60px_rgba(255,255,255,0.2)]"
                onClick={() => setShowAuthModal(true)}
              >
                Start Training Free <ArrowRight className="ml-2 w-5 h-5" />
              </Button>
              <p className="mt-4 text-sm text-muted-foreground">Magic Link Sign-In · No credit card required</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/5 py-8">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-4">
          <HeroSplitWordmark height={16} />
          <p className="text-xs text-muted-foreground">© 2026 HeroSplit. Built for those who train.</p>
          <div className="flex gap-4 text-xs text-muted-foreground">
            {!hidePrices && <a href="#pricing" className="hover:text-foreground transition-colors">Pricing</a>}
            <a href="/terms" className="hover:text-foreground transition-colors">Terms</a>
            <a href="/privacy" className="hover:text-foreground transition-colors">Privacy</a>
            <button onClick={() => setShowAuthModal(true)} className="hover:text-foreground transition-colors">Sign In</button>
          </div>
        </div>
      </footer>
    </div>
  );
}
