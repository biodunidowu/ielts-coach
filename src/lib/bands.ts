// Approximate band mapping for short practice sets.
// Exact IELTS conversion differs by test version — keep this table configurable
// and never present results as official scores.

export const BAND_NOTE = "AI practice estimate — not an official IELTS score.";

export function roundBand(x: number): number {
  return Math.round(x * 2) / 2;
}

// 12-question Reading practice (also used for diagnostic subset scoring).
export function readingBand12(correct: number): number {
  if (correct >= 12) return 8.5;
  if (correct === 11) return 8.0;
  if (correct === 10) return 7.5;
  if (correct === 9) return 7.0;
  if (correct === 8) return 6.5;
  if (correct === 7) return 6.0;
  if (correct === 6) return 5.5;
  if (correct === 5) return 5.0;
  if (correct === 4) return 4.5;
  return 4.0;
}

// 10-question Listening practice.
export function listeningBand10(correct: number): number {
  if (correct >= 10) return 8.5;
  if (correct === 9) return 8.0;
  if (correct === 8) return 7.5;
  if (correct === 7) return 7.0;
  if (correct === 6) return 6.5;
  if (correct === 5) return 6.0;
  if (correct === 4) return 5.5;
  if (correct === 3) return 5.0;
  return 4.5;
}

export function overallBand(bands: Array<number | null>): number | null {
  const vals = bands.filter((b): b is number => typeof b === "number");
  if (vals.length === 0) return null;
  const avg = vals.reduce((a, b) => a + b, 0) / vals.length;
  return roundBand(avg);
}
