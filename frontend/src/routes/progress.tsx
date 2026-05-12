import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { useStore } from "@/lib/store";

export const Route = createFileRoute("/progress")({
  head: () => ({
    meta: [
      { title: "Progress — Workout DNA" },
      { name: "description", content: "Track your sessions and see how training is trending." },
    ],
  }),
  component: ProgressPage,
});

function ProgressPage() {
  const { state } = useStore();
  const history = state.history;
  const totalVolume = history.reduce((sum, w) =>
    sum + w.blocks.reduce((s, b) =>
      s + b.sets.filter(x => x.done).reduce((ss, x) => ss + x.reps * x.weight, 0), 0), 0);
  const totalSets = history.reduce((s, w) =>
    s + w.blocks.reduce((a, b) => a + b.sets.filter(x => x.done).length, 0), 0);

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto w-full max-w-5xl px-6 py-10">
        <h1 className="font-display font-bold text-4xl">Progress</h1>
        <p className="mt-2 text-muted-foreground">Every completed session lands here.</p>

        <div className="mt-8 grid grid-cols-3 gap-3">
          {[
            { l: "Sessions", v: history.length },
            { l: "Sets logged", v: totalSets },
            { l: "Volume (kg·reps)", v: totalVolume.toLocaleString() },
          ].map(s => (
            <div key={s.l} className="surface rounded-xl border border-border p-5">
              <div className="text-xs uppercase tracking-wider text-muted-foreground">{s.l}</div>
              <div className="font-display text-3xl font-bold text-primary mt-1">{s.v}</div>
            </div>
          ))}
        </div>

        <div className="mt-10">
          <h2 className="font-display font-semibold text-2xl mb-4">History</h2>
          {history.length === 0 ? (
            <div className="surface rounded-xl border border-border p-10 text-center">
              <p className="text-muted-foreground">No completed workouts yet.</p>
              <Link to="/dashboard" className="inline-block mt-4 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold">
                Open today's workout
              </Link>
            </div>
          ) : (
            <ul className="divide-y divide-border surface rounded-xl border border-border overflow-hidden">
              {history.map(w => {
                const sets = w.blocks.reduce((a, b) => a + b.sets.filter(s => s.done).length, 0);
                const vol = w.blocks.reduce((s, b) =>
                  s + b.sets.filter(x => x.done).reduce((ss, x) => ss + x.reps * x.weight, 0), 0);
                return (
                  <li key={w.id} className="p-5 flex items-center justify-between gap-4">
                    <div>
                      <div className="font-mono text-xs text-muted-foreground">
                        {new Date(w.date).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" })}
                      </div>
                      <div className="font-display font-semibold mt-0.5">{w.title}</div>
                      <div className="text-sm text-muted-foreground">{w.blocks.length} exercises · {sets} sets</div>
                    </div>
                    <div className="text-right">
                      <div className="font-mono text-primary font-semibold">{vol.toLocaleString()}</div>
                      <div className="text-xs text-muted-foreground">volume</div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </main>
    </div>
  );
}
