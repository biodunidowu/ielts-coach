"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, ArrowUpRight, BookOpen, Flame, Headphones, Lock, Mic, PenLine, Sparkles, Target, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Reveal, Stagger, StaggerItem, CountUp } from "@/components/ui/reveal";
import { SkillRing } from "@/components/ui/ring";
import { EmptyPracticeArt } from "@/components/empty-art";
import { SKILLS, SKILL_LABELS, daysUntilExam, type UserProfile } from "@/lib/ielts";
import { clearProfile, getProfile } from "@/lib/storage";
import {
  getSessions,
  getOverallEstimate,
  getSkillEstimates,
  recommendNext,
  type PracticeSession,
} from "@/lib/sessions";

const SKILL_TONES: Record<string, { bg: string; bar: string }> = {
  listening: { bg: "bg-sky", bar: "#2f7de1" },
  reading: { bg: "bg-mint", bar: "#1d9e62" },
  writing: { bg: "bg-peach", bar: "#e07b2e" },
  speaking: { bg: "bg-lilac", bar: "var(--brand)" },
};

const HERO_ICONS = [Target, Flame, Trophy, BookOpen, PenLine];

export default function DashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [sessions, setSessions] = useState<PracticeSession[]>([]);
  const [estimates, setEstimates] = useState<Record<string, number | null> | null>(null);
  const [overall, setOverall] = useState<number | null>(null);
  const [iconIdx, setIconIdx] = useState(0);

  useEffect(() => {
    const t = setTimeout(() => {
      const p = getProfile();
      if (!p.onboardingCompleted) {
        router.replace("/onboarding");
        return;
      }
      setProfile(p);
      setSessions(getSessions().slice(0, 5));
      setEstimates(getSkillEstimates());
      setOverall(getOverallEstimate());
    }, 0);
    return () => clearTimeout(t);
  }, [router]);

  useEffect(() => {
    const id = setInterval(() => setIconIdx((i) => (i + 1) % HERO_ICONS.length), 2400);
    return () => clearInterval(id);
  }, []);

  if (!profile) {
    return (
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <p className="text-sm font-semibold text-ink/50">Loading your profile…</p>
      </main>
    );
  }

  const days = daysUntilExam(profile.examDate);
  const rec = recommendNext();

  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      {/* Greeting row */}
      <Reveal>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="flex items-center gap-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Hey, let&apos;s train.
              <span className="grid size-11 shrink-0 place-items-center overflow-hidden rounded-2xl bg-brand text-white">
                <AnimatePresence mode="wait">
                  <motion.span
                    key={iconIdx}
                    initial={{ y: 16, opacity: 0, rotate: -40 }}
                    animate={{ y: 0, opacity: 1, rotate: 0 }}
                    exit={{ y: -16, opacity: 0, rotate: 40 }}
                    transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
                    className="grid place-items-center"
                  >
                    {(() => {
                      const HeroIcon = HERO_ICONS[iconIdx];
                      return <HeroIcon className="size-5.5" />;
                    })()}
                  </motion.span>
                </AnimatePresence>
              </span>
            </h1>
            <p className="mt-1.5 text-sm font-semibold text-ink/50">
              {profile.ieltsType === "academic" ? "Academic" : "General Training"}
              {days !== null && days >= 0 && ` · ${days} days until exam`}
            </p>
          </div>
          <Badge tone="sun" className="text-[13px]">
            <Flame className="size-3.5" /> {days !== null && days >= 0 ? `${days} days left` : "Exam date set"}
          </Badge>
        </div>
      </Reveal>

      {/* Band hero */}
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <Reveal delay={0.05} className="h-full">
          <div className="flex h-full items-center justify-between rounded-[32px] bg-ink p-8 text-white">
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-white/50">
                Target band
              </p>
              <p className="mt-1 text-6xl font-extrabold tracking-tight">
                {profile.targetBand !== null ? (
                  <CountUp value={profile.targetBand} decimals={1} />
                ) : (
                  "—"
                )}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm font-bold uppercase tracking-widest text-white/50">
                Current estimate
              </p>
              <p className="mt-1 text-6xl font-extrabold tracking-tight text-sun">
                {overall !== null ? <CountUp value={overall} decimals={1} /> : "—"}
              </p>
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.12} className="h-full">
          <div className="flex h-full flex-col justify-between rounded-[32px] bg-brand p-8 text-white">
            <div>
              <p className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-widest text-white/60">
                <Sparkles className="size-4" /> Today&apos;s focus
              </p>
              {rec ? (
                <p className="mt-2 text-2xl font-extrabold leading-snug tracking-tight">
                  {rec.title}
                </p>
              ) : (
                <p className="mt-2 text-2xl font-extrabold leading-snug tracking-tight">
                  Take your diagnostic
                </p>
              )}
              <p className="mt-2 max-w-md font-medium leading-7 text-white/75">
                {rec
                  ? `${rec.reason} Practice for ${rec.minutes} minutes.`
                  : `One quick baseline, then we pick your weakest area and close the gap to ${profile.targetBand?.toFixed(1)}.`}
              </p>
            </div>
            <Link href={rec ? rec.href : "/diagnostic"} className="mt-5">
              <Button variant="sun">
                {rec ? "Start practice" : "Take diagnostic"} <ArrowRight />
              </Button>
            </Link>
          </div>
        </Reveal>
      </div>

      {/* Skill rings */}
      <Stagger className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-4" gap={0.08}>
        {SKILLS.map((s) => {
          const v = estimates?.[s] ?? null;
          const tone = SKILL_TONES[s];
          return (
            <StaggerItem key={s}>
              <div className={`rounded-[32px] p-6 text-center ${tone.bg}`}>
                <SkillRing value={v} bar={v === null ? "rgba(20,19,26,0.15)" : tone.bar} size={124}>
                  <span className="text-3xl font-extrabold tracking-tight">
                    {v !== null ? v.toFixed(1) : "—"}
                  </span>
                </SkillRing>
                <p className="mt-3 font-extrabold">{SKILL_LABELS[s]}</p>
                <p className="text-xs font-bold text-ink/50">
                  Target {profile.targetBand?.toFixed(1) ?? "—"} ·{" "}
                  {v !== null ? "practice band" : "no data yet"}
                </p>
                <Link
                  href={s === "reading" ? "/reading" : s === "writing" ? "/writing" : s === "listening" ? "/listening" : "/diagnostic"}
                  className="mt-3 inline-flex items-center gap-1 rounded-full bg-white px-4 py-2 text-xs font-extrabold transition-transform hover:scale-105 active:scale-95"
                >
                  Practice <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
            </StaggerItem>
          );
        })}
      </Stagger>

      <div className="mt-5 grid gap-5 md:grid-cols-2">
        <Reveal delay={0.05} className="h-full">
          <Card className="h-full">
            <CardHeader>
              <CardTitle>Recent practice</CardTitle>
              <CardDescription>Latest sessions across skills.</CardDescription>
            </CardHeader>
            <CardContent className="text-sm font-semibold text-ink/70">
              {sessions.length === 0 ? (
                <div className="flex flex-col items-center py-4 text-center">
                  <EmptyPracticeArt className="h-36 w-auto" />
                  <p className="mt-2 font-extrabold text-ink">No sessions yet</p>
                  <p className="mt-1 max-w-[240px] text-[13px] font-medium leading-6 text-ink/50">
                    Your Reading and Writing results will appear here.
                  </p>
                </div>
              ) : (
                <div className="divide-y divide-ink/5">
                  {sessions.map((s) => (
                    <div key={s.id} className="flex items-center justify-between py-2.5">
                      <span>
                        {SKILL_LABELS[s.skill]} · {s.type}
                      </span>
                      <span className="rounded-full bg-lilac px-3 py-1 text-xs font-extrabold">
                        {s.estimatedBand.toFixed(1)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </Reveal>
        <Reveal delay={0.12} className="h-full">
          <Card className="h-full bg-sun/40">
            <CardHeader>
              <CardTitle>Keep the streak</CardTitle>
              <CardDescription>Listening, Reading and Writing are live. Speaking is next.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-2.5 text-sm font-bold">
              <Link
                href="/reading"
                className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 transition-transform hover:scale-[1.01] active:scale-[0.99]"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-mint">
                  <BookOpen className="size-4" />
                </span>
                Reading practice
                <Badge tone="mint" className="ml-auto">Live</Badge>
              </Link>
              <Link
                href="/writing"
                className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 transition-transform hover:scale-[1.01] active:scale-[0.99]"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-peach">
                  <PenLine className="size-4" />
                </span>
                Writing practice
                <Badge tone="mint" className="ml-auto">Live</Badge>
              </Link>
              <Link
                href="/listening"
                className="flex items-center gap-3 rounded-2xl bg-white px-4 py-3 transition-transform hover:scale-[1.01] active:scale-[0.99]"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-sky">
                  <Headphones className="size-4" />
                </span>
                Listening practice
                <Badge tone="mint" className="ml-auto">Live</Badge>
              </Link>
              {[
                { label: "Speaking practice", Icon: Mic, bg: "bg-lilac" },
              ].map(({ label, Icon, bg }) => (
                <div
                  key={label}
                  className="flex items-center gap-3 rounded-2xl border-2 border-dashed border-ink/10 px-4 py-3 text-ink/40"
                >
                  <span className={`grid size-9 shrink-0 place-items-center rounded-xl ${bg} opacity-60`}>
                    <Icon className="size-4" />
                  </span>
                  {label}
                  <span className="ml-auto flex items-center gap-1.5">
                    <Lock className="size-3.5" />
                    <Badge>Phase 3</Badge>
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </Reveal>
      </div>

      <div className="mt-6 flex items-center justify-between">
        <p className="text-xs font-semibold text-ink/40">
          AI practice estimate — not an official IELTS score.
        </p>
        <button
          onClick={() => {
            clearProfile();
            router.push("/onboarding");
          }}
          className="text-xs font-semibold text-ink/40 underline hover:text-ink"
        >
          Reset profile
        </button>
      </div>
    </main>
  );
}
