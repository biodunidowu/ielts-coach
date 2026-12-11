import { readNamespace, writeNamespace } from "./storage";
import type { Skill } from "./ielts";
import { overallBand } from "./bands";

export interface PracticeSession {
  id: string;
  skill: Skill;
  type: string;
  scoreText: string;
  estimatedBand: number;
  createdAt: string;
}

export interface WritingCriteria {
  taskResponse: number;
  coherence: number;
  lexical: number;
  grammar: number;
}

export interface WritingCorrection {
  before: string;
  after: string;
  reason: string;
}

export interface WritingSubmission {
  id: string;
  promptId: string;
  prompt: string;
  taskType: string;
  response: string;
  wordCount: number;
  overallBand: number;
  criteria: WritingCriteria;
  feedback: Record<keyof WritingCriteria, string>;
  corrections: WritingCorrection[];
  nextActions: string[];
  source: "ai" | "offline-mock";
  createdAt: string;
}

export interface DiagnosticResult {
  id: string;
  createdAt: string;
  reading: { correct: number; total: number; band: number } | null;
  writing: { overallBand: number; criteria: WritingCriteria } | null;
  overall: number | null;
}

export function getSessions(): PracticeSession[] {
  return readNamespace<PracticeSession[]>("practice", []);
}

export function addSession(s: Omit<PracticeSession, "id" | "createdAt">): PracticeSession {
  const all = getSessions();
  const entry: PracticeSession = {
    ...s,
    id: `${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
    createdAt: new Date().toISOString(),
  };
  writeNamespace("practice", [entry, ...all].slice(0, 100));
  return entry;
}

export function getWritingSubmissions(): WritingSubmission[] {
  return readNamespace<WritingSubmission[]>("writing", []);
}

export function addWritingSubmission(
  s: Omit<WritingSubmission, "id" | "createdAt">
): WritingSubmission {
  const all = getWritingSubmissions();
  const entry: WritingSubmission = {
    ...s,
    id: `${Date.now()}-${Math.floor(Math.random() * 1e6)}`,
    createdAt: new Date().toISOString(),
  };
  writeNamespace("writing", [entry, ...all].slice(0, 100));
  return entry;
}

export function getDiagnostic(): DiagnosticResult | null {
  return readNamespace<DiagnosticResult | null>("diagnostic", null);
}

export function saveDiagnostic(d: Omit<DiagnosticResult, "id" | "createdAt">): DiagnosticResult {
  const entry: DiagnosticResult = {
    ...d,
    id: `${Date.now()}`,
    createdAt: new Date().toISOString(),
  };
  writeNamespace("diagnostic", entry);
  return entry;
}

export function getSkillEstimates(): Record<Skill, number | null> {
  const diag = getDiagnostic();
  const sessions = getSessions();
  const latest = (skill: Skill): number | null => {
    const s = sessions.find((x) => x.skill === skill);
    return s ? s.estimatedBand : null;
  };
  return {
    listening: latest("listening"),
    reading: latest("reading") ?? diag?.reading?.band ?? null,
    writing: latest("writing") ?? diag?.writing?.overallBand ?? null,
    speaking: latest("speaking"),
  };
}

export function getOverallEstimate(): number | null {
  const e = getSkillEstimates();
  return overallBand([e.listening, e.reading, e.writing, e.speaking]);
}

export interface Recommendation {
  skill: Skill;
  title: string;
  reason: string;
  minutes: number;
  href: string;
}

export function recommendNext(): Recommendation | null {
  const e = getSkillEstimates();
  const entries = (Object.entries(e) as Array<[Skill, number | null]>).filter(
    ([, v]) => v !== null
  ) as Array<[Skill, number]>;
  if (entries.length === 0) return null;
  entries.sort((a, b) => a[1] - b[1]);
  const [skill, band] = entries[0];
  const href =
    skill === "reading" ? "/reading" : skill === "writing" ? "/writing" : skill === "listening" ? "/listening" : "/diagnostic";
  const titles: Record<Skill, string> = {
    reading: "Reading — True / False / Not Given",
    writing: "Writing — Task Response",
    listening: "Listening — Section practice",
    speaking: "Speaking — Part 2",
  };
  return {
    skill,
    title: titles[skill],
    reason: `Lowest estimated band (${band.toFixed(1)}). Targeted practice here closes the gap fastest.`,
    minutes: skill === "writing" ? 25 : 20,
    href,
  };
}

export function countWords(text: string): number {
  const t = text.trim();
  if (!t) return 0;
  return t.split(/\s+/).length;
}
