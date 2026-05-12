import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../auth/require-auth.js";
import * as progressService from "./progress.service.js";
import { 
  createProgressionSchema, 
  progressionParamsSchema,
  progressionQuerySchema 
} from "./progress.schemas.js";

const router = Router();

router.use(requireAuth);

router.get("/", async (req, res) => {
  try {
    const query = progressionQuerySchema.parse(req.query);
    const result = await progressService.getProgressions(
      req.auth.userId,
      query.exerciseId,
      query.type,
      query.limit
    );
    res.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        error: { code: "INVALID_QUERY", message: "Invalid query parameters", issues: error.errors },
      });
      return;
    }
    console.error("Get progressions error:", error);
    res.status(500).json({
      error: { code: "INTERNAL_ERROR", message: "Failed to get progressions" },
    });
  }
});

router.get("/summary", async (req, res) => {
  try {
    const result = await progressService.getProgressSummary(req.auth.userId);
    res.json(result);
  } catch (error) {
    console.error("Get progress summary error:", error);
    res.status(500).json({
      error: { code: "INTERNAL_ERROR", message: "Failed to get progress summary" },
    });
  }
});

router.get("/trend/:exerciseId", async (req, res) => {
  try {
    const { exerciseId } = req.params;
    const type = req.query.type as string;
    
    if (!type || !["strength", "endurance", "flexibility"].includes(type)) {
      res.status(400).json({
        error: { code: "INVALID_QUERY", message: "Missing or invalid type parameter" },
      });
      return;
    }

    const result = await progressService.getProgressionTrend(req.auth.userId, exerciseId, type);
    res.json(result);
  } catch (error) {
    console.error("Get progression trend error:", error);
    res.status(500).json({
      error: { code: "INTERNAL_ERROR", message: "Failed to get progression trend" },
    });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = createProgressionSchema.parse(req.body);
    const result = await progressService.createProgression(req.auth.userId, body);
    res.status(201).json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        error: { code: "INVALID_PROGRESSION_INPUT", message: "Progression payload is invalid", issues: error.errors },
      });
      return;
    }
    console.error("Create progression error:", error);
    res.status(500).json({
      error: { code: "INTERNAL_ERROR", message: "Failed to create progression" },
    });
  }
});

router.delete("/:progressionId", async (req, res) => {
  try {
    const params = progressionParamsSchema.parse(req.params);
    const deleted = await progressService.deleteProgression(req.auth.userId, params.progressionId);
    
    if (!deleted) {
      res.status(404).json({
        error: { code: "PROGRESSION_NOT_FOUND", message: "Progression not found" },
      });
      return;
    }
    
    res.json({ deleted: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        error: { code: "INVALID_PARAMS", message: "Invalid progression ID", issues: error.errors },
      });
      return;
    }
    console.error("Delete progression error:", error);
    res.status(500).json({
      error: { code: "INTERNAL_ERROR", message: "Failed to delete progression" },
    });
  }
});

export default router;