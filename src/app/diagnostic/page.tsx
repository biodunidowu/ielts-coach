"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight, Sparkles, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Reveal, CountUp } from "@/components/ui/reveal";
import { SkillRing } from "@/components/ui/ring";
import { READING_SETS, QTYPE_LABEL, isAnswerCorrect } from "@/lib/reading-bank";
import { WRITING_PROMPTS, DIAGNOSTIC_WRITING_PROMPT_ID } from "@/lib/writing-bank";
import { readingBand12, overallBand, BAND_NOTE } from "@/lib/bands";
import { addSession, addWritingSubmission, countWords, saveDiagnostic, type DiagnosticResult } from "@/lib/sessions";
import { getProfile } from "@/lib/storage";
import { cn } from "@/lib/utils";

const SET = READING_SETS[0];
const DIAG_READING = SET.questions.slice(0, 8);
const DIAG_MINUTES = 12;

function fmt(s: number): string {
  return `${String(Math.floor(Math.max(0, s) / 60)).padStart(2, "0")}:${String(Math.max(0, s) % 60).padStart(2, "0")}`;
}

export default function DiagnosticPage() {
  const [step, setStep] = useState<"intro" | "reading" | "writing" | "results">("intro");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(DIAG_MINUTES * 60);
  const [essay, setEssay] = useState("");
  const [writeSecs, setWriteSecs] = useState(0);
  const [evaluating, setEvaluating] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [diag, setDiag] = useState<DiagnosticResult | null>(null);

  const prompt = useMemo(
    () => WRITING_PROMPTS.find((p) => p.id === DIAGNOSTIC_WRITING_PROMPT_ID) ?? WRITING_PROMPTS[0],
    []
  );
  const words = countWords(essay);

  useEffect(() => {
    if (step !== "reading") return;
    const id = setInterval(() => setTimeLeft((x) => (x <= 0 ? 0 : x - 1)), 1000);
    return () => clearInterval(id);
  }, [step]);

  useEffect(() => {
    if (step !== "writing" || diag) return;
    const id = setInterval(() => setWriteSecs((x) => x + 1), 1000);
    return () => clearInterval(id);
  }, [step, diag]);

  function readingCorrect(): number {
    return DIAG_READING.filter((q) => isAnswerCorrect(q, answers[q.id] ?? "")).length;
  }

  async function submitWriting() {
    setError(null);
    if (words < 20) {
      setError("Write at least ~20 words so the estimate is meaningful.");
      return;
    }
    setEvaluating(true);
    try {
      const profile = getProfile();
      const res = await fetch("/api/ai/evaluate-writing", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          taskType: "task2",
          prompt: prompt.prompt,
          essay,
          ieltsType: profile.ieltsType ?? "academic",
          targetBand: profile.targetBand,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Evaluation failed.");

      const correct = readingCorrect();
      const scaled = Math.round((correct / DIAG_READING.length) * 12);
      const readingBand = readingBand12(scaled);
      const writingBand: number = data.overallBand;
      const overall = overallBand([readingBand, writingBand]);

      addSession({
        skill: "reading",
        type: "diagnostic",
        scoreText: `${correct} / ${DIAG_READING.length} correct`,
        estimatedBand: readingBand,
      });
      addSession({
        skill: "writing",
        type: "diagnostic:task2",
        scoreText: `${words} words`,
        estimatedBand: writingBand,
      });
      addWritingSubmission({
        prompt: prompt.prompt,
        promptId: prompt.id,
        taskType: "task2",
        response: essay,
        wordCount: words,
        overallBand: writingBand,
        criteria: data.criteria,
        feedback: data.feedback,
        corrections: data.corrections ?? [],
        nextActions: data.nextActions ?? [],
        source: data.source ?? "ai",
      });
      const saved = saveDiagnostic({
        reading: { correct, total: DIAG_READING.length, band: readingBand },
        writing: { overallBand: writingBand, criteria: data.criteria },
        overall,
      });
      setDiag({ ...saved, writing: { overallBand: writingBand, criteria: data.criteria } });
      setStep("results");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Evaluation failed.");
    } finally {
      setEvaluating(false);
    }
  }

  return (
    <AnimatePresence mode="wait">
      {step === "intro" && (
        <motion.main
          key="intro"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          className="mx-auto max-w-2xl px-4 py-10 sm:px-6"
        >
          <div className="rounded-[32px] bg-ink p-8 text-white sm:p-10">
            <Badge tone="sun" className="inline-flex items-center gap-1.5">
              <Target className="size-3.5" /> Diagnostic — quick baseline
            </Badge>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Find your starting band in 30 minutes
            </h1>
            <div className="mt-4 flex flex-wrap gap-2">
              <Badge tone="lilac">Reading · {DIAG_READING.length}Q · ~{DIAG_MINUTES} min</Badge>
              <Badge tone="peach">Writing · 1 essay</Badge>
            </div>
            <p className="mt-4 font-medium leading-7 text-white/60">
              Shorter than a full exam. Listening & Speaking arrive in Phase 3.
              Results show as estimated practice bands — never official scores.
            </p>
            <div className="mt-6 flex gap-2.5">
              <Button variant="sun" onClick={() => setStep("reading")}>
                Start diagnostic <ArrowRight />
              </Button>
              <Link href="/dashboard">
                <Button variant="ghost" className="text-white/70 hover:text-white">Back</Button>
              </Link>
            </div>
          </div>
        </motion.main>
      )}

      {step === "reading" && (
        <motion.main
          key="reading"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          className="mx-auto max-w-6xl px-4 py-6 sm:px-6"
        >
          <div className="sticky top-16 z-30 flex items-center justify-between gap-2 rounded-full border border-ink/10 bg-white/90 py-2 pl-5 pr-2 backdrop-blur-md">
            <h1 className="min-w-0 flex-1 truncate text-[15px] font-extrabold">Diagnostic · Reading ({DIAG_READING.length})</h1>
            <div className="flex shrink-0 items-center gap-2">
              <Badge tone={timeLeft <= 120 ? "rose" : "default"} className={timeLeft <= 120 ? "animate-timer-low" : ""}>
                {fmt(timeLeft)}
              </Badge>
              <Button size="sm" onClick={() => setStep("writing")}>Continue <ArrowRight /></Button>
            </div>
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-2">
            <Card className="h-fit lg:sticky lg:top-32 lg:max-h-[72vh] lg:overflow-auto nice-scroll">
              <CardContent className="space-y-3 p-6 text-[15px] leading-7 text-ink/75">
                {SET.passage.map((p) => (
                  <p key={p.slice(0, 20)}>{p}</p>
                ))}
              </CardContent>
            </Card>
            <div className="space-y-3">
              {DIAG_READING.map((q, i) => (
                <div key={q.id} className="rounded-[24px] border-2 border-ink/10 bg-white p-5">
                  <p className="text-xs font-extrabold uppercase tracking-widest text-brand">
                    Q{i + 1} · {QTYPE_LABEL[q.type]}
                  </p>
                  <p className="mt-1.5 font-bold leading-6">{q.prompt}</p>
                  <div className="mt-3">
                    {q.type === "sentence-completion" ? (
                      <input
                        value={answers[q.id] ?? ""}
                        onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                        className="w-full rounded-2xl border-2 border-ink/10 bg-paper px-4 py-2.5 text-sm font-semibold outline-none focus:border-brand"
                        placeholder="Type your answer…"
                      />
                    ) : (
                      <div className="grid gap-2">
                        {q.options!.map((opt) => (
                          <label
                            key={opt}
                            className={cn(
                              "cursor-pointer rounded-2xl border-2 px-4 py-2.5 text-sm font-semibold",
                              answers[q.id] === opt ? "border-ink bg-lilac" : "border-ink/10"
                            )}
                          >
                            <input
                              type="radio"
                              name={q.id}
                              className="mr-2 accent-[#4f3df9]"
                              checked={answers[q.id] === opt}
                              onChange={() => setAnswers((a) => ({ ...a, [q.id]: opt }))}
                            />
                            {opt}
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}
              <Button size="full" onClick={() => setStep("writing")}>
                Continue to Writing <ArrowRight />
              </Button>
            </div>
          </div>
        </motion.main>
      )}

      {step === "writing" && (
        <motion.main
          key="writing"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -16 }}
          className="mx-auto max-w-6xl px-4 py-6 sm:px-6"
        >
          <div className="sticky top-16 z-30 flex flex-wrap items-center justify-between gap-2 rounded-full border border-ink/10 bg-white/90 py-2 pl-5 pr-2 backdrop-blur-md">
            <h1 className="min-w-0 flex-1 truncate text-[15px] font-extrabold">Diagnostic · Writing Task 2</h1>
            <Badge tone="sun">{words} words · {fmt(writeSecs)}</Badge>
          </div>
          <div className="mt-4 grid gap-4 lg:grid-cols-[340px_1fr]">
            <Card className="h-fit bg-sky/50">
              <CardContent className="p-6 text-sm font-medium leading-7 text-ink/75">{prompt.prompt}</CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 sm:p-5">
                <textarea
                  value={essay}
                  onChange={(e) => setEssay(e.target.value)}
                  rows={20}
                  placeholder="Write at least 150+ words (250 for a real Task 2)…"
                  className="w-full rounded-3xl border-2 border-ink/10 bg-paper p-5 text-base leading-8 outline-none focus:border-brand md:text-[15px]"
                />
                {error && <p className="mt-2 text-sm font-bold text-red-600">{error}</p>}
                <div className="mt-3 flex justify-end">
                  <Button disabled={evaluating} onClick={submitWriting}>
                    {evaluating ? "Evaluating…" : "Submit diagnostic"} <ArrowRight />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </motion.main>
      )}

      {step === "results" && (
        <motion.main
          key="results"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-auto max-w-3xl px-4 py-10 sm:px-6"
        >
          {!diag ? (
            <p className="text-sm font-semibold text-ink/50">Scoring…</p>
          ) : (
            <>
              <Reveal>
                <div className="rounded-[32px] bg-ink p-8 text-white sm:p-10">
                  <p className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-widest text-white/50">
                    <Sparkles className="size-4" /> Your current estimate
                  </p>
                  <div className="mt-4 flex items-center gap-5">
                    <SkillRing value={diag.overall} bar="var(--sun)" track="rgba(255,255,255,0.15)" size={140}>
                      <span className="text-4xl font-extrabold">
                        <CountUp value={diag.overall ?? 0} decimals={1} />
                      </span>
                    </SkillRing>
                    <div className="grid flex-1 grid-cols-2 gap-2">
                      {[
                        { l: "Listening", v: null, bg: "bg-white/10" },
                        { l: "Reading", v: diag.reading?.band ?? null, bg: "bg-mint text-ink" },
                        { l: "Writing", v: diag.writing?.overallBand ?? null, bg: "bg-peach text-ink" },
                        { l: "Speaking", v: null, bg: "bg-white/10" },
                      ].map((s) => (
                        <div key={s.l} className={`rounded-2xl p-3 text-center ${s.bg}`}>
                          <p className="text-xl font-extrabold">{s.v !== null ? s.v.toFixed(1) : "—"}</p>
                          <p className="text-[11px] font-bold opacity-60">{s.l}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                  <p className="mt-4 text-xs font-semibold text-white/50">{BAND_NOTE}</p>
                </div>
              </Reveal>
              <div className="mt-4 flex flex-wrap gap-2.5">
                <Link href="/dashboard">
                  <Button>Go to dashboard <ArrowRight /></Button>
                </Link>
                <Link href="/reading">
                  <Button variant="outline">Reading practice</Button>
                </Link>
                <Link href="/writing">
                  <Button variant="ghost">Writing practice <ArrowRight /></Button>
                </Link>
              </div>
            </>
          )}
        </motion.main>
      )}
    </AnimatePresence>
  );
}
