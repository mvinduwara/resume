// ─── Screening Types ──────────────────────────────────────────────────────────
// Shared between the Claude service, route handlers, and API response shape.
// The frontend consumes the ScreeningResult interface directly.

export interface SkillsBreakdown {
  matched: string[];
  missing: string[];
  bonus: string[];
}

export interface CategoryScores {
  /** 0-100: how well the candidate's skills align with JD requirements */
  skills: number;
  /** 0-100: years + depth of relevant experience vs. what's required */
  experience: number;
  /** 0-100: educational background relative to job requirements */
  education: number;
  /** 0-100: soft skills, values alignment, and culture signals */
  culture: number;
}

export interface InterviewQuestion {
  /** Short category label, e.g. "Technical Depth" */
  category: string;
  /** Full question text */
  text: string;
}

export interface ScreeningResult {
  /** Name of the uploaded file */
  fileName: string;
  /** Job title extracted or inferred from the job description */
  jobTitle: string;
  /** 0-100 composite match score */
  overallScore: number;
  /** Per-dimension breakdown */
  categories: CategoryScores;
  /** Skills analysis */
  skills: SkillsBreakdown;
  /** Positive observations about the candidate */
  strengths: string[];
  /** Missing or underdeveloped areas */
  gaps: string[];
  /** AI-generated interview questions tailored to this candidate + role */
  questions: InterviewQuestion[];
  /** Candidate's apparent years of experience */
  yearsExperience: number;
  /** Required years from the job description */
  requiredYears: number;
}

// ─── Request / Response DTOs ─────────────────────────────────────────────────

export interface ScreeningRequestBody {
  jobDescription: string;
}

export interface BulkScreeningResult {
  rank: number;
  result: ScreeningResult;
  /** Processing status for each file */
  status: "success" | "error";
  error?: string;
}

export interface BulkScreeningResponse {
  results: BulkScreeningResult[];
  totalProcessed: number;
  totalFailed: number;
}

// ─── Internal Service Types ───────────────────────────────────────────────────

export interface ParsedResume {
  fileName: string;
  text: string;
  mimeType: string;
  sizeBytes: number;
}

export interface ClaudeScreeningInput {
  resumeText: string;
  jobDescription: string;
  fileName: string;
}
