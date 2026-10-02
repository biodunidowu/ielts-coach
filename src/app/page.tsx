import Link from "next/link";
import { ArrowRight, ArrowUpRight, Flame, LayoutGrid, Radar, Sparkles, Target, Timer, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Reveal, Stagger, StaggerItem, CountUp } from "@/components/ui/reveal";

export default function Home() {
  return (
    <main className="overflow-hidden">
      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pt-14 sm:px-6 sm:pt-20">
        <Reveal>
          <Badge tone="lilac" className="inline-flex items-center gap-1.5 text-[13px]">
            <Sparkles className="size-3.5" /> Personal IELTS coach — not a question bank
          </Badge>
        </Reveal>
        <Reveal delay={0.08}>
          <h1 className="mt-5 max-w-3xl text-5xl font-extrabold leading-[1.02] tracking-tight sm:text-7xl">
            Know your band.
            <br />
            Fix your weak spots.
          </h1>
        </Reveal>
        <Reveal delay={0.16}>
          <p className="mt-5 max-w-xl text-lg leading-8 text-ink/60">
            Assess → Practice → Get Feedback → Improve. Five focused minutes a day that
            actually move your score.
          </p>
        </Reveal>
        <Reveal delay={0.24}>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <Link href="/onboarding">
              <Button size="lg">
                Start for free <ArrowRight />
              </Button>
            </Link>
            <Link href="/dashboard">
              <Button size="lg" variant="outline">
                View dashboard
              </Button>
            </Link>
          </div>
        </Reveal>

        {/* Stats — pastel tiles with icon chips */}
        <Stagger className="mt-12 grid gap-4 sm:grid-cols-3" gap={0.1}>
          {[
            { v: 4, suffix: "", label: "IELTS skills tracked", sub: "Listening · Reading · Writing · Speaking", bg: "bg-lilac", tile: "bg-white", Icon: LayoutGrid, decimals: 0 },
            { v: 5, suffix: "-min", label: "daily focus sessions", sub: "One skill. One mission. Daily.", bg: "bg-mint", tile: "bg-white", Icon: Timer, decimals: 0 },
            { v: 9, suffix: ".0", label: "max band within reach", sub: "One step at a time", bg: "bg-peach", tile: "bg-white", Icon: TrendingUp, decimals: 0 },
          ].map((s) => (
            <StaggerItem key={s.label} className="h-full">
              <div className={`h-full rounded-[28px] p-6 transition-transform hover:-translate-y-1 ${s.bg}`}>
                <span className={`grid size-11 place-items-center rounded-2xl ${s.tile}`}>
                  <s.Icon className="size-5" />
                </span>
                <p className="mt-4 text-5xl font-extrabold tracking-tight">
                  <CountUp value={s.v} decimals={s.decimals ?? 0} />
                  {s.suffix}
                </p>
                <p className="mt-1 font-extrabold">{s.label}</p>
                <p className="text-[13px] font-semibold text-ink/50">{s.sub}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
      </section>

      {/* Feature cards — pastel Uxcel panels */}
      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <Stagger className="grid gap-5 md:grid-cols-2" gap={0.12}>
          <StaggerItem className="h-full">
            <div className="h-full rounded-[32px] bg-sun p-8 sm:p-10">
              <div className="flex items-start justify-between">
                <h2 className="max-w-[220px] text-3xl font-extrabold leading-tight tracking-tight">
                  Guided, bite-sized practice
                </h2>
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-white">
                  <ArrowUpRight className="size-5" />
                </span>
              </div>
              <p className="mt-3 max-w-sm font-medium leading-7 text-ink/70">
                Short, interactive sessions make concepts click — so even Task Response
                finally makes sense.
              </p>
              <div className="mt-6 grid grid-cols-3 gap-3">
                {[
                  { t: "Reading", s: "12 questions" },
                  { t: "Writing", s: "AI feedback" },
                  { t: "Speaking", s: "soon" },
                ].map((c) => (
                  <div key={c.t} className="rounded-2xl bg-white p-4 text-center">
                    <p className="text-sm font-extrabold">{c.t}</p>
                    <p className="text-xs font-semibold text-ink/50">{c.s}</p>
                  </div>
                ))}
              </div>
            </div>
          </StaggerItem>
          <StaggerItem className="h-full">
            <div className="h-full rounded-[32px] bg-peach p-8 sm:p-10">
              <div className="flex items-start justify-between">
                <h2 className="max-w-[220px] text-3xl font-extrabold leading-tight tracking-tight">
                  Feedback that forms habits
                </h2>
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-ink text-white">
                  <Flame className="size-5" />
                </span>
              </div>
              <p className="mt-3 max-w-sm font-medium leading-7 text-ink/70">
                Criterion-level Writing scores, mistake patterns, and one clear next
                step. Every single day.
              </p>
              <div className="mt-6 space-y-2.5">
                {[
                  { n: "Task Response", b: "6.0", tone: "bg-white" },
                  { n: "Coherence", b: "6.5", tone: "bg-white" },
                  { n: "Grammar", b: "5.5", tone: "bg-ink text-white" },
                ].map((r) => (
                  <div
                    key={r.n}
                    className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-bold ${r.tone}`}
                  >
                    {r.n}
                    <span className="rounded-full bg-sun px-2.5 py-0.5 text-xs text-ink">{r.b}</span>
                  </div>
                ))}
              </div>
            </div>
          </StaggerItem>
        </Stagger>

        {/* Skill radar strip */}
        <Reveal delay={0.1}>
          <div className="mt-5 rounded-[32px] bg-lilac p-8 sm:p-10">
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <p className="flex items-center gap-2 text-sm font-extrabold uppercase tracking-widest text-ink/50">
                  <Radar className="size-4" /> Skill radar
                </p>
                <h2 className="mt-2 max-w-md text-3xl font-extrabold leading-tight tracking-tight">
                  Measure & identify gaps across all four skills
                </h2>
                <p className="mt-2 max-w-md font-medium leading-7 text-ink/60">
                  One diagnostic draws your band map. The coach turns the lowest point
                  into today&apos;s mission.
                </p>
                <Link href="/diagnostic" className="mt-5 inline-block">
                  <Button variant="ink">
                    <Target /> Take the diagnostic
                  </Button>
                </Link>
              </div>
              <div className="grid w-full max-w-sm grid-cols-2 gap-3">
                {[
                  { s: "Listening", b: "—", tone: "bg-white" },
                  { s: "Reading", b: "—", tone: "bg-white" },
                  { s: "Writing", b: "—", tone: "bg-white" },
                  { s: "Speaking", b: "—", tone: "bg-white" },
                ].map((c) => (
                  <div key={c.s} className={`rounded-2xl p-4 text-center ${c.tone}`}>
                    <p className="text-2xl font-extrabold">{c.b}</p>
                    <p className="text-xs font-bold text-ink/50">{c.s}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </section>

      {/* Dark CTA band */}
      <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6">
        <Reveal>
          <div className="relative overflow-hidden rounded-[32px] bg-ink px-8 py-14 text-center sm:py-16">
            <div className="dot-grid-light pointer-events-none absolute inset-0 opacity-40" />
            <h2 className="relative mx-auto max-w-xl text-3xl font-extrabold leading-tight tracking-tight text-white sm:text-5xl">
              Start training your bands today.
            </h2>
            <Link href="/onboarding" className="relative mt-7 inline-block">
              <Button size="lg" variant="sun">
                Get started for free <ArrowRight />
              </Button>
            </Link>
            <p className="relative mt-4 text-sm font-semibold text-white/50">
              Local-only · your progress stays in this browser
            </p>
          </div>
        </Reveal>
      </section>
    </main>
  );
}
