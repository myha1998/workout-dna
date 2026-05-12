import { Router } from "express";
import { ZodError } from "zod";
import { requireAuth } from "../auth/require-auth.js";
import { getProfile, updateProfile } from "./profile.service.js";
import { updateProfileSchema } from "./profile.schemas.js";

export const profileRouter = Router();

profileRouter.use(requireAuth);

profileRouter.get("/", async (req, res, next) => {
  try {
    const userId = req.auth?.userId;

    if (!userId) {
      res.status(401).json({
        error: { code: "AUTH_REQUIRED", message: "Authentication is required." },
      });
      return;
    }

    const profile = await getProfile(userId);

    if (!profile) {
      res.status(404).json({
        error: { code: "PROFILE_NOT_FOUND", message: "Profile not found." },
      });
      return;
    }

    res.json({ profile });
  } catch (error) {
    next(error);
  }
});

profileRouter.put("/", async (req, res, next) => {
  try {
    const userId = req.auth?.userId;

    if (!userId) {
      res.status(401).json({
        error: { code: "AUTH_REQUIRED", message: "Authentication is required." },
      });
      return;
    }

    const input = updateProfileSchema.parse(req.body);
    const profile = await updateProfile(userId, input);

    res.json({ profile });
  } catch (error) {
    if (error instanceof ZodError) {
      res.status(400).json({
        error: {
          code: "INVALID_PROFILE_INPUT",
          message: "Profile payload is invalid.",
          issues: error.issues,
        },
      });
      return;
    }

    next(error);
  }
});