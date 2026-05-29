import path from "path";
import type { ParsedResume } from "../types/screening";

// pdf-parse & mammoth are CJS modules; import with require to avoid TS issues
// eslint-disable-next-line @typescript-eslint/no-var-requires
const pdfParse = require("pdf-parse");
// eslint-disable-next-line @typescript-eslint/no-var-requires
const mammoth = require("mammoth");

// ─── Supported MIME / extension map ──────────────────────────────────────────

const SUPPORTED_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
]);

// ─── Public API ───────────────────────────────────────────────────────────────

/**
 * Extract raw text from an uploaded file buffer.
 * Supports PDF, DOCX, and plain-text (TXT / MD).
 */
export async function parseResume(
  buffer: Buffer,
  originalName: string,
  mimeType: string,
  sizeBytes: number
): Promise<ParsedResume> {
  const ext = path.extname(originalName).toLowerCase();
  const effectiveMime = mimeType || guessMimeFromExt(ext);

  if (!SUPPORTED_TYPES.has(effectiveMime) && !isSupportedExt(ext)) {
    throw new UnsupportedFileTypeError(
      `Unsupported file type: ${ext || mimeType}. Please upload a PDF, DOCX, or TXT file.`
    );
  }

  let text: string;

  try {
    if (effectiveMime === "application/pdf" || ext === ".pdf") {
      text = await parsePdf(buffer);
    } else if (
      effectiveMime ===
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
      ext === ".docx"
    ) {
      text = await parseDocx(buffer);
    } else {
      // Plain text
      text = buffer.toString("utf-8");
    }
  } catch (err) {
    if (err instanceof UnsupportedFileTypeError) throw err;
    throw new ParseError(
      `Failed to extract text from "${originalName}": ${(err as Error).message}`
    );
  }

  text = cleanText(text);

  if (text.length < 100) {
    throw new ParseError(
      `The file "${originalName}" appears to be empty or unreadable after text extraction. ` +
        "Please ensure it's not a scanned image-only PDF."
    );
  }

  // Cap at ~15 000 tokens worth of text to keep Claude prompt manageable
  const MAX_CHARS = 15_000;
  if (text.length > MAX_CHARS) {
    text = text.slice(0, MAX_CHARS) + "\n[... truncated for analysis ...]";
  }

  return {
    fileName: originalName,
    text,
    mimeType: effectiveMime,
    sizeBytes,
  };
}

// ─── Private helpers ──────────────────────────────────────────────────────────

async function parsePdf(buffer: Buffer): Promise<string> {
  const data = await pdfParse(buffer);
  return data.text as string;
}

async function parseDocx(buffer: Buffer): Promise<string> {
  const result = await mammoth.extractRawText({ buffer });
  return result.value as string;
}

/** Collapse excessive whitespace and remove non-printable chars */
function cleanText(raw: string): string {
  return raw
    .replace(/\r\n/g, "\n")
    .replace(/\r/g, "\n")
    .replace(/[ \t]{2,}/g, " ")      // collapse horizontal whitespace
    .replace(/\n{4,}/g, "\n\n\n")    // max 3 consecutive newlines
    .replace(/[^\x09\x0A\x0D\x20-\x7E\u00A0-\uFFFF]/g, " ") // remove control chars
    .trim();
}

function guessMimeFromExt(ext: string): string {
  const map: Record<string, string> = {
    ".pdf": "application/pdf",
    ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ".txt": "text/plain",
    ".md": "text/plain",
  };
  return map[ext] ?? "application/octet-stream";
}

function isSupportedExt(ext: string): boolean {
  return [".pdf", ".docx", ".txt", ".md"].includes(ext);
}

// ─── Custom errors ────────────────────────────────────────────────────────────

export class UnsupportedFileTypeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UnsupportedFileTypeError";
  }
}

export class ParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ParseError";
  }
}
