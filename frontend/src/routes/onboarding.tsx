import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Header } from "@/components/Header";
import { useStore, type Equipment, type Persona, type FitnessLevel } from "@/lib/store";
import { INJURY_AREAS, type InjuryArea } from "@/lib/types";

export const Route = createFileRoute("/onboarding")({
  head: () => ({
    meta: [
      { title: "Onboarding — Workout DNA" },
      { name: "description", content: "Set up your training profile in under a minute." },
    ],
  }),
  component: Onboarding,
});

const PERSONAS: { id: Persona; title: string; desc: string }[] = [
  { id: "busy_pro", title: "Busy professional", desc: "Limited time, irregular days. 25–45 min sessions." },
  { id: "home_gym", title: "Home gym", desc: "Train with the gear I already own." },
  { id: "plateau", title: "Plateaued lifter", desc: "Stuck on weights. Need fresh stimulus." },
  { id: "rebuild", title: "Rebuilding", desc: "Coming back from injury or a long break." },
];

const GOALS = ["Strength", "Muscle", "Endurance", "Fat loss", "Mobility", "Habit"];
const EQUIPMENT_OPTIONS: { id: Equipment; label: string }[] = [
  { id: "bodyweight_only", label: "Bodyweight" },
  { id: "dumbbells", label: "Dumbbells" },
  { id: "barbell", label: "Barbell" },
  { id: "kettlebell", label: "Kettlebell" },
  { id: "resistance_bands", label: "Bands" },
  { id: "pull_up_bar", label: "Pull-up bar" },
  { id: "bench", label: "Bench" },
  { id: "cable_machine", label: "Cable machine" },
];

function toggleArr<T>(arr: T[], v: T): T[] {
  return arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v];
}

function Onboarding() {
  const { state, updateProfile } = useStore();
  const nav = useNavigate();
  const [step, setStep] = useState(0);
  const p = state.profile;

  const steps = ["Profile", "Persona", "Equipment", "Time & body"];

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto w-full max-w-3xl px-6 py-12">
        {/* Progress */}
        <div className="flex items-center gap-3 mb-10">
          {steps.map((s, i) => (
            <div key={s} className="flex-1">
              <div className={`h-1 rounded-full ${i <= step ? "bg-primary" : "bg-secondary"}`} />
              <div className={`mt-2 text-xs font-mono ${i === step ? "text-primary" : "text-muted-foreground"}`}>
                {String(i+1).padStart(2,"0")} {s}
              </div>
            </div>
          ))}
        </div>

        <div className="surface rounded-2xl border border-border p-8">
          {step === 0 && (
            <div className="space-y-6">
              <h2 className="font-display text-3xl font-bold">Who's training?</h2>
              <label className="block">
                <div className="text-sm text-muted-foreground mb-2">Your name</div>
                <input
                  value={p.name}
                  onChange={e => updateProfile({ name: e.target.value })}
                  placeholder="Alex"
                  className="w-full bg-input rounded-lg border border-border px-4 py-3 outline-none focus:border-primary"
                />
              </label>
              <div>
                <div className="text-sm text-muted-foreground mb-2">Goals (pick any)</div>
                <div className="flex flex-wrap gap-2">
                  {GOALS.map(g => {
                    const active = p.goals.includes(g);
                    return (
                      <button
                        key={g}
                        onClick={() => updateProfile({ goals: toggleArr(p.goals, g) })}
                        className={`px-4 py-2 rounded-full text-sm font-medium border transition ${
                          active ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary/60"
                        }`}
                      >
                        {g}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {step === 1 && (
            <div className="space-y-6">
              <h2 className="font-display text-3xl font-bold">Pick your reality.</h2>
              <div className="grid sm:grid-cols-2 gap-3">
                {PERSONAS.map(per => {
                  const active = p.persona === per.id;
                  return (
                    <button
                      key={per.id}
                      onClick={() => updateProfile({ persona: per.id })}
                      className={`text-left p-5 rounded-xl border transition ${
                        active ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                      }`}
                    >
                      <div className="font-display font-semibold text-lg">{per.title}</div>
                      <div className="text-sm text-muted-foreground mt-1">{per.desc}</div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <h2 className="font-display text-3xl font-bold">What gear do you have?</h2>
              <p className="text-muted-foreground text-sm">We'll only program exercises you can actually do.</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {EQUIPMENT_OPTIONS.map(e => {
                  const active = p.equipment.includes(e.id);
                  return (
                    <button
                      key={e.id}
                      onClick={() => updateProfile({ equipment: toggleArr(p.equipment, e.id) })}
                      className={`p-4 rounded-lg border text-sm font-medium transition ${
                        active ? "border-primary bg-primary/10 text-foreground" : "border-border text-muted-foreground hover:text-foreground"
                      }`}
                    >
                      {e.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <h2 className="font-display text-3xl font-bold">Time & body.</h2>
              <div>
                <div className="text-sm text-muted-foreground mb-2 flex justify-between">
                  <span>Session length</span>
                  <span className="font-mono text-primary">{p.sessionMinutes} min</span>
                </div>
                <input
                  type="range" min={20} max={75} step={5}
                  value={p.sessionMinutes}
                  onChange={e => updateProfile({ sessionMinutes: Number(e.target.value) })}
                  className="w-full accent-[var(--primary)]"
                />
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-2">Fitness level</div>
                <div className="flex gap-2">
                  {(["beginner","intermediate","advanced"] as FitnessLevel[]).map(lv => (
                    <button
                      key={lv}
                      onClick={() => updateProfile({ level: lv })}
                      className={`flex-1 py-2 rounded-lg border text-sm capitalize ${
                        p.level === lv ? "bg-primary text-primary-foreground border-primary" : "border-border hover:border-primary/50"
                      }`}
                    >{lv}</button>
                  ))}
                </div>
              </div>
              <div>
                <div className="text-sm text-muted-foreground mb-2">Injuries or pain areas (select all that apply)</div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {INJURY_AREAS.map(injury => {
                    const active = p.injuries.includes(injury.id);
                    return (
                      <button
                        key={injury.id}
                        onClick={() => updateProfile({ injuries: toggleArr(p.injuries, injury.id) })}
                        className={`p-3 rounded-lg border text-sm font-medium transition ${
                          active 
                            ? "border-primary bg-primary/10 text-foreground" 
                            : "border-border text-muted-foreground hover:border-primary/50"
                        }`}
                      >
                        {injury.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          <div className="flex justify-between mt-10">
            <button
              onClick={() => setStep(s => Math.max(0, s - 1))}
              disabled={step === 0}
              className="px-5 py-2.5 rounded-lg border border-border text-muted-foreground hover:text-foreground disabled:opacity-30"
            >Back</button>
            {step < steps.length - 1 ? (
              <button
                onClick={() => setStep(s => s + 1)}
                className="px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold"
              >Continue</button>
            ) : (
              <button
                onClick={() => { updateProfile({ onboarded: true }); nav({ to: "/dashboard" }); }}
                className="px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold glow-primary"
              >Generate my workout →</button>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
