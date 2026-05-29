import { Router, Request, Response, NextFunction } from "express";
import { uploadMultiple } from "../middleware/upload";
import { parseResume } from "../services/parseService";
import { screenResumesBulk } from "../services/claudeService";
import { bulkScreenRequestSchema } from "../utils/schemas";
import type { BulkScreeningResponse } from "../types/screening";

const router = Router();

/**
 * POST /api/bulk-screen
 *
 * Multipart form fields:
 *   resumes[]      — 1–10 Files (PDF, DOCX, TXT) — required
 *   jobDescription — string — required
 *
 * Returns: BulkScreeningResponse JSON
 */
router.post(
  "/",
  (req: Request, res: Response, next: NextFunction) => {
    uploadMultiple(req, res, (err) => {
      if (err) return next(err);
      next();
    });
  },
  async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      // ── 1. Validate body ───────────────────────────────────────────────────
      const body = bulkScreenRequestSchema.parse(req.body);

      // ── 2. Ensure at least one file ────────────────────────────────────────
      const files = req.files as Express.Multer.File[] | undefined;
      if (!files || files.length === 0) {
        res.status(400).json({
          error:
            "No resume files attached. Include files under the field name 'resumes'.",
          code: "MISSING_FILES",
        });
        return;
      }

      // ── 3. Parse all files to text (in parallel) ───────────────────────────
      const parseResults = await Promise.allSettled(
        files.map((f) =>
          parseResume(f.buffer, f.originalname, f.mimetype, f.size)
        )
      );

      // Separate successfully parsed from failed
      const inputs: Array<{
        resumeText: string;
        jobDescription: string;
        fileName: string;
      }> = [];
      const parseErrors: Array<{ fileName: string; error: string }> = [];

      parseResults.forEach((outcome, i) => {
        if (outcome.status === "fulfilled") {
          inputs.push({
            resumeText: outcome.value.text,
            jobDescription: body.jobDescription,
            fileName: outcome.value.fileName,
          });
        } else {
          parseErrors.push({
            fileName: files[i].originalname,
            error: (outcome.reason as Error).message,
          });
        }
      });

      // ── 4. Screen all parsed resumes with Claude ───────────────────────────
      const screenOutcomes = await screenResumesBulk(inputs);

      // ── 5. Merge parse errors + screening results, then sort by score ──────
      const allResults: BulkScreeningResponse["results"] = [];

      screenOutcomes.forEach((outcome, i) => {
        if (outcome.result) {
          allResults.push({ rank: 0, result: outcome.result, status: "success" });
        } else {
          allResults.push({
            rank: 0,
            result: {
              fileName: inputs[i].fileName,
              jobTitle: "N/A",
              overallScore: 0,
              categories: { skills: 0, experience: 0, education: 0, culture: 0 },
              skills: { matched: [], missing: [], bonus: [] },
              strengths: [],
              gaps: [],
              questions: [],
              yearsExperience: 0,
              requiredYears: 0,
            },
            status: "error",
            error: outcome.error,
          });
        }
      });

      // Add parse-failed entries
      parseErrors.forEach((pe) => {
        allResults.push({
          rank: 0,
          result: {
            fileName: pe.fileName,
            jobTitle: "N/A",
            overallScore: 0,
            categories: { skills: 0, experience: 0, education: 0, culture: 0 },
            skills: { matched: [], missing: [], bonus: [] },
            strengths: [],
            gaps: [],
            questions: [],
            yearsExperience: 0,
            requiredYears: 0,
          },
          status: "error",
          error: pe.error,
        });
      });

      // Sort successful results by score descending, errors go to the end
      allResults.sort((a, b) => {
        if (a.status === "error" && b.status !== "error") return 1;
        if (b.status === "error" && a.status !== "error") return -1;
        return b.result.overallScore - a.result.overallScore;
      });

      // Assign ranks (only successful ones get ranked)
      let rank = 1;
      allResults.forEach((r) => {
        if (r.status === "success") r.rank = rank++;
      });

      const totalFailed = allResults.filter((r) => r.status === "error").length;

      const response: BulkScreeningResponse = {
        results: allResults,
        totalProcessed: allResults.length - totalFailed,
        totalFailed,
      };

      res.status(200).json(response);
    } catch (err) {
      next(err);
    }
  }
);

export default router;
