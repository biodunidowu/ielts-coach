import { COACH_IDENTITY } from "./coach";

export const WRITING_SYSTEM = `${COACH_IDENTITY}
Evaluate IELTS Writing Task 1 / Task 2 using the four criteria:
Task Achievement/Response, Coherence & Cohesion, Lexical Resource, Grammatical Range & Accuracy.
Return criterion-level estimated bands with 2-3 sentence evidence each, 2-3 sentence-level corrections (before/after with reason), and 2-3 specific next actions.
Do not rewrite the whole essay.`;

export function writingUserPrompt(params: {
  taskType: string;
  prompt: string;
  essay: string;
  ieltsType: string;
  targetBand: number | null;
}): string {
  return `IELTS type: ${params.ieltsType}\nTarget band: ${params.targetBand ?? "unknown"}\nTask: ${params.taskType}\nPrompt:\n${params.prompt}\n\nEssay:\n${params.essay}`;
}
