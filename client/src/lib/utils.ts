import type { Verdict } from "@/types/screening";

/** Clamp a number to [0, 100] and round to integer */
export function clampScore(n: number): number {
  return Math.min(100, Math.max(0, Math.round(n)));
}

/** Return verdict metadata based on overall score */
export function verdictFromScore(score: number): Verdict {
  if (score >= 80) return { label: "Strong Match", level: "strong", symbol: "✦" };
  if (score >= 65) return { label: "Good Match",   level: "good",   symbol: "◈" };
  if (score >= 50) return { label: "Moderate Match", level: "moderate", symbol: "◇" };
  return             { label: "Weak Match",    level: "weak",   symbol: "○" };
}

/** CSS class suffix for verdict pill colouring */
export const verdictCls: Record<string, string> = {
  strong:   "verdict-strong",
  good:     "verdict-good",
  moderate: "verdict-moderate",
  weak:     "verdict-weak",
};

/** Gradient string for a progress/bar fill given a score */
export function barGradient(score: number): string {
  if (score >= 75) return "linear-gradient(90deg,#22c55e,#16a34a)";
  if (score >= 55) return "linear-gradient(90deg,#6c6fff,#f472b6)";
  return                  "linear-gradient(90deg,#fbbf24,#f87171)";
}

/** Format bytes to human-readable string */
export function formatBytes(bytes: number): string {
  if (bytes > 1_048_576) return (bytes / 1_048_576).toFixed(1) + " MB";
  return (bytes / 1024).toFixed(0) + " KB";
}

/** Strip file extension from a filename */
export function stripExt(name: string): string {
  return name.replace(/\.[^.]+$/, "");
}

/** Derive a user-friendly error message from any thrown value */
export function errorMessage(err: unknown): string {
  if (err instanceof Error) return err.message;
  return "An unexpected error occurred. Please try again.";
}
