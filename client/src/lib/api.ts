import type { ScreeningResult, BulkScreeningResponse } from "@/types/screening";

// ─── Base URL ─────────────────────────────────────────────────────────────────
// In development Vite proxies /api → http://localhost:3001 (see vite.config.ts).
// In production set VITE_API_BASE_URL in your .env to the deployed API origin.
const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "";

// ─── Error class ──────────────────────────────────────────────────────────────

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    public readonly code: string,
    message: string,
    public readonly details?: unknown
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (res.ok) {
    return res.json() as Promise<T>;
  }

  let body: { error?: string; code?: string; details?: unknown } = {};
  try {
    body = await res.json();
  } catch {
    // ignore parse error
  }

  throw new ApiError(
    res.status,
    body.code ?? "UNKNOWN_ERROR",
    body.error ?? `Request failed with status ${res.status}`,
    body.details
  );
}

// ─── POST /api/screen ─────────────────────────────────────────────────────────

/**
 * Screen a single resume file against a job description.
 * Sends multipart/form-data with fields: resume (File) + jobDescription (string).
 */
export async function screenResume(
  resumeFile: File,
  jobDescription: string,
  signal?: AbortSignal
): Promise<ScreeningResult> {
  const formData = new FormData();
  formData.append("resume", resumeFile);
  formData.append("jobDescription", jobDescription);

  const res = await fetch(`${API_BASE}/api/screen`, {
    method: "POST",
    body: formData,
    signal,
  });

  return handleResponse<ScreeningResult>(res);
}

// ─── POST /api/bulk-screen ────────────────────────────────────────────────────

/**
 * Screen up to 10 resume files in a single batch request.
 * Sends multipart/form-data with fields: resumes[] (File[]) + jobDescription (string).
 */
export async function screenResumesBulk(
  resumeFiles: File[],
  jobDescription: string,
  signal?: AbortSignal
): Promise<BulkScreeningResponse> {
  const formData = new FormData();
  formData.append("jobDescription", jobDescription);
  resumeFiles.forEach((f) => formData.append("resumes", f));

  const res = await fetch(`${API_BASE}/api/bulk-screen`, {
    method: "POST",
    body: formData,
    signal,
  });

  return handleResponse<BulkScreeningResponse>(res);
}

// ─── GET /api/health ──────────────────────────────────────────────────────────

export async function checkHealth(): Promise<{ status: string; uptime: number }> {
  const res = await fetch(`${API_BASE}/api/health`);
  return handleResponse(res);
}
