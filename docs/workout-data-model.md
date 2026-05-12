# Workout Data Model for Frontend Consumption

## Task Validation

This task needs a plan because the frontend workout model is the shared contract between AI generation, backend persistence, and the active workout UI. The current frontend mock model in `src/lib/store.ts` is enough for localStorage demos, but the API model needs more structure for safety notes, warmups, cooldowns, rest timing, substitutions, generated rationale, and set logging.

## Role Assignment

- Owner: Frontend Developer
- Backend support: Backend Developer, for API and Prisma mapping
- AI support: AI/ML Engineer, for generated workout output schema alignment
- Review: Tech Lead
- Test support: QA Engineer, for rendering and logging cases

## Design Goals

- Preserve the current dashboard and workout-session UX.
- Support backend persistence through `workouts` and `workout_exercises`.
- Support AI-generated fields from `docs/workout-generation-prompts.md`.
- Keep target prescription separate from actual logged performance.
- Allow warmup and cooldown blocks without treating them like weighted exercises.
- Keep safety and substitution notes visible to the UI.
- Avoid exposing backend-only fields the frontend does not need.

## API Response Model

### `WorkoutView`

```ts
export type WorkoutStatus = "scheduled" | "in_progress" | "completed" | "skipped";
export type WorkoutPersona = "busy_pro" | "home_gym" | "plateau" | "rebuild";
export type MuscleGroup =
  | "chest"
  | "back"
  | "shoulders"
  | "biceps"
  | "triceps"
  | "legs"
  | "glutes"
  | "core"
  | "full_body";

export interface WorkoutView {
  id: string;
  date: string;
  title: string;
  focus: string;
  persona: WorkoutPersona;
  status: WorkoutStatus;
  estimatedDurationMinutes: number;
  actualDurationMinutes: number | null;
  safetyNote: string | null;
  rationale: string | null;
  warmup: TimedInstructionBlock[];
  exercises: WorkoutExerciseView[];
  cooldown: TimedInstructionBlock[];
  progress: WorkoutProgressView;
  createdAt: string;
  updatedAt: string;
}
```

### `TimedInstructionBlock`

```ts
export interface TimedInstructionBlock {
  id: string;
  name: string;
  durationSeconds: number;
  instructions: string;
}
```

### `WorkoutExerciseView`

```ts
export interface WorkoutExerciseView {
  id: string;
  exerciseId: string | null;
  order: number;
  name: string;
  primaryMuscle: MuscleGroup | string;
  secondaryMuscles: string[];
  equipment: string[];
  target: ExerciseTargetView;
  sets: WorkoutSetView[];
  restSeconds: number;
  intensityCue: string | null;
  formCues: string[];
  substitution: string | null;
  notes: string | null;
  isCompleted: boolean;
}
```

### `ExerciseTargetView`

```ts
export interface ExerciseTargetView {
  sets: number;
  reps: string | null;
  durationSeconds: number | null;
  weight: number | null;
}
```

### `WorkoutSetView`

```ts
export interface WorkoutSetView {
  setNumber: number;
  targetReps: string | null;
  targetDurationSeconds: number | null;
  targetWeight: number | null;
  actualReps: number | null;
  actualDurationSeconds: number | null;
  actualWeight: number | null;
  done: boolean;
}
```

### `WorkoutProgressView`

```ts
export interface WorkoutProgressView {
  totalSets: number;
  completedSets: number;
  percentComplete: number;
}
```

## Example JSON

```json
{
  "workout": {
    "id": "workout-uuid",
    "date": "2026-05-10",
    "title": "Express Full-Body",
    "focus": "Time-boxed full-body strength",
    "persona": "busy_pro",
    "status": "scheduled",
    "estimatedDurationMinutes": 35,
    "actualDurationMinutes": null,
    "safetyNote": "Train in a pain-free range. Stop if sharp pain appears.",
    "rationale": "This keeps setup simple and trains major movement patterns inside the time limit.",
    "warmup": [
      {
        "id": "warmup-1",
        "name": "Joint prep",
        "durationSeconds": 180,
        "instructions": "Move gently through shoulders, hips, and ankles."
      }
    ],
    "exercises": [
      {
        "id": "workout-exercise-uuid",
        "exerciseId": "exercise-uuid",
        "order": 1,
        "name": "Goblet Squat",
        "primaryMuscle": "legs",
        "secondaryMuscles": ["glutes", "core"],
        "equipment": ["dumbbells"],
        "target": {
          "sets": 3,
          "reps": "8-10",
          "durationSeconds": null,
          "weight": 20
        },
        "sets": [
          {
            "setNumber": 1,
            "targetReps": "8-10",
            "targetDurationSeconds": null,
            "targetWeight": 20,
            "actualReps": null,
            "actualDurationSeconds": null,
            "actualWeight": null,
            "done": false
          }
        ],
        "restSeconds": 75,
        "intensityCue": "Stop with 2 reps in reserve.",
        "formCues": ["Brace before each rep", "Keep knees tracking over toes"],
        "substitution": "Bodyweight squat if loading feels uncomfortable.",
        "notes": null,
        "isCompleted": false
      }
    ],
    "cooldown": [],
    "progress": {
      "totalSets": 3,
      "completedSets": 0,
      "percentComplete": 0
    },
    "createdAt": "2026-05-10T00:00:00.000Z",
    "updatedAt": "2026-05-10T00:00:00.000Z"
  }
}
```

## Frontend Mapping From Current Mock Model

Current mock model:

- `Workout.title` maps to `WorkoutView.title`
- `Workout.focus` maps to `WorkoutView.focus`
- `Workout.durationMin` maps to `WorkoutView.estimatedDurationMinutes`
- `Workout.blocks` maps to `WorkoutView.exercises`
- `ExerciseBlock.sets[].reps` maps to `WorkoutSetView.actualReps` in local logging, and to `targetReps` when generated
- `ExerciseBlock.sets[].weight` maps to `actualWeight` in local logging, and to `targetWeight` when generated
- `ExerciseBlock.notes` maps to `notes` or `intensityCue`, depending on content

The frontend can temporarily adapt API responses back into the existing local `Workout` shape, but the target state should be to replace the mock model with `WorkoutView`.

## Recommended API Endpoints

These endpoints are not part of this task to implement, but they define how the model should be consumed later.

- `GET /api/workouts/today` returns `{ workout: WorkoutView | null }`
- `POST /api/workouts/generate` returns `{ workout: WorkoutView }`
- `GET /api/workouts/:workoutId` returns `{ workout: WorkoutView }`
- `PATCH /api/workouts/:workoutId/sets` accepts set log updates and returns `{ workout: WorkoutView }`
- `POST /api/workouts/:workoutId/complete` completes the workout and returns `{ workout: WorkoutView }`

## Set Logging Request Model

```ts
export interface UpdateWorkoutSetsRequest {
  updates: Array<{
    exerciseId: string;
    setNumber: number;
    actualReps?: number | null;
    actualDurationSeconds?: number | null;
    actualWeight?: number | null;
    done?: boolean;
  }>;
}
```

## Backend Mapping Notes

Current `workout_exercises` stores one row per exercise with `actual_weight_used` and `actual_reps_achieved`, not one row per set. That is enough for MVP summaries but not ideal for precise per-set logging. Two options:

1. MVP-compatible: store set-level logs as JSON in `workout_exercises.notes` or defer precise per-set persistence.
2. Better follow-up: add `workout_exercise_sets` table with one row per set.

Recommended follow-up before production: add `workout_exercise_sets` so the active workout UI can persist each set exactly.

## Validation Rules

Frontend should gracefully handle:

- Empty `warmup` or `cooldown` arrays.
- Bodyweight exercises where target weight is `null` or `0`.
- Timed exercises where reps are `null` and duration is present.
- Exercises with no substitution note.
- Completed workouts with immutable set logs.

Backend should ensure:

- Exercise order is stable.
- `progress.totalSets` matches the exercise set count.
- `percentComplete` is derived, not trusted from clients.
- No hidden `passwordHash`, user private data, or raw AI prompt text appears in workout responses.

## Implementation Plan

1. Add shared frontend TypeScript types for `WorkoutView` and related models.
2. Add an adapter from current mock `Workout` to `WorkoutView` while backend generation is not wired.
3. Update dashboard preview to read `workout.exercises` and `estimatedDurationMinutes`.
4. Update active workout logging to use `WorkoutSetView` target/actual fields.
5. Add backend serializer that maps Prisma workouts and generated AI plans into `WorkoutView`.
6. Add tests or fixtures for strength, timed, bodyweight, rebuild, and completed-workout cases.

## Human Input Needed

No human decision is needed for this design. Before implementation, confirm whether we should add a dedicated `workout_exercise_sets` table now or keep per-set persistence as a follow-up.