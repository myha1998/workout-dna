import { Prisma, type User } from "@prisma/client";
import { withUserContext } from "../db/user-context.js";
import type { UpdateProfileInput } from "./profile.schemas.js";

function formatDateOnly(value: Date | null) {
  return value ? value.toISOString().slice(0, 10) : null;
}

function toProfileResponse(user: User) {
  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    dateOfBirth: formatDateOnly(user.dateOfBirth),
    gender: user.gender,
    heightCm: user.heightCm,
    weightKg: user.weightKg === null ? null : Number(user.weightKg),
    fitnessLevel: user.fitnessLevel,
    goals: user.goals,
    preferences: user.preferences,
    createdAt: user.createdAt.toISOString(),
    updatedAt: user.updatedAt.toISOString(),
    lastLogin: user.lastLogin?.toISOString() ?? null,
    isActive: user.isActive,
  };
}

function toDateOnly(value: string | null | undefined) {
  if (value === undefined) {
    return undefined;
  }

  return value === null ? null : new Date(`${value}T00:00:00.000Z`);
}

function buildProfileUpdate(input: UpdateProfileInput): Prisma.UserUpdateInput {
  return {
    firstName: input.firstName,
    lastName: input.lastName,
    dateOfBirth: toDateOnly(input.dateOfBirth),
    gender: input.gender,
    heightCm: input.heightCm,
    weightKg: input.weightKg,
    fitnessLevel: input.fitnessLevel,
    goals: input.goals,
    preferences: input.preferences === undefined ? undefined : input.preferences === null ? Prisma.JsonNull : (input.preferences as Prisma.InputJsonValue),
  };
}

export async function getProfile(userId: string) {
  const user = await withUserContext(userId, (tx) =>
    tx.user.findUnique({
      where: { id: userId },
    }),
  );

  if (!user) {
    return null;
  }

  return toProfileResponse(user);
}

export async function updateProfile(userId: string, input: UpdateProfileInput) {
  const user = await withUserContext(userId, (tx) =>
    tx.user.update({
      where: { id: userId },
      data: buildProfileUpdate(input),
    }),
  );

  return toProfileResponse(user);
}