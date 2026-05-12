import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { Header } from "@/components/Header";
import { useStore } from "@/lib/store";
import { generateWorkout } from "@/lib/workout-generator";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Today — Workout DNA" },
      { name: "description", content: "Your daily workout, tailored." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { state, setToday } = useStore();
  const nav = useNavigate();

  useEffect(() => {
    if (!state.profile.onboarded) return;
    if (!state.today) setToday(generateWorkout(state.profile));
  }, [state.profile.onboarded, state.today]);

  if (!state.profile.onboarded) {
    return (
      <div className="min-h-screen flex flex-col">
        <Header />
        <main className="flex-1 grid place-items-center px-6">
          <div className="text-center max-w-md">
            <h2 className="font-display text-3xl font-bold">Set up your profile first</h2>
            <p className="mt-3 text-muted-foreground">We need to know your gear and time before we can build a workout.</p>
            <Link to="/onboarding" className="inline-block mt-6 px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold">
              Start onboarding
            </Link>
          </div>
        </main>
      </div>
    );
  }

  const w = state.today;
  const streak = state.history.length;

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto w-full max-w-5xl px-6 py-10">
        {/* Top stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-10">
          {[
            { l: "Streak", v: `${streak}`, s: "sessions logged" },
            { l: "Today", v: w ? `${w.estimatedDurationMinutes}m` : "—", s: "estimated" },
            { l: "Persona", v: state.profile.persona?.replace("_"," ") ?? "—", s: "tuned for" },
            { l: "Level", v: state.profile.level, s: "current" },
          ].map(s => (
            <div key={s.l} className="surface rounded-xl border border-border p-4">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">{s.l}</div>
              <div className="font-display text-2xl font-bold mt-1 capitalize">{s.v}</div>
              <div className="text-xs text-muted-foreground mt-1">{s.s}</div>
            </div>
          ))}
        </div>

        {w && (
          <div className="surface-elevated rounded-2xl border border-border overflow-hidden">
            <div className="p-8 border-b border-border bg-gradient-to-br from-primary/10 via-transparent to-accent/10">
              <div className="font-mono text-xs text-primary">TODAY · {new Date(w.date).toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" })}</div>
              <h1 className="mt-2 font-display font-bold text-4xl md:text-5xl">{w.title}</h1>
              <p className="mt-2 text-muted-foreground">{w.focus}</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button
                  onClick={() => nav({ to: "/workout" })}
                  className="px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold glow-primary"
                >Start workout</button>
                <button
                  onClick={() => setToday(generateWorkout(state.profile))}
                  className="px-6 py-3 rounded-lg border border-border bg-surface font-semibold hover:surface-elevated"
                >Regenerate</button>
              </div>
            </div>
            <div className="p-8">
              {w.safetyNote && (
                <div className="mb-6 p-4 rounded-lg bg-accent/10 border border-accent/20 text-sm">
                  <span className="font-semibold text-accent">Safety: </span>
                  {w.safetyNote}
                </div>
              )}
              <div className="text-xs uppercase tracking-wider text-muted-foreground mb-4">Preview · {w.exercises.length} exercises</div>
              <ol className="divide-y divide-border">
                {w.exercises.map((ex, i) => (
                  <li key={ex.id} className="py-4 flex items-center gap-4">
                    <div className="font-mono text-primary w-8">{String(i+1).padStart(2,"0")}</div>
                    <div className="flex-1">
                      <div className="font-display font-semibold">{ex.name}</div>
                      <div className="text-sm text-muted-foreground capitalize">{ex.primaryMuscle}</div>
                    </div>
                    <div className="font-mono text-sm text-muted-foreground">
                      {ex.target.sets} × {ex.target.reps}
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
