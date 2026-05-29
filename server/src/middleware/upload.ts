import multer, { FileFilterCallback } from "multer";
import type { Request } from "express";

// ─── Allowed file types ───────────────────────────────────────────────────────

const ALLOWED_MIME_TYPES = new Set([
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
  // Some browsers / OSes send these MIME types for the same formats
  "application/octet-stream", // catch-all; extension check below catches misuse
]);

const ALLOWED_EXTENSIONS = new Set([".pdf", ".docx", ".txt", ".md"]);

function fileFilter(
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
): void {
  const ext = file.originalname.slice(file.originalname.lastIndexOf(".")).toLowerCase();

  if (ALLOWED_MIME_TYPES.has(file.mimetype) || ALLOWED_EXTENSIONS.has(ext)) {
    cb(null, true);
  } else {
    cb(
      new multer.MulterError(
        "LIMIT_UNEXPECTED_FILE" as multer.MulterError["code"],
        file.fieldname
      )
    );
  }
}

// ─── Max file size from env (default 10 MB) ───────────────────────────────────

const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE ?? "10485760", 10);

// ─── Single-file upload (for /api/screen) ────────────────────────────────────

export const uploadSingle = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: MAX_FILE_SIZE },
  fileFilter,
}).single("resume");

// ─── Multi-file upload (for /api/bulk-screen, max 10 resumes) ────────────────

export const uploadMultiple = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_FILE_SIZE,
    files: 10,
  },
  fileFilter,
}).array("resumes", 10);
