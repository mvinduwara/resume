import { z } from "zod";

export const jobDescriptionSchema = z
  .string()
  .min(50, "Job description must be at least 50 characters")
  .max(12_000, "Job description must be under 12 000 characters")
  .trim();

export const categoryScoresSchema = z.object({
  skills:     z.number().int().min(0).max(100),
  experience: z.number().int().min(0).max(100),
  education:  z.number().int().min(0).max(100),
  culture:    z.number().int().min(0).max(100),
});

export const skillsBreakdownSchema = z.object({
  matched: z.array(z.string()),
  missing: z.array(z.string()),
  bonus:   z.array(z.string()),
});

export const interviewQuestionSchema = z.object({
  category: z.string().min(1),
  text:     z.string().min(1),
});

export const screeningResultSchema = z.object({
  fileName:        z.string(),
  jobTitle:        z.string(),
  overallScore:    z.number().int().min(0).max(100),
  categories:      categoryScoresSchema,
  skills:          skillsBreakdownSchema,
  strengths:       z.array(z.string()),
  gaps:            z.array(z.string()),
  questions:       z.array(interviewQuestionSchema).min(1),
  yearsExperience: z.number().min(0),
  requiredYears:   z.number().min(0),
});

// Claude's raw JSON response schema (used only by the server)
export const claudeResponseSchema = screeningResultSchema
  .omit({ fileName: true })
  .extend({
    jobTitle: z.string(),
    strengths: z.array(z.string()).min(1).max(8),
    gaps:      z.array(z.string()).max(8),
    questions: z.array(interviewQuestionSchema).min(3).max(8),
  });

export type ClaudeResponse = z.infer<typeof claudeResponseSchema>;
