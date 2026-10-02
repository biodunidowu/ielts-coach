// Provider abstraction. UI features (Writing, Speaking, Tutor, etc.)
// must depend on this interface, never on a Gemini-specific API.

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface GenerateTextInput {
  system: string;
  user: string;
  /** Max output tokens hint. Provider may clamp. */
  maxTokens?: number;
  /** 0-1. Keep default ~0.7 for coaching feedback. */
  temperature?: number;
  /** When true, provider requests strict JSON output (if supported). */
  json?: boolean;
}

export interface AiProvider {
  readonly name: string;
  generateText(input: GenerateTextInput): Promise<string>;
}

export interface TranscriptionResult {
  transcript: string;
  /** Null when provider cannot estimate. Never fabricate confidence. */
  durationSeconds: number | null;
}
