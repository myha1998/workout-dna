import { z } from "zod";

export const equipmentTypeEnum = z.enum([
  "dumbbells",
  "barbell",
  "kettlebell",
  "resistance_bands",
  "pull_up_bar",
  "bench",
  "cable_machine",
  "smith_machine",
  "leg_press",
  "bodyweight_only",
]);

const equipmentBaseSchema = z.object({
  equipmentType: equipmentTypeEnum,
  weightMin: z.number().positive().optional(),
  weightMax: z.number().positive().optional(),
  weightIncrement: z.number().positive().optional(),
  quantity: z.number().int().positive().default(1),
  brand: z.string().max(100).optional(),
  model: z.string().max(100).optional(),
  purchaseDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  notes: z.string().optional(),
});

export const createEquipmentSchema = equipmentBaseSchema.refine(
  (data) => !data.weightMin || !data.weightMax || data.weightMin <= data.weightMax,
  { message: "weightMin must be less than or equal to weightMax" }
);

export const updateEquipmentSchema = equipmentBaseSchema.omit({
  equipmentType: true,
}).partial();

export const equipmentParamsSchema = z.object({
  equipmentId: z.string().uuid(),
});

export const equipmentSelectionSchema = z.object({
  equipmentTypes: z.array(equipmentTypeEnum).min(1),
});

export type CreateEquipmentInput = z.infer<typeof createEquipmentSchema>;
export type UpdateEquipmentInput = z.infer<typeof updateEquipmentSchema>;
export type EquipmentParams = z.infer<typeof equipmentParamsSchema>;
export type EquipmentSelection = z.infer<typeof equipmentSelectionSchema>;