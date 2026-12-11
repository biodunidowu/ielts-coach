"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { motion } from "motion/react";
import {
  ArrowLeft,
  ArrowRight,
  CircleCheck,
  Headphones,
  Pause,
  Play,
  RotateCcw,
  Target,
  Trophy,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Reveal, Stagger, StaggerItem, CountUp } from "@/components/ui/reveal";
import { SkillRing } from "@/components/ui/ring";
import {
  LISTENING_SETS,
  LQTYPE_LABEL,
  isListeningAnswerCorrect,
  type ListeningSet,
} from "@/lib/listening-bank";
import { listeningBand10, BAND_NOTE } from "@/lib/bands";
import { addSession } from "@/lib/sessions";
import { cn } from "@/lib/utils";

type PlayState = "idle" | "playing" | "paused" | "done";

// Free, in-browser text-to-speech. Two English voices if the device has them,
// otherwise one voice with a different pitch for each speaker.
function useSpeechPlayer(set: ListeningSet) {
  const [supported, setSupported] = useState(true);
  const [state, setState] = useState<PlayState>("idle");
  const [line, setLine] = useState(-1);
  const voicesRef = useRef<{ A: SpeechSynthesisVoice | null; B: SpeechSynthesisVoice | null }>({
    A: null,
    B: null,
  });
  const runId = useRef(0);

  useEffect(() => {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      const t = setTimeout(() => setSupported(false), 0);
      return () => clearTimeout(t);
    }
    const pick = () => {
      const all = window.speechSynthesis.getVoices();
      const en = all.filter((v) => v.lang.toLowerCase().startsWith("en"));
      // Prefer British voices, then any English. Speaker A is female, B male
      // (guessed from common voice names; falls back to list order).
      const rank = (v: SpeechSynthesisVoice) => (v.lang.toLowerCase() === "en-gb" ? 0 : 1);
      const sorted = [...en].sort((a, b) => rank(a) - rank(b));
      const female = /female|zira|hazel|susan|libby|sonia|maisie|samantha|serena|karen|moira|tessa|kate|aria|jenny/i;
      const male = /\bmale|david|mark|george|ryan|thomas|daniel|arthur|guy|alex|oliver/i;
      const a = sorted.find((v) => female.test(v.name) && !/\bmale/i.test(v.name.replace(/female/i, ""))) ?? sorted[0] ?? null;
      const b = sorted.find((v) => v !== a && male.test(v.name.replace(/female/i, ""))) ?? sorted.find((v) => v !== a) ?? a;
      voicesRef.current = { A: a, B: b };
    };
    pick();
    window.speechSynthesis.addEventListener("voiceschanged", pick);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", pick);
      window.speechSynthesis.cancel();
    };
  }, []);

  const speakFrom = useCallback(
    (start: number) => {
      const synth = window.speechSynthesis;
      synth.cancel();
      const id = ++runId.current;
      const sameVoice = voicesRef.current.A === voicesRef.current.B;
      const speak = (i: number) => {
        if (id !== runId.current) return;
        if (i >= set.script.length) {
          setLine(-1);
          setState("done");
          return;
        }
        const l = set.script[i];
        const u = new SpeechSynthesisUtterance(l.text);
        const v = voicesRef.current[l.speaker];
        if (v) {
          u.voice = v;
          u.lang = v.lang;
        } else {
          u.lang = "en-GB";
        }
        u.rate = 0.95;
        u.pitch = sameVoice ? (l.speaker === "A" ? 1.15 : 0.8) : 1;
        u.onstart = () => id === runId.current && setLine(i);
        u.onend = () => speak(i + 1);
        u.onerror = (e) => {
          // "interrupted"/"canceled" fire when we stop on purpose.
          if (e.error !== "interrupted" && e.error !== "canceled") speak(i + 1);
        };
        synth.speak(u);
      };
      setState("playing");
      speak(start);
    },
    [set.script]
  );

  const play = useCallback(() => speakFrom(0), [speakFrom]);
  const pause = useCallback(() => {
    window.speechSynthesis.pause();
    setState("paused");
  }, []);
  const resume = useCallback(() => {
    window.speechSynthesis.resume();
    setState("playing");
  }, []);
  const stop = useCallback(() => {
    runId.current++;
    window.speechSynthesis.cancel();
    setLine(-1);
  }, []);

  return { supported, state, line, play, pause, resume, stop };
}

export default function ListeningPage() {
  const set: ListeningSet = LISTENING_SETS[0];
  const [phase, setPhase] = useState<"intro" | "practice" | "results">("intro");
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [practiceMode, setPracticeMode] = useState(false);
  const submittedRef = useRef(false);
  const player = useSpeechPlayer(set);

  const correctCount = useMemo(
    () =>
      phase === "results"
        ? set.questions.filter((q) => isListeningAnswerCorrect(q, answers[q.id] ?? "")).length
        : 0,
    [phase, answers, set.questions]
  );
  const band = phase === "results" ? listeningBand10(correctCount) : null;

  function start(practice: boolean) {
    setAnswers({});
    setPracticeMode(practice);
    submittedRef.current = false;
    setPhase("practice");
  }

  function doSubmit() {
    if (submittedRef.current) return;
    submittedRef.current = true;
    player.stop();
    const correct = set.questions.filter((q) =>
      isListeningAnswerCorrect(q, answers[q.id] ?? "")
    ).length;
    addSession({
      skill: "listening",
      type: set.id,
      scoreText: `${correct} / ${set.questions.length} correct`,
      estimatedBand: listeningBand10(correct),
    });
    setPhase("results");
  }

  if (phase === "intro") {
    return (
      <main className="mx-auto max-w-3xl px-4 py-10 sm:px-6">
        <Reveal>
          <div className="rounded-[32px] bg-sky p-8 sm:p-10">
            <Badge tone="ink">IELTS-style practice · {set.section}</Badge>
            <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{set.title}</h1>
            <div className="mt-3 flex flex-wrap gap-2">
              <Badge tone="outline" className="bg-white">{set.questions.length} questions</Badge>
              <Badge tone="outline" className="bg-white">{set.difficulty}</Badge>
              <Badge tone="outline" className="bg-white">🎧 about 3 min audio</Badge>
            </div>
            <p className="mt-4 max-w-lg font-medium leading-7 text-ink/60">
              {set.context} In the real test you hear the recording once, so exam mode plays it
              once. Practice mode lets you pause and replay. Turn your sound on.
            </p>
            {!player.supported && (
              <p className="mt-4 rounded-2xl bg-white p-4 text-sm font-bold">
                This browser can&apos;t read the audio aloud. Try Chrome, Edge or Safari.
              </p>
            )}
            <div className="mt-6 flex flex-wrap gap-2.5">
              <Button variant="ink" onClick={() => start(false)} disabled={!player.supported}>
                Exam mode <ArrowRight />
              </Button>
              <Button variant="outline" className="bg-white" onClick={() => start(true)} disabled={!player.supported}>
                Practice mode
              </Button>
              <Link href="/dashboard">
                <Button variant="ghost"><ArrowLeft /> Back</Button>
              </Link>
            </div>
          </div>
        </Reveal>
      </main>
    );
  }

  if (phase === "results") {
    const incorrect = set.questions.filter((q) => !isListeningAnswerCorrect(q, answers[q.id] ?? ""));
    const byType = new Map<string, { miss: number; total: number }>();
    for (const q of set.questions) {
      const e = byType.get(q.type) ?? { miss: 0, total: 0 };
      e.total += 1;
      if (!isListeningAnswerCorrect(q, answers[q.id] ?? "")) e.miss += 1;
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
                Listening result{practiceMode ? " · practice mode" : ""}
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
                You missed {weakest[1].miss}/{weakest[1].total}{" "}
                {LQTYPE_LABEL[weakest[0] as keyof typeof LQTYPE_LABEL]} questions.
              </p>
              <p className="mt-1 text-sm font-bold">
                Tip: read the questions before the audio starts and predict the kind of answer (a
                name, a number, a day).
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
              <Trophy className="size-5" /> Perfect score. You caught every detail.
            </div>
          )}
        </Stagger>

        <details className="mt-4 rounded-[24px] border-2 border-ink/10 bg-white p-5 text-sm">
          <summary className="cursor-pointer font-extrabold">Read the transcript</summary>
          <div className="mt-3 space-y-2 leading-6">
            {set.script.map((l, i) => (
              <p key={i}>
                <span className="font-extrabold">{set.speakers[l.speaker]}:</span>{" "}
                <span className="text-ink/75">{l.text}</span>
              </p>
            ))}
          </div>
        </details>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <Button onClick={() => setPhase("intro")}>Practice again</Button>
          <Link href="/dashboard">
            <Button variant="outline">Dashboard</Button>
          </Link>
        </div>
        <p className="mt-2 text-xs font-semibold text-ink/40">Saved to Recent practice.</p>
      </main>
    );
  }

  const answeredCount = Object.values(answers).filter((v) => v.trim().length > 0).length;
  const { state, line } = player;
  const progress = line >= 0 ? (line + 1) / set.script.length : state === "done" ? 1 : 0;
  const canReplay = practiceMode || state === "idle";

  return (
    <main className="mx-auto max-w-3xl px-4 py-6 sm:px-6">
      <div className="sticky top-16 z-30 rounded-[28px] border border-ink/10 bg-white/90 p-3 backdrop-blur-md">
        <div className="flex items-center gap-3">
          {state === "playing" ? (
            practiceMode ? (
              <Button size="sm" variant="ink" onClick={player.pause} aria-label="Pause">
                <Pause />
              </Button>
            ) : (
              <span className="grid size-9 place-items-center rounded-full bg-sky">
                <Headphones className="size-4" />
              </span>
            )
          ) : state === "paused" ? (
            <Button size="sm" variant="ink" onClick={player.resume} aria-label="Resume">
              <Play />
            </Button>
          ) : canReplay ? (
            <Button size="sm" variant="ink" onClick={player.play}>
              {state === "done" ? <RotateCcw /> : <Play />}
              {state === "done" ? "Replay" : "Play audio"}
            </Button>
          ) : (
            <Badge tone="mint">Audio finished</Badge>
          )}
          <div className="h-2 min-w-0 flex-1 overflow-hidden rounded-full bg-ink/8">
            <motion.div
              className="h-full rounded-full bg-brand"
              animate={{ width: `${progress * 100}%` }}
              transition={{ duration: 0.4 }}
            />
          </div>
          <Badge tone="lilac">{answeredCount}/{set.questions.length}</Badge>
          <Button size="sm" onClick={doSubmit}>Submit</Button>
        </div>
        {practiceMode && line >= 0 && (
          <p className="mt-2 px-1 text-xs font-semibold text-ink/50">
            Now speaking: {set.speakers[set.script[line].speaker]}
          </p>
        )}
      </div>

      <p className="mt-4 rounded-2xl bg-sky/60 px-4 py-3 text-sm font-bold">{set.instructions}</p>

      <Card className="mt-4">
        <CardHeader>
          <CardTitle className="text-base">{set.formTitle}</CardTitle>
        </CardHeader>
        <CardContent className="grid gap-3">
          {set.questions
            .filter((q) => q.type === "form-completion")
            .map((q) => {
              const n = set.questions.indexOf(q) + 1;
              return (
                <label key={q.id} className="grid gap-1.5 sm:grid-cols-[1fr_200px] sm:items-center">
                  <span className="text-sm font-bold">
                    <span className="mr-2 text-brand">{n}</span>
                    {q.prompt}
                  </span>
                  <input
                    value={answers[q.id] ?? ""}
                    onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                    placeholder="Answer"
                    autoComplete="off"
                    className="w-full rounded-2xl border-2 border-ink/10 bg-paper px-4 py-2 text-base font-semibold outline-none focus:border-brand md:text-sm"
                  />
                </label>
              );
            })}
        </CardContent>
      </Card>

      <div className="mt-4 space-y-3">
        {set.questions
          .filter((q) => q.type === "multiple-choice")
          .map((q) => {
            const n = set.questions.indexOf(q) + 1;
            return (
              <div key={q.id} className="rounded-[24px] border-2 border-ink/10 bg-white p-5">
                <p className="text-xs font-extrabold uppercase tracking-widest text-brand">
                  Q{n} · {LQTYPE_LABEL[q.type]}
                </p>
                <p className="mt-1.5 font-bold leading-6">{q.prompt}</p>
                <div className="mt-3 grid gap-2">
                  {q.options!.map((opt) => (
                    <label
                      key={opt}
                      className={cn(
                        "cursor-pointer rounded-2xl border-2 px-4 py-2.5 text-sm font-semibold transition-colors",
                        answers[q.id] === opt ? "border-ink bg-lilac" : "border-ink/10 hover:border-ink/40"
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
              </div>
            );
          })}
        <Button size="full" onClick={doSubmit}>
          Submit ({answeredCount}/{set.questions.length} answered) <ArrowRight />
        </Button>
      </div>
    </main>
  );
}
