import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler";
import screeningRouter from "./routes/screening";
import bulkRouter from "./routes/bulk";
import healthRouter from "./routes/health";

// ─── App ──────────────────────────────────────────────────────────────────────

const app = express();

// ─── Security headers ─────────────────────────────────────────────────────────
app.use(
  helmet({
    // Allow the API to be called from browser clients
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);

// ─── CORS ─────────────────────────────────────────────────────────────────────
const allowedOrigins = (process.env.ALLOWED_ORIGINS ?? "http://localhost:5173")
  .split(",")
  .map((o) => o.trim())
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser tools (curl, Postman) and configured origins
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(new Error(`CORS: origin '${origin}' is not allowed`));
      }
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
    credentials: true,
  })
);

// ─── Body parsing (JSON + urlencoded for non-file fields) ─────────────────────
// Note: multipart/form-data is handled by multer per-route, not globally.
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));

// ─── Request logging ──────────────────────────────────────────────────────────
const logFormat =
  process.env.NODE_ENV === "production" ? "combined" : "dev";
app.use(morgan(logFormat));

// ─── Routes ───────────────────────────────────────────────────────────────────
app.use("/api/health", healthRouter);
app.use("/api/screen", screeningRouter);
app.use("/api/bulk-screen", bulkRouter);

// ─── 404 ──────────────────────────────────────────────────────────────────────
app.use(notFoundHandler);

// ─── Global error handler (must be last) ─────────────────────────────────────
// Express identifies error handlers by their 4-argument signature.
// eslint-disable-next-line @typescript-eslint/no-unused-vars
app.use(errorHandler);

export default app;
