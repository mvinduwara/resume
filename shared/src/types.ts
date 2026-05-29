// ─── Canonical shared types ────────────────────────────────────────────────
// Single source of truth for the screening domain model.
// Both @resume-iq/client and @resume-iq/server import from here.

export interface SkillsBreakdown {
  matched: string[];
  missing: string[];
  bonus:   string[];
}

export interface CategoryScores {
  skills:     number; // 0-100
  experience: number;
  education:  number;
  culture:    number;
}

export interface InterviewQuestion {
  category: string;
  text:     string;
}

export interface ScreeningResult {
  fileName:        string;
  jobTitle:        string;
  overallScore:    number;
  categories:      CategoryScores;
  skills:          SkillsBreakdown;
  strengths:       string[];
  gaps:            string[];
  questions:       InterviewQuestion[];
  yearsExperience: number;
  requiredYears:   number;
}

export interface BulkScreeningResult {
  rank:   number;
  result: ScreeningResult;
  status: "success" | "error";
  error?: string;
}

export interface BulkScreeningResponse {
  results:        BulkScreeningResult[];
  totalProcessed: number;
  totalFailed:    number;
}

// ─── API error shape returned by the server ───────────────────────────────────

export interface ApiErrorResponse {
  error:    string;
  code:     string;
  details?: unknown;
}
