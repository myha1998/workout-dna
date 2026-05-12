import { describe, it, expect, vi } from "vitest";
import { 
  createEquipmentSchema, 
  updateEquipmentSchema,
  equipmentParamsSchema,
  equipmentSelectionSchema
} from "./equipment.schemas.js";

describe("Equipment Schemas", () => {
  describe("createEquipmentSchema", () => {
    it("should validate valid equipment input", () => {
      const validInput = {
        equipmentType: "dumbbells",
        weightMin: 5,
        weightMax: 50,
        weightIncrement: 5,
        quantity: 2,
        brand: "Rogue",
        model: "Hex",
        purchaseDate: "2026-01-15",
        notes: "Test notes",
      };

      const result = createEquipmentSchema.safeParse(validInput);
      expect(result.success).toBe(true);
    });

    it("should accept minimal input with only equipmentType", () => {
      const minimalInput = {
        equipmentType: "bodyweight_only",
      };

      const result = createEquipmentSchema.safeParse(minimalInput);
      expect(result.success).toBe(true);
    });

    it("should reject invalid equipment type", () => {
      const invalidInput = {
        equipmentType: "invalid_type",
      };

      const result = createEquipmentSchema.safeParse(invalidInput);
      expect(result.success).toBe(false);
    });

    it("should reject weightMin > weightMax", () => {
      const invalidInput = {
        equipmentType: "dumbbells",
        weightMin: 50,
        weightMax: 5,
      };

      const result = createEquipmentSchema.safeParse(invalidInput);
      expect(result.success).toBe(false);
    });

    it("should reject negative weight values", () => {
      const invalidInput = {
        equipmentType: "dumbbells",
        weightMin: -5,
      };

      const result = createEquipmentSchema.safeParse(invalidInput);
      expect(result.success).toBe(false);
    });

    it("should reject invalid date format", () => {
      const invalidInput = {
        equipmentType: "dumbbells",
        purchaseDate: "15/01/2026",
      };

      const result = createEquipmentSchema.safeParse(invalidInput);
      expect(result.success).toBe(false);
    });
  });

  describe("updateEquipmentSchema", () => {
    it("should validate partial update input", () => {
      const partialInput = {
        weightMin: 10,
        notes: "Updated notes",
      };

      const result = updateEquipmentSchema.safeParse(partialInput);
      expect(result.success).toBe(true);
    });

    it("should allow empty partial update", () => {
      const emptyInput = {};

      const result = updateEquipmentSchema.safeParse(emptyInput);
      expect(result.success).toBe(true);
    });
  });

  describe("equipmentParamsSchema", () => {
    it("should validate valid UUID", () => {
      const validParams = {
        equipmentId: "123e4567-e89b-12d3-a456-426614174000",
      };

      const result = equipmentParamsSchema.safeParse(validParams);
      expect(result.success).toBe(true);
    });

    it("should reject invalid UUID", () => {
      const invalidParams = {
        equipmentId: "not-a-uuid",
      };

      const result = equipmentParamsSchema.safeParse(invalidParams);
      expect(result.success).toBe(false);
    });
  });

  describe("equipmentSelectionSchema", () => {
    it("should validate array of equipment types", () => {
      const validSelection = {
        equipmentTypes: ["dumbbells", "barbell", "bodyweight_only"],
      };

      const result = equipmentSelectionSchema.safeParse(validSelection);
      expect(result.success).toBe(true);
    });

    it("should reject empty array", () => {
      const emptySelection = {
        equipmentTypes: [],
      };

      const result = equipmentSelectionSchema.safeParse(emptySelection);
      expect(result.success).toBe(false);
    });
  });
});