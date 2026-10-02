// Server-side AI configuration. Never import this from client components.
// All AI requests must go through server-side routes / server actions.

export type AiProviderName = "gemini" | "groq" | "openrouter";

export interface AiConfig {
  provider: AiProviderName;
  model: string;
  geminiApiKey: string;
  groqApiKey: string;
  openrouterApiKey: string;
}

export function getAiConfig(): AiConfig {
  const provider = (process.env.AI_PROVIDER ?? "gemini") as AiProviderName;
  // Default reflects Sept 2026 free-tier reality: gemini-3.8-flash.
  // Override with AI_MODEL env without code changes.
  const model = process.env.AI_MODEL ?? "gemini-3.8-flash";
  return {
    provider,
    model,
    geminiApiKey: process.env.GEMINI_API_KEY ?? "",
    groqApiKey: process.env.GROQ_API_KEY ?? "",
    openrouterApiKey: process.env.OPENROUTER_API_KEY ?? "",
  };
}

export function isAiConfigured(): boolean {
  const cfg = getAiConfig();
  if (cfg.provider === "gemini") return cfg.geminiApiKey.length > 0;
  if (cfg.provider === "groq") return cfg.groqApiKey.length > 0;
  if (cfg.provider === "openrouter") return cfg.openrouterApiKey.length > 0;
  return false;
}
