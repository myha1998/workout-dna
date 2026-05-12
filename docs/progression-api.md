# Progression Tracking API Endpoint Design

## Task Validation

This task needs a plan because progression tracking is used by the progress UI, workout completion flow, personal-record detection, and future plateau/variation logic. The current schema has `user_progression`, while the frontend currently derives simple totals from local workout history. The API should support MVP summaries now and exercise-level trends later.

## Role Assignment

- Owner: Backend Developer
- Frontend support: Frontend Developer, for progress dashboard and history UI consumption
- AI support: AI/ML Engineer, for plateau detection and workout-adjustment inputs
- Review: Tech Lead, for data contract and privacy review
- Test support: QA Engineer, for endpoint and metric calculation cases

## Auth And Ownership

All progression endpoints require `Authorization: Bearer <access-token>`.

The backend must only read and write progression records for `req.auth.userId`. Do not accept `userId` in request bodies. Use the existing `requireAuth` and `withUserContext` pattern so PostgreSQL RLS policies apply.

## Existing Database Model

Current table: `user_progression`

Key fields:

- `id`
- `user_id`
- `exercise_id`
- `progression_type`: `strength`, `endurance`, `flexibility`
- `metric_value`
- `metric_unit`
- `achieved_at`
- `notes`
- `created_at`

Current uniqueness rule prevents duplicate records for the same user, exercise, progression type, and date.

## Response Models

### `ProgressSummaryView`

```ts
export interface ProgressSummaryView {
  sessionsCompleted: number;
  setsLogged: number;
  totalVolume: number;
  volumeUnit: "kg_reps";
  currentStreak: number;
  lastWorkoutAt: string | null;
  personalRecords: PersonalRecordView[];
}
```

### `ProgressionEntryView`

```ts
export type ProgressionType = "strength" | "endurance" | "flexibility";

export interface ProgressionEntryView {
  id: string;
  exerciseId: string | null;
  exerciseName: string | null;
  progressionType: ProgressionType;
  metricValue: number | null;
  metricUnit: string | null;
  achievedAt: string;
  notes: string | null;
  createdAt: string;
}
```

### `ExerciseTrendView`

```ts
export interface ExerciseTrendView {
  exerciseId: string;
  exerciseName: string;
  progressionType: ProgressionType;
  metricUnit: string;
  points: Array<{
    achievedAt: string;
    metricValue: number;
  }>;
  best: {
    metricValue: number;
    achievedAt: string;
  } | null;
  trendDirection: "up" | "flat" | "down" | "insufficient_data";
}
```

### `PersonalRecordView`

```ts
export interface PersonalRecordView {
  exerciseId: string | null;
  exerciseName: string | null;
  progressionType: ProgressionType;
  metricValue: number;
  metricUnit: string;
  achievedAt: string;
}
```

## Endpoints

### `GET /api/progress/summary`

Returns progress-card data for the frontend progress page.

Query params:

- `from`: optional `YYYY-MM-DD`
- `to`: optional `YYYY-MM-DD`

Success response:

```json
{
  "summary": {
    "sessionsCompleted": 12,
    "setsLogged": 144,
    "totalVolume": 48320,
    "volumeUnit": "kg_reps",
    "currentStreak": 3,
    "lastWorkoutAt": "2026-05-10T08:00:00.000Z",
    "personalRecords": []
  }
}
```

MVP calculation notes:

- `sessionsCompleted` should come from `workout_logs`.
- `setsLogged` and `totalVolume` should come from completed workout set data once per-set persistence exists.
- Until per-set persistence exists, the API can return best-effort values from `workout_exercises.actual_*` or `0` with clear implementation notes.

### `GET /api/progress/entries`

Returns raw progression records for the authenticated user.

Query params:

- `exerciseId`: optional UUID
- `progressionType`: optional `strength`, `endurance`, or `flexibility`
- `from`: optional `YYYY-MM-DD`
- `to`: optional `YYYY-MM-DD`
- `limit`: optional number, default `50`, max `200`
- `cursor`: optional pagination cursor

Success response:

```json
{
  "entries": [],
  "nextCursor": null
}
```

### `POST /api/progress/entries`

Creates or upserts one progression record.

Request body:

```json
{
  "exerciseId": "exercise-uuid",
  "progressionType": "strength",
  "metricValue": 60,
  "metricUnit": "kg",
  "achievedAt": "2026-05-10",
  "notes": "Best controlled set of 8."
}
```

Validation rules:

- `exerciseId` is optional only for global/user-level metrics; prefer requiring it for exercise records.
- `progressionType` is required.
- `metricValue` must be a positive number when present.
- `metricUnit` must be present when `metricValue` is present.
- `achievedAt` is required and must be `YYYY-MM-DD`.
- `notes` is optional and length-limited.

Conflict behavior:

- Because the schema has a uniqueness rule, use upsert semantics for `(userId, exerciseId, progressionType, achievedAt)`.
- Return the final entry after create/update.

### `GET /api/progress/exercises/:exerciseId/trend`

Returns trend data for one exercise.

Query params:

- `progressionType`: optional, default `strength`
- `from`: optional `YYYY-MM-DD`
- `to`: optional `YYYY-MM-DD`

Success response:

```json
{
  "trend": {
    "exerciseId": "exercise-uuid",
    "exerciseName": "Dumbbell Bench Press",
    "progressionType": "strength",
    "metricUnit": "kg",
    "points": [
      { "achievedAt": "2026-05-01", "metricValue": 22.5 },
      { "achievedAt": "2026-05-08", "metricValue": 25 }
    ],
    "best": { "metricValue": 25, "achievedAt": "2026-05-08" },
    "trendDirection": "up"
  }
}
```

### `DELETE /api/progress/entries/:entryId`

Deletes one progression entry owned by the authenticated user.

Success response:

```json
{
  "deleted": true
}
```

## Workout Completion Integration

When a workout is completed, the backend should create progression records automatically from completed exercises.

Recommended rules:

- Strength metric: best completed weight for the exercise, unit `kg`.
- Endurance metric: best reps or duration at bodyweight/light load, unit `reps` or `seconds`.
- Avoid duplicate entries by using upsert for the exercise/date/type tuple.
- Manual progression entry endpoints should still exist for corrections or non-workout achievements.

## Plateau Detection Inputs

The AI/ML plateau task should consume:

- Last 3 to 6 progression points per key exercise.
- Trend direction.
- Missed or skipped workouts from workout history.
- Pain/fatigue feedback from `workout_logs`.
- Whether the user has repeated the same exercise pattern recently.

This endpoint design should make those inputs accessible without exposing raw private notes unnecessarily.

## Error Contract

Use the shared error shape:

```json
{
  "error": {
    "code": "INVALID_PROGRESS_INPUT",
    "message": "Progress payload is invalid.",
    "issues": []
  }
}
```

Status codes:

- `400` invalid body, query, date, or UUID
- `401` missing or invalid access token
- `404` progression entry or exercise not found for current user/context
- `409` conflicting progression entry if upsert is not used
- `500` unexpected server error

## Implementation Plan

1. Add `progress.schemas.ts` with Zod validation for date ranges, entry create/upsert, trend query, and IDs.
2. Add `progress.service.ts` using Prisma and `withUserContext`.
3. Add serializers for decimals and dates.
4. Add `progress.routes.ts` protected by `requireAuth`.
5. Mount router at `/api/progress`.
6. Add progression creation to workout completion flow after workout endpoints exist.
7. Add fixtures/tests for summary, entries, upsert, trend, ownership isolation, bad date ranges, and missing auth.
8. Revisit database schema for per-set persistence before relying on exact volume metrics in production.

## Human Input Needed

No human decision is needed for this design. Before implementation, confirm whether MVP progress should prioritize simple dashboard totals first or exact per-exercise trend charts first.