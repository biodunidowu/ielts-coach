"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowLeft, ArrowRight, BookOpen, CircleCheck, Clock3, Target, Trophy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Reveal, Stagger, StaggerItem, CountUp } from "@/components/ui/reveal";
import { SkillRing } from "@/components/ui/ring";
import { READING_SETS, QTYPE_LABEL, isAnswerCorrect, type ReadingSet } from "@/lib/reading-bank";
import { readingBand12, BAND_NOTE } from "@/lib/bands";
import { addSession } from "@/lib/sessions";
import { cn } from "@/lib/utils";

function formatTime(s: number): string {
  const m = Math.floor(Math.max(0, s) / 60);
  const r = Math.max(0, s) % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

export default function ReadingPage() {
  const set: ReadingSet = READING_SETS[0];
  const [phase, setPhase] = useState<"intro" | "practice" | "results">("intro");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [timeLeft, setTimeLeft] = useState(set.recommendedMinutes * 60);
  const [submitted, setSubmitted] = useState(false);
  const submittedRef = useRef(false);

  const correctCount = useMemo(() => {
    if (phase !== "results") return 0;
    return set.questions.filter((q) => isAnswerCorrect(q, answers[q.id] ?? "")).length;
  }, [phase, answers, set.questions]);

  const band = useMemo(
    () => (phase === "results" ? readingBand12(correctCount) : null),
    [phase, correctCount]
  );

  useEffect(() => {
    if (phase !== "practice") return;
    const id = setInterval(() => {
      setTimeLeft((t) => (t <= 0 ? 0 : t - 1));
    }, 1000);
    return () => clearInterval(id);
  }, [phase]);

  function doSubmit() {
    if (submittedRef.current) return;
    submittedRef.current = true;
    const correct = set.questions.filter((q) => isAnswerCorrect(q, answers[q.id] ?? "")).length;
    addSession({
      skill: "reading",
      type: set.id,
      scoreText: `${correct} / ${set.questions.length} correct`,
      estimatedBand: readingBand12(correct),
    });
    setSubmitted(true);
    setPhase("results");
  }

  useEffect(() => {
    if (phase === "practice" && timeLeft <= 0 && !submittedRef.current) {
      const t = setTimeout(() => doSubmit(), 0);
      return () => clearTimeout(t);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [timeLeft, phase]);

  if (phase === "intro") {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Reveal>
          <div className="rounded-[32px] bg-mint p-8 sm:p-10">
            <Badge tone="ink">IELTS-style practice</Badge>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{set.title}</h1>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone="outline" className="bg-white">{set.questions.length} questions</Badge>
              <Badge tone="outline" className="bg-white">{set.difficulty}</Badge>
              <Badge tone="outline" className="bg-white">⏱ {set.recommendedMinutes} min</Badge>
            </div>
            <p className="mt-4 max-w-lg font-medium leading-7 text-ink/60">
              Multiple choice, True / False / Not Given, matching headings, sentence
              completion. Auto-scored with an estimated practice band.
            </p>
            <div className="mt-6 flex gap-2.5">
              <Button
                variant="ink"
                onClick={() => {
                  setAnswers({});
                  setTimeLeft(set.recommendedMinutes * 60);
                  submittedRef.current = false;
                  setSubmitted(false);
                  setPhase("practice");
                }}
              >
                Start <ArrowRight />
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

  if (phase === "results") {
    const incorrect = set.questions.filter((q) => !isAnswerCorrect(q, answers[q.id] ?? ""));
    const byType = new Map<string, { miss: number; total: number }>();
    for (const q of set.questions) {
      const e = byType.get(q.type) ?? { miss: 0, total: 0 };
      e.total += 1;
      if (!isAnswerCorrect(q, answers[q.id] ?? "")) e.miss += 1;
      byType.set(q.type, e);
    }
    const weakest = [...byType.entries()].sort((a, b) => b[1].miss - a[1].miss)[0];
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Reveal>
          <div className="flex items-center gap-6 rounded-[32px] bg-ink p-8 text-white sm:p-10">
            <SkillRing value={band} bar="var(--sun)" track="rgba(255,255,255,0.15)" size={132}>
              <span className="text-4xl font-extrabold">{band?.toFixed(1)}</span>
            </SkillRing>
            <div>
              <p className="text-sm font-bold uppercase tracking-widest text-white/50">
                Reading result
              </p>
              <p className="mt-1 text-4xl font-extrabold tracking-tight">
                <CountUp value={correctCount} decimals={0} />/{set.questions.length}
              </p>
              <p className="mt-1 text-sm font-semibold text-white/50">{BAND_NOTE}</p>
            </div>
          </div>
        </Reveal>

        {weakest && weakest[1].miss > 0 && (
          <Reveal delay={0.08}>
            <div className="mt-4 rounded-[28px] bg-sun p-6">
              <p className="flex items-center gap-1.5 font-bold leading-7">
                <Target className="size-4 shrink-0" />
                You missed {weakest[1].miss}/{weakest[1].total} {QTYPE_LABEL[weakest[0] as keyof typeof QTYPE_LABEL]} questions.
              </p>
              <p className="mt-1 text-sm font-bold">
                Recommended next: {QTYPE_LABEL[weakest[0] as keyof typeof QTYPE_LABEL]} — 10 questions
              </p>
            </div>
          </Reveal>
        )}

        <Stagger className="mt-4 space-y-3" gap={0.06}>
          {incorrect.map((q) => (
            <StaggerItem key={q.id}>
              <div className="rounded-[24px] border-2 border-ink/10 bg-white p-5 text-sm">
                <p className="font-extrabold leading-6">{q.prompt}</p>
                <p className="font-semibold text-ink/55">Your answer: {answers[q.id] || "—"}</p>
                <p className="flex items-center gap-1.5 font-bold text-emerald-700">
                  <CircleCheck className="size-4 shrink-0" /> Correct answer: {q.answer}
                </p>
                <p className="mt-1 font-medium text-ink/70">Why: {q.explanation}</p>
              </div>
            </StaggerItem>
          ))}
          {incorrect.length === 0 && (
            <div className="flex items-center justify-center gap-2 rounded-[24px] bg-mint p-6 font-extrabold">
              <Trophy className="size-5" /> Perfect score. Every question type nailed.
            </div>
          )}
        </Stagger>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <Button onClick={() => setPhase("intro")}>Practice again</Button>
          <Link href="/dashboard">
            <Button variant="outline">Dashboard</Button>
          </Link>
          <Link href="/writing">
            <Button variant="ghost">Try Writing <ArrowRight /></Button>
          </Link>
        </div>
        {submitted && <p className="mt-2 text-xs font-semibold text-ink/40">Saved to Recent practice.</p>}
      </main>
    );
  }

  const answeredCount = Object.values(answers).filter((v) => v.trim().length > 0).length;
  const lowTime = timeLeft <= 120;

  return (
    <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">
      <div className="sticky top-16 z-30 flex items-center justify-between gap-2 rounded-full border border-ink/10 bg-white/90 py-2 pl-5 pr-2 backdrop-blur-md sm:gap-3">
        <h1 className="min-w-0 flex-1 truncate text-[15px] font-extrabold">{set.title}</h1>
        <div className="flex shrink-0 items-center gap-2 text-sm">
          <Badge tone={lowTime ? "rose" : "default"} className={lowTime ? "animate-timer-low" : ""}>
            <Clock3 className="size-3.5" /> {formatTime(timeLeft)}
          </Badge>
          <Badge tone="lilac">{answeredCount}/{set.questions.length}</Badge>
          <Button size="sm" onClick={doSubmit}>
            Submit
          </Button>
        </div>
      </div>
      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        <Card className="h-fit lg:sticky lg:top-32 lg:max-h-[72vh] lg:overflow-auto nice-scroll">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <BookOpen className="size-4" /> Passage
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-[15px] leading-7 text-ink/75">
            {set.passage.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </CardContent>
        </Card>
        <div className="space-y-3">
          <div className="flex flex-wrap gap-1.5">
            {set.questions.map((q, i) => (
              <a
                key={q.id}
                href={`#${q.id}`}
                className={cn(
                  "grid size-8 place-items-center rounded-full text-xs font-extrabold transition-transform hover:scale-110",
                  answers[q.id] ? "bg-ink text-white" : "bg-ink/8 text-ink/50"
                )}
              >
                {i + 1}
              </a>
            ))}
          </div>
          {set.questions.map((q, i) => (
            <motion.div
              key={q.id}
              id={q.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-30px" }}
              transition={{ duration: 0.4 }}
              className="scroll-mt-36 rounded-[24px] border-2 border-ink/10 bg-white p-5"
            >
              <p className="text-xs font-extrabold uppercase tracking-widest text-brand">
                Q{i + 1} · {QTYPE_LABEL[q.type]}
              </p>
              <p className="mt-1.5 font-bold leading-6">{q.prompt}</p>
              <div className="mt-3">
                {q.type === "sentence-completion" ? (
                  <input
                    value={answers[q.id] ?? ""}
                    onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                    placeholder="Type your answer…"
                    className="w-full rounded-2xl border-2 border-ink/10 bg-paper px-4 py-2.5 text-base font-semibold outline-none focus:border-brand md:text-sm"
                  />
                ) : (
                  <div className="grid gap-2">
                    {q.options!.map((opt) => (
                      <label
                        key={opt}
                        className={cn(
                          "cursor-pointer rounded-2xl border-2 px-4 py-2.5 text-sm font-semibold transition-colors",
                          answers[q.id] === opt
                            ? "border-ink bg-lilac"
                            : "border-ink/10 hover:border-ink/40"
                        )}
                      >
                        <input
                          type="radio"
                          name={q.id}
                          value={opt}
                          checked={answers[q.id] === opt}
                          onChange={() => setAnswers((a) => ({ ...a, [q.id]: opt }))}
                          className="mr-2 accent-[#4f3df9]"
                        />
                        {opt}
                      </label>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          ))}
          <Button size="full" onClick={doSubmit}>
            Submit ({answeredCount}/{set.questions.length} answered) <ArrowRight />
          </Button>
        </div>
      </div>
    </main>
  );
}
