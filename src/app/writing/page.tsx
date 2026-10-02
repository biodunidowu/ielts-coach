"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, CircleCheck, CircleX, PenLine, Pencil, Pin, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Reveal, Stagger, StaggerItem, CountUp } from "@/components/ui/reveal";
import { SkillRing } from "@/components/ui/ring";
import { WRITING_PROMPTS, type WritingPrompt } from "@/lib/writing-bank";
import { BAND_NOTE } from "@/lib/bands";
import { addSession, addWritingSubmission, countWords, type WritingSubmission } from "@/lib/sessions";
import { getProfile } from "@/lib/storage";
import { cn } from "@/lib/utils";

function elapsed(s: number): string {
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

const CRITERIA: Array<{ k: keyof WritingSubmission["criteria"]; label: string; bg: string }> = [
  { k: "taskResponse", label: "Task Response", bg: "bg-lilac" },
  { k: "coherence", label: "Coherence & Cohesion", bg: "bg-sky" },
  { k: "lexical", label: "Lexical Resource", bg: "bg-peach" },
  { k: "grammar", label: "Grammar Range & Accuracy", bg: "bg-rose" },
];

export default function WritingPage() {
  const [taskFilter, setTaskFilter] = useState<"task1" | "task2">("task2");
  const [promptId, setPromptId] = useState(WRITING_PROMPTS[0].id);
  const prompt: WritingPrompt = useMemo(
    () => WRITING_PROMPTS.find((p) => p.id === promptId) ?? WRITING_PROMPTS[0],
    [promptId]
  );
  const [started, setStarted] = useState(false);
  const [essay, setEssay] = useState("");
  const [seconds, setSeconds] = useState(0);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<(Omit<WritingSubmission, "id" | "createdAt" | "promptId" | "prompt" | "taskType" | "response" | "wordCount"> & { note?: string }) | null>(null);
  const [resultSource, setResultSource] = useState<"ai" | "offline-mock" | null>(null);

  const words = countWords(essay);
  const filtered = WRITING_PROMPTS.filter((p) => p.taskType === taskFilter);

  useEffect(() => {
    if (!started || result) return;
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, [started, result]);

  async function submit() {
    setError(null);
    if (words < 20) {
      setError("Write a little more before submitting (at least ~20 words for a useful estimate).");
      return;
    }
    setEvaluating(true);
    try {
      const profile = getProfile();
      const res = await fetch("/api/ai/evaluate-writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskType: prompt.taskType,
          prompt: prompt.prompt,
          essay,
          ieltsType: profile.ieltsType ?? "academic",
          targetBand: profile.targetBand,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Evaluation failed.");
      setResult(data);
      setResultSource(data.source ?? "ai");
      addWritingSubmission({
        prompt: prompt.prompt,
        promptId: prompt.id,
        taskType: prompt.taskType,
        response: essay,
        wordCount: words,
        overallBand: data.overallBand,
        criteria: data.criteria,
        feedback: data.feedback,
        corrections: data.corrections ?? [],
        nextActions: data.nextActions ?? [],
        source: data.source ?? "ai",
      });
      addSession({
        skill: "writing",
        type: `${prompt.taskType}:${prompt.category}`,
        scoreText: `${words} words`,
        estimatedBand: data.overallBand,
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Evaluation failed.");
    } finally {
      setEvaluating(false);
    }
  }

  if (!started) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Reveal>
          <div className="rounded-[32px] bg-peach p-8 sm:p-10">
            <Badge tone="ink" className="inline-flex items-center gap-1.5">
              <PenLine className="size-3.5" /> IELTS-style practice
            </Badge>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">Writing practice</h1>
            <p className="mt-2 font-medium text-ink/60">Pick a task, then write with word count + timer.</p>
            <div className="mt-5 flex gap-2.5">
              {(["task1", "task2"] as const).map((t) => (
                <motion.button
                  key={t}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => {
                    setTaskFilter(t);
                    const first = WRITING_PROMPTS.find((p) => p.taskType === t);
                    if (first) setPromptId(first.id);
                  }}
                  className={cn(
                    "rounded-full px-6 py-2.5 text-sm font-extrabold transition-colors",
                    taskFilter === t ? "bg-ink text-white" : "bg-white text-ink/60 hover:text-ink"
                  )}
                >
                  {t === "task1" ? "Task 1" : "Task 2"}
                </motion.button>
              ))}
            </div>
            <div className="mt-4 grid gap-2.5">
              <AnimatePresence mode="popLayout">
                {filtered.map((p) => (
                  <motion.button
                    layout
                    key={p.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.98 }}
                    onClick={() => setPromptId(p.id)}
                    className={cn(
                      "rounded-3xl border-2 p-4 text-left transition-colors",
                      promptId === p.id ? "border-ink bg-white" : "border-transparent bg-white/60 hover:bg-white"
                    )}
                  >
                    <span className="text-[15px] font-extrabold">{p.category}</span>
                    <span className="block text-sm font-medium text-ink/55">{p.prompt.slice(0, 110)}…</span>
                  </motion.button>
                ))}
              </AnimatePresence>
            </div>
            <div className="mt-6 flex gap-2.5">
              <Button variant="ink" onClick={() => { setStarted(true); setSeconds(0); setResult(null); setEssay(""); }}>
                <PenLine /> Start writing
              </Button>
              <Link href="/dashboard">
                <Button variant="outline" className="bg-white"><ArrowLeft /> Back</Button>
              </Link>
            </div>
          </div>
        </Reveal>
      </main>
    );
  }

  if (result) {
    const r = result;
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Reveal>
          <div className="flex items-center gap-6 rounded-[32px] bg-ink p-8 text-white sm:p-10">
            <SkillRing value={r.overallBand} bar="var(--sun)" track="rgba(255,255,255,0.15)" size={132}>
              <span className="text-4xl font-extrabold"><CountUp value={r.overallBand} decimals={1} /></span>
            </SkillRing>
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-white/50">Writing estimate</p>
              <p className="mt-1 max-w-xs text-sm font-semibold leading-6 text-white/60">
                {resultSource === "ai" ? BAND_NOTE + " · AI-evaluated" : "Offline practice estimate (AI not configured) — not an official IELTS score."}
              </p>
            </div>
          </div>
        </Reveal>
        <Stagger className="mt-4 grid gap-3 sm:grid-cols-2" gap={0.07}>
          {CRITERIA.map((c) => (
            <StaggerItem key={c.k}>
              <div className={`rounded-[24px] p-5 ${c.bg}`}>
                <p className="font-extrabold">
                  {c.label} — {r.criteria[c.k].toFixed(1)}
                </p>
                <p className="mt-1.5 text-sm font-medium leading-6 text-ink/65">{r.feedback[c.k]}</p>
              </div>
            </StaggerItem>
          ))}
        </Stagger>
        <Reveal delay={0.05}>
          <div className="mt-4 rounded-[28px] border-2 border-ink/10 bg-white p-6">
            <p className="flex items-center gap-1.5 font-extrabold">
              <Pencil className="size-4" /> Corrections
            </p>
            <div className="mt-3 space-y-2.5">
              {r.corrections.map((c, i) => (
                <div key={i} className="rounded-2xl bg-paper p-4 text-sm">
                  <p className="flex items-start gap-1.5 font-semibold text-ink/60">
                    <CircleX className="mt-0.5 size-4 shrink-0" /> {c.before}
                  </p>
                  <p className="mt-1 flex items-start gap-1.5 font-bold">
                    <CircleCheck className="mt-0.5 size-4 shrink-0 text-emerald-700" /> {c.after}
                  </p>
                  <p className="mt-1 font-medium text-ink/60">{c.reason}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
        <Reveal delay={0.08}>
          <div className="mt-4 rounded-[28px] bg-sun p-6">
            <p className="flex items-center gap-1.5 font-extrabold">
              <Target className="size-4" /> Focus on these next
            </p>
            <ol className="mt-2 list-decimal pl-5 text-sm font-semibold leading-7">
              {r.nextActions.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ol>
          </div>
        </Reveal>
        <div className="mt-5 flex gap-2.5">
          <Button onClick={() => { setStarted(false); setResult(null); }}>New prompt</Button>
          <Link href="/dashboard">
            <Button variant="outline">Dashboard</Button>
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <div className="sticky top-16 z-30 flex flex-wrap items-center justify-between gap-2 rounded-full border border-ink/10 bg-white/90 py-2 pl-5 pr-2 backdrop-blur-md">
        <h1 className="min-w-0 flex-1 truncate text-[15px] font-extrabold">
          {prompt.taskType === "task1" ? "Task 1" : "Task 2"} · {prompt.category}
        </h1>
        <div className="flex shrink-0 items-center gap-2">
          <Badge tone={words < prompt.minWords ? "sun" : "mint"}>
            {words} words · {elapsed(seconds)}
          </Badge>
          <Button size="sm" disabled={evaluating} onClick={submit}>
            {evaluating ? "Evaluating…" : "Submit essay"} <ArrowRight />
          </Button>
        </div>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-[340px_1fr]">
        <Card className="h-fit bg-lilac/60 lg:sticky lg:top-32">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-sm">
              <Pin className="size-4" /> Prompt (always visible)
            </CardTitle>
          </CardHeader>
          <CardContent className="text-sm font-medium leading-7 text-ink/75">
            {prompt.prompt}
            <p className="mt-3 text-xs font-bold text-ink/50">
              Suggested {prompt.suggestedMinutes} min · min {prompt.minWords} words
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 sm:p-5">
            <textarea
              value={essay}
              onChange={(e) => setEssay(e.target.value)}
              placeholder="Write here… develop each idea with a reason + example."
              rows={22}
              className="w-full resize-y rounded-3xl border-2 border-ink/10 bg-paper p-5 text-base leading-8 outline-none focus:border-brand md:text-[15px]"
            />
            {error && <p className="mt-2 text-sm font-bold text-red-600">{error}</p>}
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <p className="flex items-center gap-1.5 text-xs font-bold text-ink/50">
                {words < prompt.minWords ? (
                  <>{prompt.minWords - words} words below minimum</>
                ) : (
                  <><CircleCheck className="size-3.5 text-emerald-700" /> Minimum reached — keep developing ideas</>
                )}
              </p>
              <Button disabled={evaluating} onClick={submit}>
                {evaluating ? "Evaluating…" : "Submit essay"} <ArrowRight />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
