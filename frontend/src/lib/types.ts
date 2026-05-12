// Workout Data Model Types - matches docs/workout-data-model.md
// API contract between frontend, backend, and AI generation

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

export type InjuryArea = 
  | "left_shoulder" | "right_shoulder"
  | "lower_back" | "upper_back"
  | "left_knee" | "right_knee"
  | "left_hip" | "right_hip"
  | "left_wrist" | "right_wrist"
  | "neck";

export const INJURY_AREAS: { id: InjuryArea; label: string; avoidMuscles: MuscleGroup[] }[] = [
  { id: "left_shoulder", label: "Left Shoulder", avoidMuscles: ["shoulders", "chest"] },
  { id: "right_shoulder", label: "Right Shoulder", avoidMuscles: ["shoulders", "chest"] },
  { id: "lower_back", label: "Lower Back", avoidMuscles: ["legs", "core"] },
  { id: "upper_back", label: "Upper Back", avoidMuscles: ["back"] },
  { id: "left_knee", label: "Left Knee", avoidMuscles: ["legs"] },
  { id: "right_knee", label: "Right Knee", avoidMuscles: ["legs"] },
  { id: "left_hip", label: "Left Hip", avoidMuscles: ["legs", "glutes"] },
  { id: "right_hip", label: "Right Hip", avoidMuscles: ["legs", "glutes"] },
  { id: "left_wrist", label: "Left Wrist", avoidMuscles: [] },
  { id: "right_wrist", label: "Right Wrist", avoidMuscles: [] },
  { id: "neck", label: "Neck", avoidMuscles: ["shoulders"] },
];

export interface PainLog {
  timestamp: string;
  painLevel: number; // 0-10
  area: InjuryArea | null;
  notes: string;
}

export interface TimedInstructionBlock {
  id: string;
  name: string;
  durationSeconds: number;
  instructions: string;
}

export interface ExerciseTargetView {
  sets: number;
  reps: string | null;
  durationSeconds: number | null;
  weight: number | null;
}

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

export interface WorkoutProgressView {
  totalSets: number;
  completedSets: number;
  percentComplete: number;
}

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