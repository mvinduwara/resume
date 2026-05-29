import type { Request, Response, NextFunction } from "express";
import multer from "multer";
import { ZodError } from "zod";
import { ClaudeServiceError } from "../services/claudeService";
import { UnsupportedFileTypeError, ParseError } from "../services/parseService";

// ─── Structured API error shape ───────────────────────────────────────────────

export interface ApiError {
  error: string;
  code: string;
  details?: unknown;
}

// ─── Error handler ────────────────────────────────────────────────────────────

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  const isDev = process.env.NODE_ENV === "development";

  // ── Zod validation errors ─────────────────────────────────────────────────
  if (err instanceof ZodError) {
    const details = err.issues.map((i) => ({
      field: i.path.join("."),
      message: i.message,
    }));
    res.status(400).json({
      error: "Validation failed",
      code: "VALIDATION_ERROR",
      details,
    } satisfies ApiError);
    return;
  }

  // ── Multer errors ─────────────────────────────────────────────────────────
  if (err instanceof multer.MulterError) {
    const messages: Record<string, string> = {
      LIMIT_FILE_SIZE: `File too large. Maximum allowed size is ${
        parseInt(process.env.MAX_FILE_SIZE ?? "10485760") / 1_048_576
      } MB.`,
      LIMIT_FILE_COUNT: "Too many files. Maximum is 10 resumes per batch.",
      LIMIT_UNEXPECTED_FILE:
        "Unsupported file type. Please upload PDF, DOCX, or TXT files only.",
    };
    res.status(400).json({
      error: messages[err.code] ?? err.message,
      code: `UPLOAD_${err.code}`,
    } satisfies ApiError);
    return;
  }

  // ── Unsupported file type ─────────────────────────────────────────────────
  if (err instanceof UnsupportedFileTypeError) {
    res.status(400).json({
      error: err.message,
      code: "UNSUPPORTED_FILE_TYPE",
    } satisfies ApiError);
    return;
  }

  // ── Parse error ───────────────────────────────────────────────────────────
  if (err instanceof ParseError) {
    res.status(422).json({
      error: err.message,
      code: "FILE_PARSE_ERROR",
    } satisfies ApiError);
    return;
  }

  // ── Claude service error ──────────────────────────────────────────────────
  if (err instanceof ClaudeServiceError) {
    res.status(502).json({
      error: "AI screening service error: " + err.message,
      code: "AI_SERVICE_ERROR",
    } satisfies ApiError);
    return;
  }

  // ── Unknown error ─────────────────────────────────────────────────────────
  const message =
    err instanceof Error ? err.message : "An unexpected server error occurred";

  console.error("[errorHandler] Unhandled error:", err);

  res.status(500).json({
    error: isDev ? message : "Internal server error",
    code: "INTERNAL_ERROR",
    ...(isDev && err instanceof Error ? { stack: err.stack } : {}),
  } satisfies ApiError);
}

// ─── 404 handler ─────────────────────────────────────────────────────────────

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    error: `Route ${req.method} ${req.path} not found`,
    code: "NOT_FOUND",
  } satisfies ApiError);
}
