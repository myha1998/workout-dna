import jwt, { type JwtPayload } from "jsonwebtoken";
import type { NextFunction, Request, Response } from "express";
import { z } from "zod";

const accessTokenPayloadSchema = z.object({
  sub: z.string().uuid(),
  email: z.string().email().optional(),
  type: z.literal("access"),
});

function getAccessTokenSecret() {
  const secret = process.env.ACCESS_TOKEN_SECRET;

  if (!secret) {
    throw new Error("ACCESS_TOKEN_SECRET is not configured");
  }

  return secret;
}

function extractBearerToken(header: string | undefined) {
  if (!header?.startsWith("Bearer ")) {
    return null;
  }

  return header.slice("Bearer ".length).trim();
}

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  const token = extractBearerToken(req.header("authorization"));

  if (!token) {
    res.status(401).json({
      error: { code: "AUTH_TOKEN_MISSING", message: "Missing bearer access token." },
    });
    return;
  }

  try {
    const payload = jwt.verify(token, getAccessTokenSecret()) as JwtPayload;
    const parsedPayload = accessTokenPayloadSchema.parse(payload);

    req.auth = {
      userId: parsedPayload.sub,
      email: parsedPayload.email,
    };

    next();
  } catch {
    res.status(401).json({
      error: { code: "AUTH_TOKEN_INVALID", message: "Invalid or expired access token." },
    });
  }
}