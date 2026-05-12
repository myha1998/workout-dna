import "dotenv/config";
import express, { type ErrorRequestHandler } from "express";
import helmet from "helmet";
import cors from "cors";
import { profileRouter } from "./profile/profile.routes.js";
import equipmentRouter from "./equipment/equipment.routes.js";
import progressRouter from "./progress/progress.routes.js";
import { apiLimiter, authLimiter } from "./lib/rate-limit.js";

const app = express();
const port = Number(process.env.PORT ?? 4000);

// Security headers with custom configuration
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", "data:"],
      connectSrc: ["'self'"],
      fontSrc: ["'self'"],
      objectSrc: ["'none'"],
      mediaSrc: ["'self'"],
      frameSrc: ["'none'"],
    },
  },
  hsts: {
    maxAge: 31536000, // 1 year
    includeSubDomains: true,
    preload: true,
  },
  referrerPolicy: { policy: "strict-origin-when-cross-origin" },
  crossOriginEmbedderPolicy: false,
}));

// CORS configuration
app.use(cors({
  origin: process.env.CORS_ORIGIN || true, // Allow all in dev, configure in prod
  credentials: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));

// Body parsing with size limits
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));

// Health check endpoint (no rate limit)
app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "workout-dna-backend", timestamp: new Date().toISOString() });
});

// Apply API rate limiter to all /api routes
app.use("/api", apiLimiter);

// Public routes (would apply authLimiter when auth endpoints exist)
// app.use("/api/auth", authLimiter);

app.use("/api/profile", profileRouter);
app.use("/api/equipment", equipmentRouter);
app.use("/api/progress", progressRouter);

// 404 handler
app.use((_req, res) => {
  res.status(404).json({
    error: { code: "NOT_FOUND", message: "Endpoint not found" },
  });
});

// Global error handler
const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  console.error("Unhandled error:", error);

  // Don't expose internal errors in production
  const message = process.env.NODE_ENV === "production" 
    ? "Something went wrong." 
    : error.message;

  res.status(500).json({
    error: { code: "INTERNAL_SERVER_ERROR", message },
  });
};

app.use(errorHandler);

app.listen(port, () => {
  console.log(`Workout DNA backend listening on port ${port}`);
  console.log(`Environment: ${process.env.NODE_ENV || "development"}`);
});