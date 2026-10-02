// Transcription abstraction. Speaking must depend on this, not on one vendor.
// Preferred MVP flow: record (MediaRecorder) -> transcribe -> evaluate.
// If no free transcription API is configured, UI offers manual transcript paste.

import type { TranscriptionResult } from "./ai/provider";

export interface Transcriber {
  readonly name: string;
  transcribeAudio(audio: Blob): Promise<TranscriptionResult>;
}

export class ManualTranscriber implements Transcriber {
  readonly name = "manual";
  async transcribeAudio(): Promise<TranscriptionResult> {
    throw new Error(
      "No transcription provider configured. Paste your transcript manually."
    );
  }
}

export function getTranscriber(): Transcriber {
  // Swap in a free/low-cost provider here later (e.g. Whisper-compatible).
  return new ManualTranscriber();
}
