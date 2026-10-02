export type IeltsType = "academic" | "general";
export type SelfLevel = "beginner" | "intermediate" | "advanced" | "not-sure";

export interface UserProfile {
  ieltsType: IeltsType | null;
  targetBand: number | null;
  examDate: string | null; // ISO date yyyy-mm-dd
  selfLevel: SelfLevel | null;
  onboardingCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}

export const TARGET_BANDS = [5.5, 6.0, 6.5, 7.0, 7.5, 8.0, 8.5, 9.0];

export const SKILLS = ["listening", "reading", "writing", "speaking"] as const;
export type Skill = (typeof SKILLS)[number];

export const SKILL_LABELS: Record<Skill, string> = {
  listening: "Listening",
  reading: "Reading",
  writing: "Writing",
  speaking: "Speaking",
};

export function daysUntilExam(examDate: string | null): number | null {
  if (!examDate) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const exam = new Date(examDate + "T00:00:00");
  const diff = Math.round((exam.getTime() - today.getTime()) / 86400000);
  return diff;
}
