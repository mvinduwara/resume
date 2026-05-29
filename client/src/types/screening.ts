// ─── Domain types (mirrors packages/server/src/types/screening.ts) ────────────
// Keep in sync with the server. When a shared package is added these can be
// imported from @resume-iq/shared instead.

export interface SkillsBreakdown {
  matched: string[];
  missing: string[];
  bonus: string[];
}

export interface CategoryScores {
  skills: number;
  experience: number;
  education: number;
  culture: number;
}

export interface InterviewQuestion {
  category: string;
  text: string;
}

export interface ScreeningResult {
  fileName: string;
  jobTitle: string;
  overallScore: number;
  categories: CategoryScores;
  skills: SkillsBreakdown;
  strengths: string[];
  gaps: string[];
  questions: InterviewQuestion[];
  yearsExperience: number;
  requiredYears: number;
}

export interface BulkScreeningResult {
  rank: number;
  result: ScreeningResult;
  status: "success" | "error";
  error?: string;
}

export interface BulkScreeningResponse {
  results: BulkScreeningResult[];
  totalProcessed: number;
  totalFailed: number;
}

// ─── UI-only types ────────────────────────────────────────────────────────────

export type Page = "home" | "screen" | "bulk-screen";

export type VerdictLevel = "strong" | "good" | "moderate" | "weak";

export interface Verdict {
  label: string;
  level: VerdictLevel;
  symbol: string;
}
