// Mock workout generator — produces WorkoutView format per docs/workout-data-model.md
import type { Equipment, Persona, UserProfile } from "./store";
import type { WorkoutView, WorkoutExerciseView, WorkoutSetView, TimedInstructionBlock, MuscleGroup, InjuryArea } from "./types";
import { INJURY_AREAS } from "./types";

interface ExerciseDef {
  name: string;
  primaryMuscle: MuscleGroup;
  secondaryMuscles: MuscleGroup[];
  equipment: Equipment[];
  level: "beginner" | "intermediate" | "advanced";
}

const LIBRARY: ExerciseDef[] = [
  { name: "Goblet Squat", primaryMuscle: "legs", secondaryMuscles: ["glutes", "core"], equipment: ["dumbbells", "kettlebell"], level: "beginner" },
  { name: "Romanian Deadlift", primaryMuscle: "legs", secondaryMuscles: ["glutes", "back"], equipment: ["dumbbells", "barbell"], level: "intermediate" },
  { name: "Push-Up", primaryMuscle: "chest", secondaryMuscles: ["shoulders", "triceps"], equipment: ["bodyweight_only"], level: "beginner" },
  { name: "DB Bench Press", primaryMuscle: "chest", secondaryMuscles: ["shoulders", "triceps"], equipment: ["dumbbells", "bench"], level: "intermediate" },
  { name: "Bent-Over Row", primaryMuscle: "back", secondaryMuscles: ["biceps", "core"], equipment: ["dumbbells", "barbell"], level: "intermediate" },
  { name: "Pull-Up", primaryMuscle: "back", secondaryMuscles: ["biceps", "shoulders"], equipment: ["pull_up_bar"], level: "advanced" },
  { name: "Band Row", primaryMuscle: "back", secondaryMuscles: ["biceps"], equipment: ["resistance_bands"], level: "beginner" },
  { name: "Overhead Press", primaryMuscle: "shoulders", secondaryMuscles: ["triceps"], equipment: ["dumbbells", "barbell"], level: "intermediate" },
  { name: "Pike Push-Up", primaryMuscle: "shoulders", secondaryMuscles: ["triceps"], equipment: ["bodyweight_only"], level: "intermediate" },
  { name: "KB Swing", primaryMuscle: "glutes", secondaryMuscles: ["legs", "core"], equipment: ["kettlebell"], level: "intermediate" },
  { name: "Walking Lunge", primaryMuscle: "legs", secondaryMuscles: ["glutes", "core"], equipment: ["bodyweight_only", "dumbbells"], level: "beginner" },
  { name: "Plank", primaryMuscle: "core", secondaryMuscles: [], equipment: ["bodyweight_only"], level: "beginner" },
  { name: "Hanging Knee Raise", primaryMuscle: "core", secondaryMuscles: ["biceps"], equipment: ["pull_up_bar"], level: "intermediate" },
  { name: "Glute Bridge", primaryMuscle: "glutes", secondaryMuscles: ["core"], equipment: ["bodyweight_only"], level: "beginner" },
  { name: "Bulgarian Split Squat", primaryMuscle: "legs", secondaryMuscles: ["glutes"], equipment: ["dumbbells", "bench"], level: "advanced" },
  { name: "Landmine Press", primaryMuscle: "chest", secondaryMuscles: ["shoulders"], equipment: ["barbell"], level: "intermediate" },
  { name: "Face Pull", primaryMuscle: "back", secondaryMuscles: ["shoulders"], equipment: ["resistance_bands", "cable_machine"], level: "beginner" },
  { name: "Lateral Raise", primaryMuscle: "shoulders", secondaryMuscles: [], equipment: ["dumbbells"], level: "beginner" },
  { name: "Leg Extension", primaryMuscle: "legs", secondaryMuscles: [], equipment: [], level: "beginner" },
  { name: "Calf Raise", primaryMuscle: "legs", secondaryMuscles: [], equipment: ["bodyweight_only"], level: "beginner" },
  { name: "Bird Dog", primaryMuscle: "core", secondaryMuscles: ["back"], equipment: ["bodyweight_only"], level: "beginner" },
  { name: "Cat-Cow", primaryMuscle: "core", secondaryMuscles: ["back"], equipment: ["bodyweight_only"], level: "beginner" },
  { name: "Hip Flexor Stretch", primaryMuscle: "legs", secondaryMuscles: ["glutes"], equipment: ["bodyweight_only"], level: "beginner" },
  { name: "Chest Fly", primaryMuscle: "chest", secondaryMuscles: [], equipment: ["dumbbells"], level: "beginner" },
  { name: "Cable Row", primaryMuscle: "back", secondaryMuscles: ["biceps"], equipment: ["cable_machine"], level: "beginner" },
];

const EXERCISE_SUBSTITUTIONS: Record<string, ExerciseDef[]> = {
  "Overhead Press": [
    { name: "Landmine Press", primaryMuscle: "chest", secondaryMuscles: ["shoulders"], equipment: ["barbell"], level: "intermediate" },
    { name: "Lateral Raise", primaryMuscle: "shoulders", secondaryMuscles: [], equipment: ["dumbbells"], level: "beginner" },
    { name: "Face Pull", primaryMuscle: "back", secondaryMuscles: ["shoulders"], equipment: ["resistance_bands"], level: "beginner" },
  ],
  "DB Bench Press": [
    { name: "Push-Up", primaryMuscle: "chest", secondaryMuscles: ["shoulders", "triceps"], equipment: ["bodyweight_only"], level: "beginner" },
    { name: "Chest Fly", primaryMuscle: "chest", secondaryMuscles: [], equipment: ["dumbbells"], level: "beginner" },
    { name: "Landmine Press", primaryMuscle: "chest", secondaryMuscles: ["shoulders"], equipment: ["barbell"], level: "intermediate" },
  ],
  "Push-Up": [
    { name: "Wall Push-Up", primaryMuscle: "chest", secondaryMuscles: ["shoulders"], equipment: ["bodyweight_only"], level: "beginner" },
    { name: "Incline Push-Up", primaryMuscle: "chest", secondaryMuscles: ["shoulders"], equipment: ["bodyweight_only"], level: "beginner" },
  ],
  "Pull-Up": [
    { name: "Band Row", primaryMuscle: "back", secondaryMuscles: ["biceps"], equipment: ["resistance_bands"], level: "beginner" },
    { name: "Cable Row", primaryMuscle: "back", secondaryMuscles: ["biceps"], equipment: ["cable_machine"], level: "beginner" },
    { name: "Face Pull", primaryMuscle: "back", secondaryMuscles: ["shoulders"], equipment: ["resistance_bands"], level: "beginner" },
  ],
  "Goblet Squat": [
    { name: "Glute Bridge", primaryMuscle: "glutes", secondaryMuscles: ["core"], equipment: ["bodyweight_only"], level: "beginner" },
    { name: "Bird Dog", primaryMuscle: "core", secondaryMuscles: ["back"], equipment: ["bodyweight_only"], level: "beginner" },
    { name: "Cat-Cow", primaryMuscle: "core", secondaryMuscles: ["back"], equipment: ["bodyweight_only"], level: "beginner" },
  ],
  "Romanian Deadlift": [
    { name: "Glute Bridge", primaryMuscle: "glutes", secondaryMuscles: ["core"], equipment: ["bodyweight_only"], level: "beginner" },
    { name: "Hip Flexor Stretch", primaryMuscle: "legs", secondaryMuscles: ["glutes"], equipment: ["bodyweight_only"], level: "beginner" },
  ],
  "Bulgarian Split Squat": [
    { name: "Glute Bridge", primaryMuscle: "glutes", secondaryMuscles: ["core"], equipment: ["bodyweight_only"], level: "beginner" },
    { name: "Walking Lunge", primaryMuscle: "legs", secondaryMuscles: ["glutes", "core"], equipment: ["bodyweight_only"], level: "beginner" },
  ],
  "Walking Lunge": [
    { name: "Glute Bridge", primaryMuscle: "glutes", secondaryMuscles: ["core"], equipment: ["bodyweight_only"], level: "beginner" },
    { name: "Hip Flexor Stretch", primaryMuscle: "legs", secondaryMuscles: ["glutes"], equipment: ["bodyweight_only"], level: "beginner" },
  ],
  "Pike Push-Up": [
    { name: "Lateral Raise", primaryMuscle: "shoulders", secondaryMuscles: [], equipment: ["dumbbells"], level: "beginner" },
    { name: "Face Pull", primaryMuscle: "back", secondaryMuscles: ["shoulders"], equipment: ["resistance_bands"], level: "beginner" },
  ],
  "Hanging Knee Raise": [
    { name: "Bird Dog", primaryMuscle: "core", secondaryMuscles: ["back"], equipment: ["bodyweight_only"], level: "beginner" },
    { name: "Cat-Cow", primaryMuscle: "core", secondaryMuscles: ["back"], equipment: ["bodyweight_only"], level: "beginner" },
    { name: "Plank", primaryMuscle: "core", secondaryMuscles: [], equipment: ["bodyweight_only"], level: "beginner" },
  ],
};

function getInjuredMuscles(injuries: InjuryArea[]): MuscleGroup[] {
  const avoidMuscles = new Set<MuscleGroup>();
  for (const injury of injuries) {
    const injuryDef = INJURY_AREAS.find(i => i.id === injury);
    if (injuryDef) {
      injuryDef.avoidMuscles.forEach(m => avoidMuscles.add(m));
    }
  }
  return Array.from(avoidMuscles);
}

function isExerciseSafe(exercise: ExerciseDef, injuredMuscles: MuscleGroup[]): boolean {
  if (injuredMuscles.length === 0) return true;
  const muscles = [exercise.primaryMuscle, ...exercise.secondaryMuscles];
  return !muscles.some(m => injuredMuscles.includes(m));
}

function findSafeSubstitution(
  original: ExerciseDef,
  injuredMuscles: MuscleGroup[],
  availableEquipment: Equipment[]
): ExerciseDef | null {
  const subs = EXERCISE_SUBSTITUTIONS[original.name] || [];
  for (const sub of subs) {
    if (isExerciseSafe(sub, injuredMuscles)) {
      const hasEquipment = sub.equipment.length === 0 || sub.equipment.some(e => availableEquipment.includes(e));
      if (hasEquipment) return sub;
    }
  }
  return null;
}

const PERSONA_CONFIG: Record<Persona, { title: string; focus: string; safetyNote: string; rationale: string }> = {
  busy_pro: { 
    title: "Express Full-Body", 
    focus: "Time-boxed, full-body efficiency",
    safetyNote: "Maintain steady breathing. Stop if you feel dizzy.",
    rationale: "Designed to fit your limited time while hitting all major movement patterns."
  },
  home_gym: { 
    title: "Home Power Session", 
    focus: "Built around your gear",
    safetyNote: "Check equipment stability before each exercise.",
    rationale: "Each exercise uses only equipment you have available."
  },
  plateau: { 
    title: "Plateau Breaker", 
    focus: "Stimulus variation + intensity tweak",
    safetyNote: "Leave 1-2 reps in reserve. Focus on controlled tempo.",
    rationale: "Changed exercise selection and rep ranges to break adaptation."
  },
  rebuild: { 
    title: "Rebuild & Restore", 
    focus: "Gentle, pain-aware progression",
    safetyNote: "Train in a pain-free range only. Stop immediately if sharp pain appears.",
    rationale: "Conservative volume and intensity to rebuild safely."
  },
};

const FORM_CUES: Record<string, string[]> = {
  "Goblet Squat": ["Keep chest up", "Knees track over toes", "Brace core before descent"],
  "Romanian Deadlift": ["Hinge at hips", "Keep back flat", "Feel hamstring stretch"],
  "Push-Up": ["Elbows at 45°", "Core locked", "Full range of motion"],
  "DB Bench Press": ["Retract shoulder blades", "Control the descent", "Drive up through mid-chest"],
  "Bent-Over Row": ["Flat back", "Pull to hip", "Squeeze shoulder blade"],
  "Pull-Up": ["Full dead hang start", "Lead with chest", "Chin over bar"],
  "Overhead Press": ["Ribs down", "Biceps by ears", "Lock out vertical"],
  "Plank": ["Tuck tailbone", "Ribs down", "Push ground away"],
  default: ["Control the movement", "Breathe steadily", "Maintain form"],
};

const SUBSTITUTIONS: Record<string, string> = {
  "Goblet Squat": "Bodyweight squat if loading feels uncomfortable",
  "Romanian Deadlift": "Lying leg curl if hip hinge causes discomfort",
  "Push-Up": "Wall push-up or incline bench push-up",
  "DB Bench Press": "Floor press or push-up",
  "Pull-Up": "Band-assisted pull-up or seated row",
  "Overhead Press": "Landmine press or Arnold press",
  "Bulgarian Split Squat": "Reverse lunge or step-up",
};

function pick<T>(arr: T[], n: number, seed: number): T[] {
  const out: T[] = [];
  const used = new Set<number>();
  let s = seed;
  while (out.length < Math.min(n, arr.length)) {
    s = (s * 9301 + 49297) % 233280;
    const i = Math.floor((s / 233280) * arr.length);
    if (!used.has(i)) { used.add(i); out.push(arr[i]); }
  }
  return out;
}

function generateWarmup(): TimedInstructionBlock[] {
  return [
    { id: "warmup-1", name: "Joint Prep", durationSeconds: 120, instructions: "Gentle circles at shoulders, hips, and ankles. 10 each direction." },
    { id: "warmup-2", name: "Bodyweight Activation", durationSeconds: 90, instructions: "Bodyweight squats, inchworms, arm circles. Move gently." },
  ];
}

function generateCooldown(): TimedInstructionBlock[] {
  return [
    { id: "cooldown-1", name: "Static Stretch", durationSeconds: 180, instructions: "Hold each stretch for 30s: quads, chest, back, shoulders." },
  ];
}

export function generateWorkout(profile: UserProfile): WorkoutView {
  const persona = profile.persona ?? "busy_pro";
  const config = PERSONA_CONFIG[persona];
  const eq = new Set(profile.equipment);
  const conservative = persona === "rebuild" || profile.injuries.length > 0;
  const injuredMuscles = getInjuredMuscles(profile.injuries);

  const safeCandidates = LIBRARY.filter(e => {
    const hasEquipment = e.equipment.length === 0 || e.equipment.some(req => eq.has(req));
    const levelMatch = profile.level === "advanced" || e.level !== "advanced" || persona === "plateau";
    const isSafe = isExerciseSafe(e, injuredMuscles);
    return hasEquipment && levelMatch && (isSafe || conservative);
  });

  const fallbackCandidates = LIBRARY.filter(e => {
    const hasEquipment = e.equipment.length === 0 || e.equipment.some(req => eq.has(req));
    const levelMatch = profile.level === "advanced" || e.level !== "advanced" || persona === "plateau";
    return hasEquipment && levelMatch;
  });

  const candidates = safeCandidates.length >= 3 ? safeCandidates : fallbackCandidates;

  const count = profile.sessionMinutes <= 30 ? 4 : profile.sessionMinutes <= 45 ? 5 : 6;
  const seed = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  const chosenExercises = pick(candidates.length ? candidates : LIBRARY, count, seed);

  const setsPerExercise = conservative ? 2 : profile.level === "beginner" ? 3 : 4;
  const baseReps = conservative ? "8-10" : persona === "plateau" ? "6-8" : "10-12";
  const baseWeight = profile.level === "beginner" ? 10 : profile.level === "intermediate" ? 20 : 30;
  const restSeconds = conservative ? 90 : 60;
  const intensityCue = conservative 
    ? "Stop 2 reps shy of failure. Pain-free range only." 
    : persona === "plateau"
      ? "Stop with 2 reps in reserve. Focus on tempo."
      : "Leave 1-2 reps in the tank.";

  const exercises: WorkoutExerciseView[] = chosenExercises.map((e, i) => {
    let exerciseName = e.name;
    let substitutionNote: string | null = null;
    let notes: string | null = conservative ? "Move slowly, focus on form over weight." : null;
    
    if (!isExerciseSafe(e, injuredMuscles)) {
      const sub = findSafeSubstitution(e, injuredMuscles, Array.from(eq));
      if (sub) {
        substitutionNote = `${e.name} → ${sub.name} (safer for your injuries)`;
        exerciseName = sub.name;
        e = sub;
      } else {
        notes = `Caution: ${e.name} may stress injured area. Use pain-free range only.`;
      }
    }

    const isBodyweight = e.equipment.includes("bodyweight_only") && eq.size === 1;
    const targetWeight = isBodyweight ? null : baseWeight;

    const sets: WorkoutSetView[] = Array.from({ length: setsPerExercise }, (_, si) => ({
      setNumber: si + 1,
      targetReps: baseReps,
      targetDurationSeconds: null,
      targetWeight,
      actualReps: null,
      actualDurationSeconds: null,
      actualWeight: null,
      done: false,
    }));

    return {
      id: `we-${Date.now()}-${i}`,
      exerciseId: null,
      order: i + 1,
      name: exerciseName,
      primaryMuscle: e.primaryMuscle,
      secondaryMuscles: e.secondaryMuscles,
      equipment: e.equipment,
      target: {
        sets: setsPerExercise,
        reps: baseReps,
        durationSeconds: null,
        weight: targetWeight,
      },
      sets,
      restSeconds,
      intensityCue,
      formCues: FORM_CUES[e.name] || FORM_CUES.default,
      substitution: substitutionNote || SUBSTITUTIONS[e.name] || null,
      notes,
      isCompleted: false,
    };
  });

  const totalSets = exercises.reduce((acc, ex) => acc + ex.sets.length, 0);

  return {
    id: `workout-${Date.now()}`,
    date: new Date().toISOString().split("T")[0],
    title: config.title,
    focus: config.focus,
    persona,
    status: "scheduled",
    estimatedDurationMinutes: profile.sessionMinutes,
    actualDurationMinutes: null,
    safetyNote: config.safetyNote,
    rationale: config.rationale,
    warmup: generateWarmup(),
    exercises,
    cooldown: generateCooldown(),
    progress: {
      totalSets,
      completedSets: 0,
      percentComplete: 0,
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}