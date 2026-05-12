import rateLimit from "express-rate-limit";

export const apiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    // Use user ID if authenticated, otherwise fall back to IP
    return req.auth?.userId || req.ip || "unknown";
  },
  handler: (req, res) => {
    res.status(429).json({
      error: {
        code: "RATE_LIMIT_EXCEEDED",
        message: "Too many requests. Please try again later.",
        retryAfter: 60,
      },
    });
  },
});

export const authLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    // Use IP for auth endpoints to prevent brute force
    return req.ip || "unknown";
  },
  handler: (req, res) => {
    res.status(429).json({
      error: {
        code: "AUTH_RATE_LIMIT_EXCEEDED",
        message: "Too many authentication attempts. Please try again later.",
        retryAfter: 60,
      },
    });
  },
});

export const strictApiLimiter = rateLimit({
  windowMs: 60 * 1000, // 1 minute
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  keyGenerator: (req) => {
    return req.auth?.userId || req.ip || "unknown";
  },
  handler: (req, res) => {
    res.status(429).json({
      error: {
        code: "STRICT_RATE_LIMIT_EXCEEDED",
        message: "Excessive API usage detected.",
        retryAfter: 60,
      },
    });
  },
});