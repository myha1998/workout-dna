import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Header } from "@/components/Header";
import { useStore } from "@/lib/store";

function FeedbackModal({ 
  onComplete, 
  onSkip 
}: { 
  onComplete: (painLevel: number, notes: string) => void
  onSkip: () => void
}) {
  const [painLevel, setPainLevel] = useState(0);
  const [notes, setNotes] = useState("");

  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="surface max-w-md w-full rounded-2xl border border-border p-6">
        <h2 className="font-display text-2xl font-bold">How did it go?</h2>
        <p className="text-muted-foreground mt-2">Help us adjust your next workout.</p>
        
        <div className="mt-6">
          <label className="text-sm font-medium">Pain level (0 = no pain, 10 = severe)</label>
          <div className="flex items-center gap-2 mt-2">
            <input
              type="range" min={0} max={10} value={painLevel}
              onChange={e => setPainLevel(Number(e.target.value))}
              className="flex-1 accent-primary"
            />
            <span className={`font-mono text-lg font-bold ${painLevel > 5 ? "text-destructive" : "text-primary"}`}>
              {painLevel}
            </span>
          </div>
          <div className="flex justify-between text-xs text-muted-foreground mt-1">
            <span>Great</span>
            <span>Painful</span>
          </div>
        </div>

        <div className="mt-6">
          <label className="text-sm font-medium">Notes (optional)</label>
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Any discomfort, feelings about the workout..."
            className="w-full mt-2 bg-input rounded-lg border border-border px-4 py-3 text-sm outline-none focus:border-primary resize-none"
            rows={3}
          />
        </div>

        <div className="mt-8 flex gap-3">
          <button
            onClick={onSkip}
            className="flex-1 px-5 py-2.5 rounded-lg border border-border text-muted-foreground"
          >
            Skip
          </button>
          <button
            onClick={() => onComplete(painLevel, notes)}
            className="flex-1 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold"
          >
            Save & Done
          </button>
        </div>
      </div>
    </div>
  );
}

export const Route = createFileRoute("/workout")({
  head: () => ({
    meta: [
      { title: "Active session — Workout DNA" },
      { name: "description", content: "Log your sets and complete today's workout." },
    ],
  }),
  component: WorkoutPage,
});

function WorkoutPage() {
  const { state, setToday, completeToday } = useStore();
  const nav = useNavigate();
  const w = state.today;
  const [showFeedback, setShowFeedback] = useState(false);

  if (!w) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 grid place-items-center">
          <div className="text-center">
            <h2 className="font-display text-2xl font-bold">No active workout</h2>
            <Link to="/dashboard" className="inline-block mt-4 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold">
              Go to dashboard
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const totalSets = w.progress.totalSets;
  const doneSets = w.progress.completedSets;
  const pct = w.progress.percentComplete;

  function patchSet(exerciseIdx: number, setIdx: number, patch: { actualReps?: number | null; actualWeight?: number | null; done?: boolean }) {
    const exercises = w!.exercises.map((ex, ei) => {
      if (ei !== exerciseIdx) return ex;
      const sets = ex.sets.map((s, sj) => {
        if (sj !== setIdx) return s;
        return {
          ...s,
          actualReps: patch.actualReps ?? s.actualReps,
          actualWeight: patch.actualWeight ?? s.actualWeight,
          done: patch.done ?? s.done,
        };
      });
      const completedSets = sets.filter(s => s.done).length;
      return { ...ex, sets, isCompleted: completedSets === sets.length };
    });
    const completedSets = exercises.reduce((a, ex) => a + ex.sets.filter(s => s.done).length, 0);
    const newW = {
      ...w!,
      exercises,
      progress: {
        totalSets,
        completedSets,
        percentComplete: Math.round((completedSets / totalSets) * 100),
      },
    };
    setToday(newW);
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto w-full max-w-3xl px-6 py-10">
        {/* Sticky progress */}
        <div className="sticky top-16 z-30 -mx-6 px-6 py-4 bg-background/85 backdrop-blur border-b border-border mb-6">
          <div className="flex items-center justify-between">
            <div>
              <div className="font-mono text-xs text-primary">IN PROGRESS</div>
              <h1 className="font-display font-bold text-2xl">{w.title}</h1>
            </div>
            <div className="text-right">
              <div className="font-mono text-2xl font-bold text-primary">{pct}%</div>
              <div className="text-xs text-muted-foreground">{doneSets}/{totalSets} sets</div>
            </div>
          </div>
          <div className="mt-3 h-1.5 rounded-full bg-secondary overflow-hidden">
            <div className="h-full bg-primary transition-all" style={{ width: `${pct}%` }} />
          </div>
        </div>

        {/* Warmup */}
        {w.warmup.length > 0 && (
          <div className="mb-6 p-5 rounded-xl border border-accent/30 bg-accent/5">
            <div className="text-xs font-mono text-accent mb-3">WARMUP</div>
            {w.warmup.map(wu => (
              <div key={wu.id} className="flex items-start gap-4">
                <div className="font-display font-semibold">{wu.name}</div>
                <div className="text-sm text-muted-foreground flex-1">{wu.instructions}</div>
                <div className="font-mono text-sm text-accent">{Math.floor(wu.durationSeconds / 60)}m</div>
              </div>
            ))}
          </div>
        )}

        {/* Exercises */}
        <div className="space-y-4">
          {w.exercises.map((ex, ei) => (
            <div key={ex.id} className="surface rounded-xl border border-border overflow-hidden">
              <div className="p-5 border-b border-border flex items-center justify-between">
                <div>
                  <div className="text-xs font-mono text-muted-foreground">EXERCISE {String(ei+1).padStart(2,"0")}</div>
                  <h3 className="font-display font-bold text-xl mt-0.5">{ex.name}</h3>
                  <div className="text-sm text-muted-foreground capitalize">{ex.primaryMuscle}</div>
                </div>
                <div className="text-right text-sm text-muted-foreground">
                  {ex.target.sets} × {ex.target.reps} @ {ex.target.weight ?? "BW"}kg
                </div>
              </div>

              {/* Form cues */}
              {ex.formCues.length > 0 && (
                <div className="px-5 py-2.5 bg-muted/50 border-b border-border">
                  <div className="flex flex-wrap gap-2">
                    {ex.formCues.map((cue, i) => (
                      <span key={i} className="text-xs px-2 py-1 rounded bg-background border border-border">{cue}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Notes / Intensity cue */}
              {(ex.notes || ex.intensityCue) && (
                <div className="px-5 py-2.5 bg-accent/10 border-b border-border text-sm">
                  {ex.intensityCue && <span className="text-accent font-medium">Cue: </span>}
                  {ex.intensityCue || ex.notes}
                </div>
              )}

              {/* Substitution */}
              {ex.substitution && (
                <div className="px-5 py-2 bg-muted/30 text-sm text-muted-foreground">
                  <span className="font-medium">Sub:</span> {ex.substitution}
                </div>
              )}

              <div className="p-5 space-y-2">
                <div className="grid grid-cols-12 gap-3 text-xs uppercase text-muted-foreground font-mono px-2">
                  <div className="col-span-1">#</div>
                  <div className="col-span-3">Target</div>
                  <div className="col-span-3">Reps</div>
                  <div className="col-span-3">Weight</div>
                  <div className="col-span-2 text-right">Done</div>
                </div>
                {ex.sets.map((s, si) => (
                  <div key={si} className={`grid grid-cols-12 gap-3 items-center px-2 py-2 rounded-lg ${s.done ? "bg-primary/10" : ""}`}>
                    <div className="col-span-1 font-mono text-muted-foreground">{si+1}</div>
                    <div className="col-span-3 text-xs text-muted-foreground">{s.targetReps}</div>
                    <input
                      type="number" inputMode="numeric" value={s.actualReps ?? ""}
                      onChange={e => patchSet(ei, si, { actualReps: e.target.value ? Number(e.target.value) : null })}
                      className="col-span-3 bg-input rounded-md border border-border px-3 py-2 text-sm outline-none focus:border-primary"
                      placeholder="-"
                    />
                    <input
                      type="number" inputMode="decimal" value={s.actualWeight ?? ""}
                      onChange={e => patchSet(ei, si, { actualWeight: e.target.value ? Number(e.target.value) : null })}
                      className="col-span-3 bg-input rounded-md border border-border px-3 py-2 text-sm outline-none focus:border-primary"
                      placeholder="-"
                    />
                    <div className="col-span-2 flex justify-end">
                      <button
                        onClick={() => patchSet(ei, si, { done: !s.done })}
                        className={`size-9 rounded-md border transition grid place-items-center ${
                          s.done ? "bg-primary border-primary text-primary-foreground" : "border-border hover:border-primary/60"
                        }`}
                        aria-label="Mark set done"
                      >
                        {s.done ? "✓" : ""}
                      </button>
                    </div>
                  </div>
                ))}
                <div className="text-xs text-muted-foreground pt-2">
                  Rest {ex.restSeconds}s between sets
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Cooldown */}
        {w.cooldown.length > 0 && (
          <div className="mt-6 p-5 rounded-xl border border-muted bg-muted/30">
            <div className="text-xs font-mono text-muted-foreground mb-3">COOLDOWN</div>
            {w.cooldown.map(cd => (
              <div key={cd.id} className="flex items-start gap-4">
                <div className="font-display font-semibold">{cd.name}</div>
                <div className="text-sm text-muted-foreground flex-1">{cd.instructions}</div>
                <div className="font-mono text-sm">{Math.floor(cd.durationSeconds / 60)}m</div>
              </div>
            ))}
          </div>
        )}

        <div className="mt-10 flex flex-wrap gap-3 justify-end">
          <Link to="/dashboard" className="px-5 py-2.5 rounded-lg border border-border text-muted-foreground hover:text-foreground">
            Save & exit
          </Link>
          <button
            onClick={() => setShowFeedback(true)}
            className="px-6 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold glow-primary"
          >
            Complete workout
          </button>
        </div>
      </main>

      {showFeedback && (
        <FeedbackModal
          onComplete={(painLevel, notes) => {
            console.log("Workout completed - Pain:", painLevel, "Notes:", notes);
            completeToday();
            nav({ to: "/progress" });
          }}
          onSkip={() => {
            completeToday();
            nav({ to: "/progress" });
          }}
        />
      )}
    </div>
  );
}
