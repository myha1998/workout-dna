import { describe, it, expect } from "vitest";
import { 
  createProgressionSchema,
  progressionParamsSchema,
  progressionQuerySchema
} from "./progress.schemas.js";

describe("Progress Schemas", () => {
  describe("createProgressionSchema", () => {
    it("should validate valid progression input", () => {
      const validInput = {
        exerciseId: "123e4567-e89b-12d3-a456-426614174000",
        progressionType: "strength",
        metricValue: 100,
        metricUnit: "kg",
        achievedAt: "2026-05-10",
        notes: "New PR",
      };

      const result = createProgressionSchema.safeParse(validInput);
      expect(result.success).toBe(true);
    });

    it("should validate input without exerciseId", () => {
      const validInput = {
        progressionType: "endurance",
        metricValue: 30,
        metricUnit: "minutes",
        achievedAt: "2026-05-10",
      };

      const result = createProgressionSchema.safeParse(validInput);
      expect(result.success).toBe(true);
    });

    it("should reject invalid progression type", () => {
      const invalidInput = {
        progressionType: "invalid",
        metricValue: 100,
        metricUnit: "kg",
        achievedAt: "2026-05-10",
      };

      const result = createProgressionSchema.safeParse(invalidInput);
      expect(result.success).toBe(false);
    });

    it("should reject negative metricValue", () => {
      const invalidInput = {
        progressionType: "strength",
        metricValue: -10,
        metricUnit: "kg",
        achievedAt: "2026-05-10",
      };

      const result = createProgressionSchema.safeParse(invalidInput);
      expect(result.success).toBe(false);
    });

    it("should reject invalid date format", () => {
      const invalidInput = {
        progressionType: "strength",
        metricValue: 100,
        metricUnit: "kg",
        achievedAt: "10/05/2026",
      };

      const result = createProgressionSchema.safeParse(invalidInput);
      expect(result.success).toBe(false);
    });
  });

  describe("progressionParamsSchema", () => {
    it("should validate valid UUID", () => {
      const validParams = {
        progressionId: "123e4567-e89b-12d3-a456-426614174000",
      };

      const result = progressionParamsSchema.safeParse(validParams);
      expect(result.success).toBe(true);
    });
  });

  describe("progressionQuerySchema", () => {
    it("should validate default query", () => {
      const query = {};

      const result = progressionQuerySchema.safeParse(query);
      expect(result.success).toBe(true);
      expect(result.data?.limit).toBe(20);
    });

    it("should validate query with exerciseId", () => {
      const query = {
        exerciseId: "123e4567-e89b-12d3-a456-426614174000",
      };

      const result = progressionQuerySchema.safeParse(query);
      expect(result.success).toBe(true);
    });

    it("should validate query with type", () => {
      const query = {
        type: "strength",
      };

      const result = progressionQuerySchema.safeParse(query);
      expect(result.success).toBe(true);
    });

    it("should reject invalid type", () => {
      const query = {
        type: "invalid",
      };

      const result = progressionQuerySchema.safeParse(query);
      expect(result.success).toBe(false);
    });

    it("should reject limit over 100", () => {
      const query = {
        limit: 200,
      };

      const result = progressionQuerySchema.safeParse(query);
      expect(result.success).toBe(false);
    });
  });
});