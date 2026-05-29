import { z } from "zod";

// ─── Shared field validators ──────────────────────────────────────────────────

export const jobDescriptionSchema = z
  .string()
  .min(50, "Job description must be at least 50 characters")
  .max(12_000, "Job description must be under 12 000 characters")
  .trim();

// ─── POST /api/screen ─────────────────────────────────────────────────────────
// Body is multipart/form-data; the `jobDescription` field is a text string.

export const screenRequestSchema = z.object({
  jobDescription: jobDescriptionSchema,
});

export type ScreenRequestInput = z.infer<typeof screenRequestSchema>;

// ─── POST /api/bulk-screen ────────────────────────────────────────────────────

export const bulkScreenRequestSchema = z.object({
  jobDescription: jobDescriptionSchema,
});

export type BulkScreenRequestInput = z.infer<typeof bulkScreenRequestSchema>;

// ─── Claude response shape (what we ask Claude to return as JSON) ─────────────

export const categoryScoresSchema = z.object({
  skills: z.number().min(0).max(100),
  experience: z.number().min(0).max(100),
  education: z.number().min(0).max(100),
  culture: z.number().min(0).max(100),
});

export const skillsBreakdownSchema = z.object({
  matched: z.array(z.string()),
  missing: z.array(z.string()),
  bonus: z.array(z.string()),
});

export const interviewQuestionSchema = z.object({
  category: z.string(),
  text: z.string(),
});

export const claudeScreeningResponseSchema = z.object({
  jobTitle: z.string(),
  overallScore: z.number().min(0).max(100),
  categories: categoryScoresSchema,
  skills: skillsBreakdownSchema,
  strengths: z.array(z.string()).min(1).max(8),
  gaps: z.array(z.string()).min(0).max(8),
  questions: z.array(interviewQuestionSchema).min(3).max(8),
  yearsExperience: z.number().min(0),
  requiredYears: z.number().min(0),
});

export type ClaudeScreeningResponse = z.infer<typeof claudeScreeningResponseSchema>;
