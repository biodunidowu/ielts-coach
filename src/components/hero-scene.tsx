"use client";

import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowDown, ArrowRight, Flame, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

const RANGES = ["4W", "8W", "12W", "All"] as const;

const DATA: Record<(typeof RANGES)[number], { band: string; bars: number[] }> = {
  "4W": {
    band: "6.0",
    bars: [22, 26, 24, 30, 28, 34, 32, 38, 36, 42, 40, 46, 44, 50, 48, 54, 52, 58, 56, 60, 58, 62, 60, 64],
  },
  "8W": {
    band: "6.5",
    bars: [30, 34, 38, 36, 42, 46, 44, 50, 54, 52, 58, 62, 60, 66, 64, 70, 68, 72, 70, 74, 72, 76, 74, 78],
  },
  "12W": {
    band: "7.0",
    bars: [38, 42, 46, 50, 48, 54, 58, 56, 62, 66, 64, 70, 74, 72, 78, 80, 78, 82, 80, 84, 82, 86, 84, 88],
  },
  All: {
    band: "7.0",
    bars: [22, 28, 26, 34, 32, 40, 38, 46, 44, 52, 50, 58, 56, 64, 62, 70, 68, 76, 74, 80, 82, 86, 88, 92],
  },
};

// Legend-style hero, rebuilt code-only: dotted topo frame, centered headline,
// floating band card with animated chart, side annotations, mist fade.
export function HeroScene() {
  const [range, setRange] = useState<(typeof RANGES)[number]>("12W");
  const data = DATA[range];

  return (
    <section className="relative overflow-hidden bg-[linear-gradient(180deg,#E3E1FF_0%,#EFEDFB_42%,#F7F6F2_100%)]">
      {/* Sun glow */}
      <div className="pointer-events-none absolute left-1/2 top-10 size-[480px] -translate-x-1/2 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.9)_0%,transparent_65%)]" />
      {/* Dotted topo frame */}
      <div className="pointer-events-none absolute inset-y-0 left-3 border-l border-dotted border-ink/20 sm:left-8" />
      <div className="pointer-events-none absolute inset-y-0 right-3 border-r border-dotted border-ink/20 sm:right-8" />
      <p className="absolute left-5 top-24 hidden font-mono text-[11px] font-bold text-ink/35 sm:block lg:left-12">
        TARGET 7.0
      </p>
      <p className="absolute right-5 top-24 hidden font-mono text-[11px] font-bold text-ink/35 sm:block lg:right-12">
        BASELINE 6.0
      </p>

      <div className="relative mx-auto max-w-6xl px-4 pt-12 sm:px-6 sm:pt-16">
        {/* Announcement pill */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="flex justify-center"
        >
          <Link
            href="/diagnostic"
            className="group inline-flex items-center gap-2 rounded-full border border-ink/10 bg-white/70 py-1.5 pl-4 pr-2 text-[13px] font-bold backdrop-blur transition-colors hover:bg-white"
          >
            <span className="size-1.5 rounded-full bg-brand" />
            Diagnostic is live — find your baseline in 30 min
            <span className="grid size-6 place-items-center rounded-full bg-ink text-white transition-transform group-hover:translate-x-0.5">
              <ArrowRight className="size-3.5" />
            </span>
          </Link>
        </motion.div>

        {/* Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.08 }}
          className="mx-auto mt-6 max-w-3xl text-center text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-7xl"
        >
          Know your band.
          <br />
          <span className="text-brand">Fix your weak spots.</span>
        </motion.h1>
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.16 }}
          className="mt-6 flex flex-col items-center justify-center gap-3 sm:flex-row"
        >
          <Link href="/onboarding">
            <Button size="lg">
              Start for free <ArrowRight />
            </Button>
          </Link>
          <Link href="/dashboard">
            <Button size="lg" variant="outline" className="bg-white/70 backdrop-blur">
              View dashboard
            </Button>
          </Link>
        </motion.div>

        {/* Scene row: annotation | card | chips */}
        <div className="relative mt-10 grid items-end gap-8 lg:grid-cols-[1fr_auto_1fr]">
          {/* Left annotation */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.25 }}
            className="hidden lg:block"
          >
            <p className="max-w-[240px] text-[15px] font-medium leading-7 text-ink/60">
              IELTS Coach is a personal prep loop, built to turn weak spots into bands.
            </p>
            <a
              href="#features"
              className="mt-4 inline-flex items-center gap-2 text-[13px] font-extrabold tracking-widest"
            >
              <span className="grid size-7 place-items-center rounded-full border border-ink/20">
                <ArrowDown className="size-3.5" />
              </span>
              EXPLORE
            </a>
          </motion.div>

          {/* Floating band card */}
          <motion.div
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 mx-auto w-full max-w-[340px]"
          >
            <div className="rounded-[32px] border border-white/60 bg-white/85 p-6 shadow-none backdrop-blur-xl">
              <p className="flex items-center justify-between text-xs font-extrabold text-ink/50">
                <span className="flex items-center gap-1.5">
                  <Sparkles className="size-3.5 text-brand" /> Your band journey
                </span>
                <Badge tone="mint">+0.5</Badge>
              </p>
              <div className="mt-1 flex items-end gap-2">
                <AnimatePresence mode="wait">
                  <motion.p
                    key={data.band}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.25 }}
                    className="text-4xl font-extrabold tracking-tight"
                  >
                    {data.band}
                  </motion.p>
                </AnimatePresence>
                <p className="pb-1 text-xs font-bold text-ink/45">Practice band</p>
              </div>
              {/* Bar chart */}
              <div className="mt-3 flex h-24 items-end gap-[5px]">
                {data.bars.map((h, i) => (
                  <motion.div
                    key={`${range}-${i}`}
                    className="flex-1 rounded-full bg-ink"
                    initial={{ height: "8%" }}
                    animate={{ height: `${h}%` }}
                    transition={{ delay: 0.4 + i * 0.02, duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  />
                ))}
              </div>
              <div className="mt-3 flex justify-center gap-1.5">
                {RANGES.map((r) => (
                  <button
                    key={r}
                    onClick={() => setRange(r)}
                    className={cn(
                      "rounded-full px-3 py-1 text-[11px] font-extrabold transition-colors",
                      range === r ? "bg-ink text-white" : "text-ink/40 hover:text-ink"
                    )}
                  >
                    {r}
                  </button>
                ))}
              </div>
              <div className="mt-3 space-y-2 border-t border-ink/10 pt-3">
                {[
                  { t: "Writing Task 2", s: "6.0 → 7.0", d: "+0.5" },
                  { t: "Reading TFNG", s: "6.5 → 7.0", d: "+0.5" },
                ].map((row) => (
                  <div key={row.t} className="flex items-center justify-between text-[13px]">
                    <span className="font-bold">
                      {row.t} <span className="font-semibold text-ink/45">{row.s}</span>
                    </span>
                    <span className="rounded-full bg-mint px-2.5 py-0.5 text-[11px] font-extrabold">
                      {row.d}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right skill chips */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="hidden flex-wrap justify-end gap-2 lg:flex"
          >
            {[
              { s: "Listening", b: "—", bg: "bg-sky" },
              { s: "Reading", b: "6.5", bg: "bg-mint" },
              { s: "Writing", b: "6.0", bg: "bg-peach" },
              { s: "Speaking", b: "—", bg: "bg-lilac" },
            ].map((c) => (
              <span
                key={c.s}
                className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-2 text-[13px] font-extrabold ${c.bg}`}
              >
                {c.s} · {c.b}
              </span>
            ))}
            <span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-3.5 py-2 text-[13px] font-extrabold text-white">
              <Flame className="size-4 text-sun" /> 12-day streak
            </span>
          </motion.div>
        </div>
      </div>

      {/* Mist fade */}
      <div className="pointer-events-none relative z-20 -mt-10 h-28 bg-gradient-to-t from-paper via-paper/70 to-transparent" />
    </section>
  );
}
