import Anthropic from "@anthropic-ai/sdk";
import { claudeScreeningResponseSchema } from "../utils/schemas";
import type { ClaudeScreeningInput, ScreeningResult } from "../types/screening";

// ─── Client (singleton) ───────────────────────────────────────────────────────

let _client: Anthropic | null = null;

function getClient(): Anthropic {
  if (!_client) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) {
      throw new Error(
        "ANTHROPIC_API_KEY is not set. Add it to packages/server/.env"
      );
    }
    _client = new Anthropic({ apiKey });
  }
  return _client;
}

// ─── Model config ─────────────────────────────────────────────────────────────

const MODEL = "claude-sonnet-4-20250514";
const MAX_TOKENS = 2048;

// ─── Prompt builder ───────────────────────────────────────────────────────────

function buildSystemPrompt(): string {
  return `You are ResumeIQ, an expert AI talent screener with deep knowledge of hiring best practices, skills assessment, and candidate evaluation.

Your task is to analyse a candidate's resume against a job description and return a structured JSON screening report.

## Scoring rules
- All numeric scores are integers 0-100. Be honest and calibrated — a 90+ score means the candidate is exceptional for the role.
- overallScore is a weighted composite: skills (35%) + experience (30%) + education (20%) + culture (15%).
- Round all scores to the nearest integer.

## Output contract
Respond with ONLY a valid JSON object — no preamble, no markdown fences, no trailing text.
The JSON must match this exact shape:

{
  "jobTitle": "string — infer the role from the JD if not explicit",
  "overallScore": number,
  "categories": {
    "skills": number,
    "experience": number,
    "education": number,
    "culture": number
  },
  "skills": {
    "matched": ["array of skills explicitly present in resume AND required by JD"],
    "missing": ["array of skills required by JD that are absent or unclear in resume"],
    "bonus": ["array of skills in resume that are not required but add value"]
  },
  "strengths": ["2-5 concise positive observations about the candidate for this role"],
  "gaps": ["1-4 honest gaps or concerns. Empty array [] if none."],
  "questions": [
    { "category": "string", "text": "string" }
  ],
  "yearsExperience": number,
  "requiredYears": number
}

## Question categories to use (pick 3-6 that fit)
Technical Depth | System Design | Behavioral | Leadership | Problem Solving | Domain Fit | Culture Fit | Growth Mindset

## Important
- Be specific. Reference actual content from the resume and JD, not generic filler.
- Skills arrays should list tool/technology names, not vague phrases.
- Questions must be tailored to THIS candidate's background and THIS role — not generic HR questions.
- If the resume text is insufficient to evaluate a dimension, score conservatively (40-55) and note it in gaps.`;
}

function buildUserPrompt(input: ClaudeScreeningInput): string {
  return `## Job Description
${input.jobDescription}

---

## Resume: ${input.fileName}
${input.resumeText}

---

Screen this candidate and return the JSON report.`;
}

// ─── Core screening function ──────────────────────────────────────────────────

/**
 * Send resume + JD to Claude and return a fully validated ScreeningResult.
 * Throws ClaudeServiceError on API or parsing failures.
 */
export async function screenResume(
  input: ClaudeScreeningInput
): Promise<ScreeningResult> {
  const client = getClient();

  let rawJson: string;

  try {
    const message = await client.messages.create({
      model: MODEL,
      max_tokens: MAX_TOKENS,
      system: buildSystemPrompt(),
      messages: [
        {
          role: "user",
          content: buildUserPrompt(input),
        },
      ],
    });

    const block = message.content[0];
    if (!block || block.type !== "text") {
      throw new ClaudeServiceError("Claude returned an unexpected response format.");
    }

    rawJson = block.text.trim();
  } catch (err) {
    if (err instanceof ClaudeServiceError) throw err;
    throw new ClaudeServiceError(
      `Claude API request failed: ${(err as Error).message}`
    );
  }

  // Strip any accidental markdown fences Claude might have added
  rawJson = stripMarkdownFences(rawJson);

  // Parse JSON
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    throw new ClaudeServiceError(
      "Claude returned invalid JSON. Raw response:\n" + rawJson.slice(0, 500)
    );
  }

  // Validate against schema
  const validation = claudeScreeningResponseSchema.safeParse(parsed);
  if (!validation.success) {
    const issues = validation.error.issues
      .map((i) => `  • ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new ClaudeServiceError(
      `Claude response failed schema validation:\n${issues}`
    );
  }

  const data = validation.data;

  // Clamp all scores to [0, 100]
  const clamp = (n: number) => Math.min(100, Math.max(0, Math.round(n)));

  return {
    fileName: input.fileName,
    jobTitle: data.jobTitle,
    overallScore: clamp(data.overallScore),
    categories: {
      skills: clamp(data.categories.skills),
      experience: clamp(data.categories.experience),
      education: clamp(data.categories.education),
      culture: clamp(data.categories.culture),
    },
    skills: {
      matched: data.skills.matched,
      missing: data.skills.missing,
      bonus: data.skills.bonus,
    },
    strengths: data.strengths,
    gaps: data.gaps,
    questions: data.questions,
    yearsExperience: Math.max(0, Math.round(data.yearsExperience)),
    requiredYears: Math.max(0, Math.round(data.requiredYears)),
  };
}

/**
 * Screen multiple resumes in parallel (with concurrency cap to respect API limits).
 */
export async function screenResumesBulk(
  inputs: ClaudeScreeningInput[],
  concurrency = 3
): Promise<Array<{ result?: ScreeningResult; error?: string }>> {
  const results: Array<{ result?: ScreeningResult; error?: string }> = new Array(
    inputs.length
  );

  // Process in batches of `concurrency`
  for (let i = 0; i < inputs.length; i += concurrency) {
    const batch = inputs.slice(i, i + concurrency);
    const settled = await Promise.allSettled(batch.map((inp) => screenResume(inp)));

    settled.forEach((outcome, j) => {
      const idx = i + j;
      if (outcome.status === "fulfilled") {
        results[idx] = { result: outcome.value };
      } else {
        results[idx] = { error: (outcome.reason as Error).message };
      }
    });
  }

  return results;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function stripMarkdownFences(text: string): string {
  // Remove ```json ... ``` or ``` ... ``` wrappers
  return text
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/i, "")
    .trim();
}

// ─── Custom error ─────────────────────────────────────────────────────────────

export class ClaudeServiceError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ClaudeServiceError";
  }
}
