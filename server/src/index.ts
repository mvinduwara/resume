import "dotenv/config"; // must be first — populates process.env before any other import
import http from "http";
import app from "./app";

// ─── Config ───────────────────────────────────────────────────────────────────

const PORT = parseInt(process.env.PORT ?? "3001", 10);
const HOST = process.env.HOST ?? "0.0.0.0";

// ─── Validate required environment variables ──────────────────────────────────

const REQUIRED_VARS = ["ANTHROPIC_API_KEY"];
const missing = REQUIRED_VARS.filter((v) => !process.env[v]);
if (missing.length > 0) {
  console.error(
    `[startup] ✗ Missing required environment variables: ${missing.join(", ")}\n` +
      `         Copy packages/server/.env.example → packages/server/.env and fill in the values.`
  );
  process.exit(1);
}

// ─── Create and start server ──────────────────────────────────────────────────

const server = http.createServer(app);

server.listen(PORT, HOST, () => {
  const env = process.env.NODE_ENV ?? "development";
  console.log(`\n  ◈ ResumeIQ API`);
  console.log(`  ─────────────────────────────────────────`);
  console.log(`  ✓ Listening on  http://${HOST}:${PORT}`);
  console.log(`  ✓ Environment   ${env}`);
  console.log(`  ✓ Health check  http://localhost:${PORT}/api/health`);
  console.log(`  ─────────────────────────────────────────\n`);
});

// ─── Graceful shutdown ────────────────────────────────────────────────────────

function shutdown(signal: string) {
  console.log(`\n[shutdown] Received ${signal}. Closing server gracefully…`);

  server.close((err) => {
    if (err) {
      console.error("[shutdown] Error during server close:", err);
      process.exit(1);
    }
    console.log("[shutdown] Server closed. Goodbye!");
    process.exit(0);
  });

  // Force kill if close takes too long (e.g., hung connections)
  setTimeout(() => {
    console.error("[shutdown] Forceful exit after 10s timeout.");
    process.exit(1);
  }, 10_000).unref();
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));

// ─── Unhandled rejections / exceptions ────────────────────────────────────────

process.on("unhandledRejection", (reason) => {
  console.error("[process] Unhandled Promise rejection:", reason);
});

process.on("uncaughtException", (err) => {
  console.error("[process] Uncaught exception:", err);
  process.exit(1);
});
