import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../auth/require-auth.js";
import * as equipmentService from "./equipment.service.js";
import { 
  createEquipmentSchema, 
  updateEquipmentSchema, 
  equipmentParamsSchema,
  equipmentSelectionSchema 
} from "./equipment.schemas.js";

const router = Router();

router.use(requireAuth);

router.get("/", async (req, res) => {
  try {
    const result = await equipmentService.listEquipment(req.auth.userId);
    res.json(result);
  } catch (error) {
    console.error("List equipment error:", error);
    res.status(500).json({
      error: { code: "INTERNAL_ERROR", message: "Failed to list equipment" },
    });
  }
});

router.get("/:equipmentId", async (req, res) => {
  try {
    const params = equipmentParamsSchema.parse(req.params);
    const result = await equipmentService.getEquipment(req.auth.userId, params.equipmentId);
    
    if (!result) {
      res.status(404).json({
        error: { code: "EQUIPMENT_NOT_FOUND", message: "Equipment not found" },
      });
      return;
    }
    
    res.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        error: { code: "INVALID_PARAMS", message: "Invalid equipment ID", issues: error.errors },
      });
      return;
    }
    console.error("Get equipment error:", error);
    res.status(500).json({
      error: { code: "INTERNAL_ERROR", message: "Failed to get equipment" },
    });
  }
});

router.post("/", async (req, res) => {
  try {
    const body = createEquipmentSchema.parse(req.body);
    const result = await equipmentService.createEquipment(req.auth.userId, body);
    res.status(201).json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        error: { code: "INVALID_EQUIPMENT_INPUT", message: "Equipment payload is invalid", issues: error.errors },
      });
      return;
    }
    console.error("Create equipment error:", error);
    res.status(500).json({
      error: { code: "INTERNAL_ERROR", message: "Failed to create equipment" },
    });
  }
});

router.put("/:equipmentId", async (req, res) => {
  try {
    const params = equipmentParamsSchema.parse(req.params);
    const body = updateEquipmentSchema.parse(req.body);
    const result = await equipmentService.updateEquipment(req.auth.userId, params.equipmentId, body);
    
    if (!result) {
      res.status(404).json({
        error: { code: "EQUIPMENT_NOT_FOUND", message: "Equipment not found" },
      });
      return;
    }
    
    res.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      const isParams = error.errors.some(e => e.path.includes("equipmentId"));
      res.status(400).json({
        error: { 
          code: isParams ? "INVALID_PARAMS" : "INVALID_EQUIPMENT_INPUT", 
          message: isParams ? "Invalid equipment ID" : "Equipment payload is invalid", 
          issues: error.errors 
        },
      });
      return;
    }
    console.error("Update equipment error:", error);
    res.status(500).json({
      error: { code: "INTERNAL_ERROR", message: "Failed to update equipment" },
    });
  }
});

router.delete("/:equipmentId", async (req, res) => {
  try {
    const params = equipmentParamsSchema.parse(req.params);
    const deleted = await equipmentService.deleteEquipment(req.auth.userId, params.equipmentId);
    
    if (!deleted) {
      res.status(404).json({
        error: { code: "EQUIPMENT_NOT_FOUND", message: "Equipment not found" },
      });
      return;
    }
    
    res.json({ deleted: true });
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        error: { code: "INVALID_PARAMS", message: "Invalid equipment ID", issues: error.errors },
      });
      return;
    }
    console.error("Delete equipment error:", error);
    res.status(500).json({
      error: { code: "INTERNAL_ERROR", message: "Failed to delete equipment" },
    });
  }
});

router.put("/selection", async (req, res) => {
  try {
    const body = equipmentSelectionSchema.parse(req.body);
    const result = await equipmentService.syncEquipmentSelection(req.auth.userId, body.equipmentTypes);
    res.json(result);
  } catch (error) {
    if (error instanceof z.ZodError) {
      res.status(400).json({
        error: { code: "INVALID_SELECTION", message: "Invalid equipment selection", issues: error.errors },
      });
      return;
    }
    console.error("Sync equipment selection error:", error);
    res.status(500).json({
      error: { code: "INTERNAL_ERROR", message: "Failed to sync equipment selection" },
    });
  }
});

export default router;