import { Prisma, type UserEquipment } from "@prisma/client";
import { withUserContext } from "../db/user-context.js";
import type { CreateEquipmentInput, UpdateEquipmentInput } from "./equipment.schemas.js";

function toEquipmentResponse(eq: UserEquipment) {
  return {
    id: eq.id,
    equipmentType: eq.equipmentType,
    weightMin: eq.weightMin === null ? null : Number(eq.weightMin),
    weightMax: eq.weightMax === null ? null : Number(eq.weightMax),
    weightIncrement: eq.weightIncrement === null ? null : Number(eq.weightIncrement),
    quantity: eq.quantity,
    brand: eq.brand,
    model: eq.model,
    purchaseDate: eq.purchaseDate ? eq.purchaseDate.toISOString().slice(0, 10) : null,
    notes: eq.notes,
    createdAt: eq.createdAt.toISOString(),
    updatedAt: eq.updatedAt.toISOString(),
  };
}

export async function listEquipment(userId: string) {
  const equipment = await withUserContext(userId, (tx) =>
    tx.userEquipment.findMany({
      where: { userId },
      orderBy: [{ equipmentType: "asc" }, { createdAt: "asc" }],
    }),
  );

  return { equipment: equipment.map(toEquipmentResponse) };
}

export async function getEquipment(userId: string, equipmentId: string) {
  const equipment = await withUserContext(userId, (tx) =>
    tx.userEquipment.findFirst({
      where: { id: equipmentId, userId },
    }),
  );

  if (!equipment) {
    return null;
  }

  return { equipment: toEquipmentResponse(equipment) };
}

export async function createEquipment(userId: string, input: CreateEquipmentInput) {
  const equipment = await withUserContext(userId, (tx) =>
    tx.userEquipment.create({
      data: {
        userId,
        equipmentType: input.equipmentType,
        weightMin: input.weightMin ?? undefined,
        weightMax: input.weightMax ?? undefined,
        weightIncrement: input.weightIncrement ?? undefined,
        quantity: input.quantity,
        brand: input.brand ?? undefined,
        model: input.model ?? undefined,
        purchaseDate: input.purchaseDate ? new Date(`${input.purchaseDate}T00:00:00.000Z`) : undefined,
        notes: input.notes ?? undefined,
      },
    }),
  );

  return { equipment: { id: equipment.id } };
}

export async function updateEquipment(userId: string, equipmentId: string, input: UpdateEquipmentInput) {
  const existing = await withUserContext(userId, (tx) =>
    tx.userEquipment.findFirst({
      where: { id: equipmentId, userId },
    }),
  );

  if (!existing) {
    return null;
  }

  const updateData: Prisma.UserEquipmentUpdateInput = {};
  
  if (input.weightMin !== undefined) updateData.weightMin = input.weightMin;
  if (input.weightMax !== undefined) updateData.weightMax = input.weightMax;
  if (input.weightIncrement !== undefined) updateData.weightIncrement = input.weightIncrement;
  if (input.quantity !== undefined) updateData.quantity = input.quantity;
  if (input.brand !== undefined) updateData.brand = input.brand;
  if (input.model !== undefined) updateData.model = input.model;
  if (input.purchaseDate !== undefined) updateData.purchaseDate = new Date(`${input.purchaseDate}T00:00:00.000Z`);
  if (input.notes !== undefined) updateData.notes = input.notes;

  const equipment = await withUserContext(userId, (tx) =>
    tx.userEquipment.update({
      where: { id: equipmentId },
      data: updateData,
    }),
  );

  return { equipment: toEquipmentResponse(equipment) };
}

export async function deleteEquipment(userId: string, equipmentId: string) {
  const existing = await withUserContext(userId, (tx) =>
    tx.userEquipment.findFirst({
      where: { id: equipmentId, userId },
    }),
  );

  if (!existing) {
    return false;
  }

  await withUserContext(userId, (tx) =>
    tx.userEquipment.delete({
      where: { id: equipmentId },
    }),
  );

  return true;
}

export async function syncEquipmentSelection(userId: string, equipmentTypes: string[]) {
  const existingDetailed = await withUserContext(userId, (tx) =>
    tx.userEquipment.findMany({
      where: { userId },
    }),
  );

  const hasDetailed = (type: string) => 
    existingDetailed.some(e => 
      e.equipmentType === type && 
      (e.brand || e.model || e.weightMin || e.weightMax || e.notes)
    );

  const toCreate = equipmentTypes.filter(t => !existingDetailed.some(e => e.equipmentType === t));
  const toDelete = existingDetailed.filter(e => 
    equipmentTypes.includes(e.equipmentType as string) && 
    !hasDetailed(e.equipmentType as string)
  );

  await withUserContext(userId, async (tx) => {
    if (toDelete.length > 0) {
      await tx.userEquipment.deleteMany({
        where: { id: { in: toDelete.map(e => e.id) } },
      });
    }

    if (toCreate.length > 0) {
      await tx.userEquipment.createMany({
        data: toCreate.map(type => ({
          userId,
          equipmentType: type as any,
          quantity: 1,
        })),
      });
    }
  });

  return { equipment: equipmentTypes };
}