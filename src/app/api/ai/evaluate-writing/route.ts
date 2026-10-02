import { NextResponse } from "next/server";
import { getAiConfig, isAiConfigured } from "@/lib/ai/config";
import { getProvider } from "@/lib/ai/gemini";
import { WRITING_SYSTEM, writingUserPrompt } from "@/lib/ai/prompts/writing";
import { countWords } from "@/lib/sessions";

interface Body {
  taskType?: string;
  prompt?: string;
  essay?: string;
  ieltsType?: string;
  targetBand?: number | null;
}

function clampBand(n: number): number {
  if (!Number.isFinite(n)) return 6.0;
  const r = Math.round(n * 2) / 2;
  return Math.min(9, Math.max(4, r));
}

function offlineMock(essay: string, taskType: string) {
  const words = countWords(essay);
  const paragraphs = essay.split(/\n\s*\n/).filter((p) => p.trim().length > 0);
  const paraCount = Math.max(paragraphs.length, essay.split("\n").filter(Boolean).length >= 3 ? 3 : paragraphs.length || 1);
  const lower = essay.toLowerCase();
  const corrections = [];
  if (lower.includes("people is")) {
    corrections.push({
      before: "People is becoming more dependent on technology.",
      after: "People are becoming more dependent on technology.",
      reason: "'People' is plural, so use 'are'.",
    });
  }
  if (lower.includes("very important")) {
    corrections.push({
      before: "It is very important for society.",
      after: "It is crucial for society.",
      reason: "Replace repeated 'very important' with a stronger collocation.",
    });
  }
  if ((lower.match(/firstly|secondly|thirdly/g) || []).length >= 2) {
    corrections.push({
      before: "Firstly… Secondly… Thirdly… (repeated mechanically)",
      after: "Vary cohesive devices: 'One reason is…', 'A further argument is…'.",
      reason: "Mechanical listing weakens Coherence & Cohesion.",
    });
  }
  while (corrections.length < 2) {
    corrections.push({
      before: essay.slice(0, 80) + (essay.length > 80 ? "…" : ""),
      after: "Develop this point with a reason + concrete example before moving on.",
      reason: "Task Response improves when each main idea has support.",
    });
    break;
  }

  const shortPenalty = taskType === "task2" && words < 200 ? 0.5 : 0;
  const criteria = {
    taskResponse: clampBand(6.0 - shortPenalty),
    coherence: clampBand(paraCount >= 3 ? 6.0 : 5.5),
    lexical: clampBand(lower.includes("very") ? 6.0 : 6.5),
    grammar: clampBand(6.0 - (lower.includes("people is") ? 0.5 : 0)),
  };
  const overall = clampBand((criteria.taskResponse + criteria.coherence + criteria.lexical + criteria.grammar) / 4);
  return {
    overallBand: overall,
    criteria,
    feedback: {
      taskResponse:
        words < 250 && taskType === "task2"
          ? `Position is present but under length (${words} words). The second main idea needs a reason and concrete example.`
          : "Position is clear, but the second main idea is explained in one sentence. Add a reason and concrete example.",
      coherence:
        "Paragraphs are logically ordered, but ideas are linked with repetitive devices. Vary cohesive devices within and between paragraphs.",
      lexical: "Reasonable range, but some words repeat ('very', 'important'). Use precise collocations.",
      grammar: "You attempt complex sentences, but several contain errors that affect clarity. Check subject–verb agreement.",
    },
    corrections: corrections.slice(0, 3),
    nextActions: [
      "Develop your second main idea with one specific example.",
      "Replace 2 repeated words with precise synonyms.",
      "Proofread for subject–verb agreement.",
    ],
    source: "offline-mock" as const,
  };
}

export async function POST(req: Request) {
  let body: Body;
  try {
    body = (await req.json()) as Body;
  } catch {
    return NextResponse.json({ error: "Invalid JSON." }, { status: 400 });
  }
  const essay = (body.essay ?? "").trim();
  const prompt = (body.prompt ?? "").trim();
  if (essay.length < 30) {
    return NextResponse.json({ error: "Essay is too short to evaluate." }, { status: 400 });
  }

  if (!isAiConfigured()) {
    return NextResponse.json(offlineMock(essay, body.taskType ?? "task2"));
  }

  try {
    const cfg = getAiConfig();
    const provider = getProvider();
    const out = await provider.generateText({
      system:
        WRITING_SYSTEM +
        `\nReturn a single JSON object with exactly this shape and nothing else: {"overallBand":6.0,"criteria":{"taskResponse":6.0,"coherence":6.0,"lexical":6.5,"grammar":5.5},"feedback":{"taskResponse":"...","coherence":"...","lexical":"...","grammar":"..."},"corrections":[{"before":"...","after":"...","reason":"..."}],"nextActions":["...","...","..."]}. Rules: valid JSON only, double quotes everywhere, no trailing commas, no markdown, no extra text. Bands in 0.5 steps, 4.0-9.0.`,
      user: writingUserPrompt({
        taskType: body.taskType ?? "task2",
        prompt: prompt || "(no prompt provided)",
        essay,
        ieltsType: body.ieltsType ?? "academic",
        targetBand: body.targetBand ?? null,
      }),
      maxTokens: 1400,
      json: true,
    });
    const cleaned = out.replace(/```json|```/g, "").trim();
    const start = cleaned.indexOf("{");
    const end = cleaned.lastIndexOf("}");
    if (start === -1 || end === -1) throw new Error("Non-JSON response");
    let jsonText = cleaned.slice(start, end + 1);
    // Repair common model mistakes: trailing commas before } or ].
    jsonText = jsonText.replace(/,\s*([}\]])/g, "$1");
    const parsed = JSON.parse(jsonText) as {
      overallBand: number;
      criteria: Record<string, number>;
      feedback: Record<string, string>;
      corrections: Array<{ before: string; after: string; reason: string }>;
      nextActions: string[];
    };
    return NextResponse.json({
      overallBand: clampBand(parsed.overallBand),
      criteria: {
        taskResponse: clampBand(parsed.criteria?.taskResponse),
        coherence: clampBand(parsed.criteria?.coherence),
        lexical: clampBand(parsed.criteria?.lexical),
        grammar: clampBand(parsed.criteria?.grammar),
      },
      feedback: {
        taskResponse: String(parsed.feedback?.taskResponse ?? ""),
        coherence: String(parsed.feedback?.coherence ?? ""),
        lexical: String(parsed.feedback?.lexical ?? ""),
        grammar: String(parsed.feedback?.grammar ?? ""),
      },
      corrections: (parsed.corrections ?? []).slice(0, 3),
      nextActions: (parsed.nextActions ?? []).slice(0, 3),
      source: "ai" as const,
      model: cfg.model,
    });
  } catch (e) {
    // Fall back to a useful offline estimate rather than failing the loop.
    const fallback = offlineMock(essay, body.taskType ?? "task2");
    return NextResponse.json({
      ...fallback,
      note: `AI request failed (${e instanceof Error ? e.message.slice(0, 160) : "unknown"}). Showing offline practice estimate.`,
    });
  }
}
