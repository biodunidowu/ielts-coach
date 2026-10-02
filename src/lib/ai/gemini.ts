// Gemini implementation behind the AiProvider interface.
// Server-only. Uses REST generateContent to avoid SDK churn on free tier.

import { getAiConfig } from "./config";
import type { AiProvider, GenerateTextInput } from "./provider";

export class GeminiProvider implements AiProvider {
  readonly name = "gemini";

  async generateText(input: GenerateTextInput): Promise<string> {
    const cfg = getAiConfig();
    if (!cfg.geminiApiKey) {
      throw new Error("GEMINI_API_KEY is not set.");
    }
    const url =
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(cfg.model)}:generateContent`;
    const res = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": cfg.geminiApiKey,
      },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: input.system }] },
        contents: [{ role: "user", parts: [{ text: input.user }] }],
        generationConfig: {
          temperature: input.temperature ?? 0.7,
          maxOutputTokens: input.maxTokens ?? 1200,
          ...(input.json ? { responseMimeType: "application/json" } : {}),
        },
      }),
    });
    if (!res.ok) {
      const text = await res.text().catch(() => "");
      throw new Error(`Gemini request failed (${res.status}): ${text.slice(0, 300)}`);
    }
    const data = (await res.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const out = data.candidates?.[0]?.content?.parts?.map((p) => p.text ?? "").join("") ?? "";
    if (!out) throw new Error("Gemini returned an empty response.");
    return out;
  }
}

export function getProvider(): AiProvider {
  // Phase 1 only wires Gemini. Groq / OpenRouter can be added here later
  // behind the same interface, selected by AI_PROVIDER.
  return new GeminiProvider();
}
