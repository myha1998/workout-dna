import { describe, it, expect } from "vitest";
import { 
  updateProfileSchema
} from "./profile.schemas.js";

describe("Profile Schemas", () => {
  describe("updateProfileSchema", () => {
    it("should validate partial update", () => {
      const update = {
        firstName: "Jane",
      };

      const result = updateProfileSchema.safeParse(update);
      expect(result.success).toBe(true);
    });

    it("should allow empty update", () => {
      const update = {};

      const result = updateProfileSchema.safeParse(update);
      expect(result.success).toBe(true);
    });

    it("should validate fitness level enum", () => {
      const update = {
        fitnessLevel: "advanced",
      };

      const result = updateProfileSchema.safeParse(update);
      expect(result.success).toBe(true);
    });

    it("should reject invalid fitness level", () => {
      const update = {
        fitnessLevel: "superhuman",
      };

      const result = updateProfileSchema.safeParse(update);
      expect(result.success).toBe(false);
    });

    it("should validate goals array", () => {
      const update = {
        goals: ["strength", "endurance"],
      };

      const result = updateProfileSchema.safeParse(update);
      expect(result.success).toBe(true);
    });
  });
});