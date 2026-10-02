// Local-only storage layer for the single-user MVP.
// Abstracted so Supabase can replace it later without touching UI code.
//
// Layout mirrors the setup doc:
//   /storage -> profile, practice, writing, speaking, weaknesses
// For Phase 1 only profile is used. Other namespaces are stubbed.

import type { UserProfile } from "./ielts";

const PROFILE_KEY = "ielts-coach:profile:v1";
const NAMESPACE_PREFIX = "ielts-coach";

function isBrowser() {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function defaultProfile(): UserProfile {
  const now = new Date().toISOString();
  return {
    ieltsType: null,
    targetBand: null,
    examDate: null,
    selfLevel: null,
    onboardingCompleted: false,
    createdAt: now,
    updatedAt: now,
  };
}

export function getProfile(): UserProfile {
  if (!isBrowser()) return defaultProfile();
  try {
    const raw = window.localStorage.getItem(PROFILE_KEY);
    if (!raw) return defaultProfile();
    const parsed = JSON.parse(raw) as Partial<UserProfile>;
    return { ...defaultProfile(), ...parsed };
  } catch {
    return defaultProfile();
  }
}

export function saveProfile(patch: Partial<UserProfile>): UserProfile {
  const current = getProfile();
  const next: UserProfile = {
    ...current,
    ...patch,
    updatedAt: new Date().toISOString(),
  };
  if (isBrowser()) {
    window.localStorage.setItem(PROFILE_KEY, JSON.stringify(next));
  }
  return next;
}

export function clearProfile(): void {
  if (!isBrowser()) return;
  window.localStorage.removeItem(PROFILE_KEY);
  // Future namespaces (Phase 2+). Cleared here to keep "Reset" predictable.
  for (const ns of ["practice", "writing", "speaking", "weaknesses", "progress", "diagnostic"]) {
    window.localStorage.removeItem(`${NAMESPACE_PREFIX}:${ns}:v1`);
  }
}

export function isOnboardingComplete(): boolean {
  const p = getProfile();
  return Boolean(p.onboardingCompleted && p.ieltsType && p.targetBand && p.examDate);
}

// Generic JSON namespace helpers for future phases (practice history, etc.)
export function readNamespace<T>(namespace: string, fallback: T): T {
  if (!isBrowser()) return fallback;
  try {
    const raw = window.localStorage.getItem(`${NAMESPACE_PREFIX}:${namespace}:v1`);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeNamespace(namespace: string, value: unknown): void {
  if (!isBrowser()) return;
  window.localStorage.setItem(
    `${NAMESPACE_PREFIX}:${namespace}:v1`,
    JSON.stringify(value)
  );
}
