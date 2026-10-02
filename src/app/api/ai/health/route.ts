import { NextResponse } from "next/server";
import { getAiConfig } from "@/lib/ai/config";

// Server-side only. Reports provider/model readiness without leaking keys.
export async function GET() {
  const cfg = getAiConfig();
  const configured =
    cfg.provider === "gemini"
      ? cfg.geminiApiKey.length > 0
      : cfg.provider === "groq"
        ? cfg.groqApiKey.length > 0
        : cfg.openrouterApiKey.length > 0;
  return NextResponse.json({
    provider: cfg.provider,
    model: cfg.model,
    configured,
  });
}
