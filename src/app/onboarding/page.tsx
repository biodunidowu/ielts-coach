"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, ArrowRight, Briefcase, CalendarDays, Check, CircleHelp, Flame, GraduationCap, Rocket, Sprout, Star, Target } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { daysUntilExam, TARGET_BANDS, type IeltsType, type SelfLevel } from "@/lib/ielts";
import { getProfile, saveProfile } from "@/lib/storage";
import { cn } from "@/lib/utils";

const STEPS = ["Test type", "Target band", "Exam date", "Your level", "Diagnostic"];

function toISODate(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function formatLong(iso: string): string {
  const d = new Date(iso + "T00:00:00");
  return d.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
}

export default function OnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [dir, setDir] = useState(1);
  const [ieltsType, setIeltsType] = useState<IeltsType | null>(() => getProfile().ieltsType);
  const [targetBand, setTargetBand] = useState<number | null>(() => getProfile().targetBand);
  const [customBand, setCustomBand] = useState("");
  const [examDate, setExamDate] = useState<string>(() => getProfile().examDate ?? "");
  const [selfLevel, setSelfLevel] = useState<SelfLevel | null>(() => getProfile().selfLevel);
  const [calOpen, setCalOpen] = useState(false);

  const days = useMemo(() => daysUntilExam(examDate || null), [examDate]);

  const canNext =
    step === 0 ? ieltsType !== null
    : step === 1 ? targetBand !== null
    : step === 2 ? examDate.length > 0
    : true;

  function go(n: number) {
    setDir(n > step ? 1 : -1);
    setStep(n);
  }

  function finish() {
    saveProfile({
      ieltsType,
      targetBand,
      examDate: examDate || null,
      selfLevel,
      onboardingCompleted: true,
    });
    router.push("/dashboard");
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
      <p className="text-sm font-bold text-ink/50">
        Step {step + 1} of {STEPS.length} — {STEPS[step]}
      </p>
      <div className="mt-3 flex gap-2">
        {STEPS.map((s, i) => (
          <div key={s} className="h-2.5 flex-1 overflow-hidden rounded-full bg-ink/10">
            <motion.div
              className={cn("h-full rounded-full", i < step ? "bg-mint" : i === step ? "bg-brand" : "bg-transparent")}
              initial={false}
              animate={{ width: i <= step ? "100%" : "0%" }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            />
          </div>
        ))}
      </div>

      <div className="relative mt-6 min-h-[380px]">
        <AnimatePresence mode="wait" custom={dir}>
          <motion.div
            key={step}
            custom={dir}
            initial={{ opacity: 0, x: 48 * dir }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -48 * dir }}
            transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          >
            <Card className="border-2">
              {step === 0 && (
                <>
                  <CardHeader>
                    <CardTitle className="text-2xl">What IELTS are you taking?</CardTitle>
                    <CardDescription>Content adapts for Writing / Reading.</CardDescription>
                  </CardHeader>
                  <CardContent className="grid gap-3">
                    {(
                      [
                        { v: "academic", t: "Academic", d: "Study or professional registration", bg: "bg-lilac", Icon: GraduationCap },
                        { v: "general", t: "General Training", d: "Work or migration", bg: "bg-peach", Icon: Briefcase },
                      ] as const
                    ).map((o) => (
                      <motion.button
                        key={o.v}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setIeltsType(o.v)}
                        className={cn(
                          "rounded-3xl border-2 p-5 text-left transition-colors",
                          ieltsType === o.v
                            ? "border-ink bg-white shadow-[0_10px_30px_-18px_rgba(20,19,26,0.5)]"
                            : `border-transparent ${o.bg}`
                        )}
                      >
                        <span className="flex items-center gap-3">
                          <span className="grid size-9 shrink-0 place-items-center rounded-2xl bg-ink text-white">
                            <o.Icon className="size-4.5" />
                          </span>
                          <span className="flex-1">
                            <span className="flex items-center justify-between text-lg font-extrabold">
                              {o.t}
                              {ieltsType === o.v && (
                                <span className="grid size-6 place-items-center rounded-full bg-brand text-white">
                                  <Check className="size-4" />
                                </span>
                              )}
                            </span>
                            <span className="block text-sm font-semibold text-ink/55">{o.d}</span>
                          </span>
                        </span>
                      </motion.button>
                    ))}
                  </CardContent>
                </>
              )}

              {step === 1 && (
                <>
                  <CardHeader>
                    <CardTitle className="text-2xl">What band are you aiming for?</CardTitle>
                    <CardDescription>Pick your target — we&apos;ll coach the gap.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-4 gap-2.5">
                      {TARGET_BANDS.map((b) => (
                        <motion.button
                          key={b}
                          whileTap={{ scale: 0.93 }}
                          onClick={() => {
                            setTargetBand(b);
                            setCustomBand("");
                          }}
                          className={cn(
                            "rounded-2xl border-2 py-3.5 text-[15px] font-extrabold transition-colors",
                            targetBand === b && !customBand
                              ? "border-ink bg-ink text-white"
                              : "border-ink/10 bg-paper hover:border-ink/40"
                          )}
                        >
                          {b.toFixed(1)}
                        </motion.button>
                      ))}
                    </div>
                    <input
                      value={customBand}
                      onChange={(e) => {
                        setCustomBand(e.target.value);
                        const n = Number(e.target.value);
                        setTargetBand(Number.isFinite(n) && n >= 0 && n <= 9 ? Math.round(n * 2) / 2 : null);
                      }}
                      inputMode="decimal"
                      placeholder="Or custom, e.g. 6.75"
                      className="mt-4 w-full rounded-2xl border-2 border-ink/10 bg-paper px-4 py-3 text-base font-semibold outline-none focus:border-brand md:text-sm"
                    />
                  </CardContent>
                </>
              )}

              {step === 2 && (
                <>
                  <CardHeader>
                    <CardTitle className="text-2xl">When is your exam?</CardTitle>
                    <CardDescription>We&apos;ll count down from today.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Popover open={calOpen} onOpenChange={setCalOpen}>
                      <PopoverTrigger asChild>
                        <button
                          className={cn(
                            "flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3.5 text-left text-sm font-bold transition-colors",
                            examDate ? "border-ink bg-white" : "border-ink/10 bg-paper hover:border-ink/40"
                          )}
                        >
                          <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-lilac">
                            <CalendarDays className="size-4.5" />
                          </span>
                          {examDate ? formatLong(examDate) : "Pick your exam date…"}
                        </button>
                      </PopoverTrigger>
                      <PopoverContent className="p-1" align="start">
                        <Calendar
                          mode="single"
                          captionLayout="dropdown"
                          startMonth={new Date(new Date().getFullYear(), new Date().getMonth(), 1)}
                          endMonth={new Date(new Date().getFullYear() + 5, 11, 31)}
                          selected={examDate ? new Date(examDate + "T00:00:00") : undefined}
                          disabled={(d) => {
                            const t = new Date();
                            t.setHours(0, 0, 0, 0);
                            return d < t;
                          }}
                          onSelect={(d) => {
                            if (d) {
                              setExamDate(toISODate(d));
                              setCalOpen(false);
                            }
                          }}
                        />
                      </PopoverContent>
                    </Popover>
                    {days !== null && (
                      <motion.p
                        key={days}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-sun px-4 py-2 text-sm font-extrabold"
                      >
                        <Flame className="size-4" />
                        {days >= 0 ? `${days} days until your exam` : `Exam date was ${Math.abs(days)} days ago`}
                      </motion.p>
                    )}
                  </CardContent>
                </>
              )}

              {step === 3 && (
                <>
                  <CardHeader>
                    <CardTitle className="text-2xl">How would you describe your level?</CardTitle>
                    <CardDescription>Optional. This is not treated as an IELTS score.</CardDescription>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-2.5">
                    {(
                      [
                        ["beginner", "Beginner", "bg-mint", Sprout],
                        ["intermediate", "Intermediate", "bg-sky", Rocket],
                        ["advanced", "Advanced", "bg-peach", Star],
                        ["not-sure", "Not sure", "bg-lilac", CircleHelp],
                      ] as Array<[SelfLevel, string, string, typeof Sprout]>
                    ).map(([v, label, bg, Icon]) => (
                      <motion.button
                        key={v}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setSelfLevel(v)}
                        className={cn(
                          "flex items-center justify-center gap-2 rounded-2xl border-2 py-4 text-sm font-extrabold",
                          selfLevel === v ? "border-ink bg-ink text-white" : `border-transparent ${bg}`
                        )}
                      >
                        <Icon className="size-4" />
                        {label}
                      </motion.button>
                    ))}
                  </CardContent>
                </>
              )}

              {step === 4 && (
                <>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-2xl">
                      Start your diagnostic <Target className="size-6" />
                    </CardTitle>
                    <CardDescription>
                      A short assessment across Reading + Writing to find your baseline.
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full bg-lilac px-3 py-1 text-xs font-extrabold">
                        {ieltsType === "academic" ? "Academic" : "General Training"}
                      </span>
                      <span className="rounded-full bg-sun px-3 py-1 text-xs font-extrabold">
                        Target {targetBand?.toFixed(1)}
                      </span>
                      <span className="rounded-full bg-mint px-3 py-1 text-xs font-extrabold">
                        {days !== null ? `${days} days left` : "no date set"}
                      </span>
                    </div>
                    <p className="mt-4 text-sm font-medium leading-7 text-ink/60">
                      Reading is timed and auto-scored. Writing gets one Task 2 prompt
                      with AI criterion feedback. Listening & Speaking join in Phase 3.
                    </p>
                  </CardContent>
                </>
              )}
            </Card>
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <Button variant="ghost" disabled={step === 0} onClick={() => go(step - 1)}>
          <ArrowLeft /> Back
        </Button>
        {step < STEPS.length - 1 ? (
          <Button disabled={!canNext} onClick={() => canNext && go(step + 1)}>
            Continue <ArrowRight />
          </Button>
        ) : (
          <Button variant="sun" onClick={finish}>Save and go to dashboard <ArrowRight /></Button>
        )}
      </div>
    </main>
  );
}
