import { z } from "zod";

export const fitnessLevelSchema = z.enum(["beginner", "intermediate", "advanced"]);

export const updateProfileSchema = z
  .object({
    firstName: z.string().trim().min(1).max(100).optional(),
    lastName: z.string().trim().min(1).max(100).optional(),
    dateOfBirth: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable().optional(),
    gender: z.string().trim().max(20).nullable().optional(),
    heightCm: z.number().int().min(50).max(260).nullable().optional(),
    weightKg: z.number().positive().max(999.99).nullable().optional(),
    fitnessLevel: fitnessLevelSchema.optional(),
    goals: z.array(z.string().trim().min(1).max(50)).max(10).optional(),
    preferences: z.record(z.unknown()).nullable().optional(),
  })
  .strict();

export type UpdateProfileInput = z.infer<typeof updateProfileSchema>;