import express from "express";
import cors from "cors";
import analyze from "./documents/analyze.js";
import ask from "./documents/ask.js";
import extract from "./documents/extract.js";
import verify from "./legal/verify.js";

const app = express();
const port = Number(process.env.PORT || 8080);
const configuredOrigins = (process.env.FRONTEND_ORIGIN || "")
  .split(",").map(value => value.trim()).filter(Boolean);
const allowedOrigins = new Set(configuredOrigins.length
  ? configuredOrigins
  : ["http://localhost:5173", "http://localhost:4173"]);

app.disable("x-powered-by");

// Log request arrival and completion without recording query strings,
// request bodies, uploaded files, credentials, or other document contents.
app.use((req, res, next) => {
  const startedAt = Date.now();
  const origin = req.get("origin") || "none";
  const route = req.path;

  console.log(`[request] ${req.method} ${route} origin=${origin}`);

  res.on("finish", () => {
    console.log(
      `[response] ${req.method} ${route} status=${res.statusCode} duration_ms=${Date.now() - startedAt}`
    );
  });

  res.on("close", () => {
    if (!res.writableFinished) {
      console.warn(
        `[request-aborted] ${req.method} ${route} duration_ms=${Date.now() - startedAt}`
      );
    }
  });

  next();
});

app.use(express.json({ limit: "2mb" }));
app.use(cors({
  origin(origin, callback) {
    // Native clients and health probes may omit Origin. Browser origins must
    // be explicitly configured for production deployments.
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(null, false);
  }
}));

app.get("/health", (_req, res) => res.status(200).json({
  ok: true,
  service: "ellabrief-api",
  timestamp: new Date().toISOString()
}));

app.post("/api/documents/analyze", analyze);
app.post("/api/documents/ask", ask);
app.post("/api/documents/extract", extract);
app.post("/api/legal/verify", verify);

app.use((error, _req, res, _next) => {
  console.error("[api]", error?.message || error);
  if (res.headersSent) return res.end();
  res.status(500).json({ error: "The request could not be completed. Please try again." });
});

app.listen(port, "0.0.0.0", () => {
  console.log(`EllaBrief API listening on port ${port}`);
});
