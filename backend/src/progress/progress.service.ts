import { Prisma, type UserProgression } from "@prisma/client";
import { withUserContext } from "../db/user-context.js";
import type { CreateProgressionInput } from "./progress.schemas.js";

function toProgressionResponse(prog: UserProgression) {
  return {
    id: prog.id,
    exerciseId: prog.exerciseId,
    progressionType: prog.progressionType,
    metricValue: prog.metricValue === null ? null : Number(prog.metricValue),
    metricUnit: prog.metricUnit,
    achievedAt: prog.achievedAt.toISOString().slice(0, 10),
    notes: prog.notes,
    createdAt: prog.createdAt.toISOString(),
  };
}

export async function getProgressions(userId: string, exerciseId?: string, type?: string, limit = 20) {
  const where: Prisma.UserProgressionWhereInput = { userId };
  if (exerciseId) where.exerciseId = exerciseId;
  if (type) where.progressionType = type as any;

  const progressions = await withUserContext(userId, (tx) =>
    tx.userProgression.findMany({
      where,
      orderBy: { achievedAt: "desc" },
      take: limit,
    }),
  );

  return { progressions: progressions.map(toProgressionResponse) };
}

export async function getProgressSummary(userId: string) {
  const latestByExercise = await withUserContext(userId, (tx) =>
    tx.userProgression.groupBy({
      by: ["exerciseId"],
      where: { userId: userId },
      _max: { achievedAt: true },
    })
  );

  const summaries = await Promise.all(
    latestByExercise.map(async (item) => {
      const prog = await withUserContext(userId, (tx) =>
        tx.userProgression.findFirst({
          where: {
            userId,
            exerciseId: item.exerciseId,
            achievedAt: item._max.achievedAt ?? undefined,
          },
        })
      );
      return prog ? toProgressionResponse(prog) : null;
    })
  );

  const totalEntries = await withUserContext(userId, (tx) =>
    tx.userProgression.count({ where: { userId } })
  );

  const recentWorkouts = await withUserContext(userId, (tx) =>
    tx.workoutLog.count({
      where: { userId },
      orderBy: { completedAt: "desc" },
      take: 30,
    })
  );

  return {
    summary: {
      trackedExercises: summaries.filter(Boolean).length,
      totalEntries,
      recentWorkouts,
    },
  };
}

export async function getProgressionTrend(userId: string, exerciseId: string, type: string) {
  const progressions = await withUserContext(userId, (tx) =>
    tx.userProgression.findMany({
      where: {
        userId,
        exerciseId,
        progressionType: type as any,
      },
      orderBy: { achievedAt: "asc" },
    }),
  );

  const trend = progressions.map(p => ({
    date: p.achievedAt.toISOString().slice(0, 10),
    value: p.metricValue === null ? null : Number(p.metricValue),
    unit: p.metricUnit,
  }));

  let direction: "improving" | "declining" | "stable" = "stable";
  if (trend.length >= 3) {
    const recent = trend.slice(-3).map(t => t.value ?? 0);
    const avg = recent.reduce((a, b) => a + b, 0) / recent.length;
    const last = recent[recent.length - 1];
    if (last > avg * 1.05) direction = "improving";
    else if (last < avg * 0.95) direction = "declining";
  }

  return {
    exerciseId,
    progressionType: type,
    trend,
    direction,
  };
}

export async function createProgression(userId: string, input: CreateProgressionInput) {
  const progression = await withUserContext(userId, (tx) =>
    tx.userProgression.create({
      data: {
        userId,
        exerciseId: input.exerciseId ?? undefined,
        progressionType: input.progressionType,
        metricValue: input.metricValue,
        metricUnit: input.metricUnit,
        achievedAt: new Date(`${input.achievedAt}T00:00:00.000Z`),
        notes: input.notes ?? undefined,
      },
    }),
  );

  return { progression: toProgressionResponse(progression) };
}

export async function deleteProgression(userId: string, progressionId: string) {
  const existing = await withUserContext(userId, (tx) =>
    tx.userProgression.findFirst({
      where: { id: progressionId, userId },
    }),
  );

  if (!existing) {
    return false;
  }

  await withUserContext(userId, (tx) =>
    tx.userProgression.delete({
      where: { id: progressionId },
    }),
  );

  return true;
}