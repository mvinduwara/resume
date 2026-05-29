import { Router } from "express";

const router = Router();

/**
 * GET /api/health
 * Lightweight liveness probe — used by load balancers and monitoring.
 */
router.get("/", (_req, res) => {
  res.status(200).json({
    status: "ok",
    service: "resume-iq-api",
    version: process.env.npm_package_version ?? "1.0.0",
    timestamp: new Date().toISOString(),
    uptime: Math.floor(process.uptime()),
    environment: process.env.NODE_ENV ?? "development",
  });
});

export default router;
