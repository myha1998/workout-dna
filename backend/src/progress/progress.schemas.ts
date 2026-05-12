import { z } from "zod";

export const progressionTypeEnum = z.enum(["strength", "endurance", "flexibility"]);

export const createProgressionSchema = z.object({
  exerciseId: z.string().uuid().optional(),
  progressionType: progressionTypeEnum,
  metricValue: z.number().positive(),
  metricUnit: z.string().max(20),
  achievedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  notes: z.string().optional(),
});

export const progressionParamsSchema = z.object({
  progressionId: z.string().uuid(),
});

export const progressionQuerySchema = z.object({
  exerciseId: z.string().uuid().optional(),
  type: progressionTypeEnum.optional(),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export type CreateProgressionInput = z.infer<typeof createProgressionSchema>;
export type ProgressionParams = z.infer<typeof progressionParamsSchema>;
export type ProgressionQuery = z.infer<typeof progressionQuerySchema>;