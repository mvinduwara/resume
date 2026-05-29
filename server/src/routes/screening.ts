import { Router, Request, Response, NextFunction } from "express";
import { uploadSingle } from "../middleware/upload";
import { parseResume } from "../services/parseService";
import { screenResume } from "../services/claudeService";
import { screenRequestSchema } from "../utils/schemas";

const router = Router();

/**
 * POST /api/screen
 *
 * Multipart form fields:
 *   resume       — File (PDF, DOCX, TXT) — required
 *   jobDescription — string — required
 *
 * Returns: ScreeningResult JSON
 */
router.post(
  "/",
  (req: Request, res: Response, next: NextFunction) => {
    // Run multer first so req.file is populated before validation
    uploadSingle(req, res, (err) => {
      if (err) return next(err);
      next();
    });
  },
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // ── 1. Validate request body fields ────────────────────────────────────
      const body = screenRequestSchema.parse(req.body);

      // ── 2. Ensure file was attached ────────────────────────────────────────
      if (!req.file) {
        res.status(400).json({
          error: "No resume file attached. Include a file under the field name 'resume'.",
          code: "MISSING_FILE",
        });
        return;
      }

      // ── 3. Parse file → plain text ─────────────────────────────────────────
      const parsed = await parseResume(
        req.file.buffer,
        req.file.originalname,
        req.file.mimetype,
        req.file.size
      );

      // ── 4. Screen with Claude ──────────────────────────────────────────────
      const result = await screenResume({
        resumeText: parsed.text,
        jobDescription: body.jobDescription,
        fileName: parsed.fileName,
      });

      res.status(200).json(result);
    } catch (err) {
      next(err);
    }
  }
);

export default router;
