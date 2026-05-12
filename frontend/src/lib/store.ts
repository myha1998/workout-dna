// Lightweight client-side store using localStorage. Frontend-only mock.
import { useEffect, useState } from "react";
import type { WorkoutView, WorkoutPersona, WorkoutExerciseView, WorkoutSetView, MuscleGroup, InjuryArea } from "./types";

export type Persona = WorkoutPersona;
export type Equipment =
  | "dumbbells" | "barbell" | "kettlebell" | "resistance_bands"
  | "pull_up_bar" | "bench" | "cable_machine" | "bodyweight_only";

export type FitnessLevel = "beginner" | "intermediate" | "advanced";

export interface UserProfile {
  name: string;
  persona: Persona | null;
  level: FitnessLevel;
  goals: string[];
  sessionMinutes: number;
  equipment: Equipment[];
  injuries: InjuryArea[];
  onboarded: boolean;
}

const KEY = "workout-dna:v1";

interface State {
  profile: UserProfile;
  history: WorkoutView[];
  today: WorkoutView | null;
}

const defaultProfile: UserProfile = {
  name: "",
  persona: null,
  level: "beginner",
  goals: [],
  sessionMinutes: 35,
  equipment: ["bodyweight_only"],
  injuries: [],
  onboarded: false,
};

const defaultState: State = {
  profile: defaultProfile,
  history: [],
  today: null,
};

function read(): State {
  if (typeof window === "undefined") return defaultState;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return defaultState;
    return { ...defaultState, ...JSON.parse(raw) };
  } catch { return defaultState; }
}

function write(s: State) {
  if (typeof window === "undefined") return;
  localStorage.setItem(KEY, JSON.stringify(s));
  window.dispatchEvent(new Event("workout-dna:update"));
}

export function useStore() {
  const [state, setState] = useState<State>(defaultState);
  useEffect(() => {
    setState(read());
    const h = () => setState(read());
    window.addEventListener("workout-dna:update", h);
    window.addEventListener("storage", h);
    return () => {
      window.removeEventListener("workout-dna:update", h);
      window.removeEventListener("storage", h);
    };
  }, []);
  return {
    state,
    update: (patch: Partial<State>) => write({ ...read(), ...patch }),
    updateProfile: (p: Partial<UserProfile>) => {
      const cur = read();
      write({ ...cur, profile: { ...cur.profile, ...p } });
    },
    setToday: (w: WorkoutView | null) => write({ ...read(), today: w }),
    completeToday: () => {
      const cur = read();
      if (!cur.today) return;
      const done = { ...cur.today, status: "completed" as const };
      write({ ...cur, today: null, history: [done, ...cur.history] });
    },
    reset: () => write(defaultState),
  };
}
