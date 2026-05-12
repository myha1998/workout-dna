import { createFileRoute } from "@tanstack/react-router";
import { Header } from "@/components/Header";
import { useStore, type Equipment } from "@/lib/store";

export const Route = createFileRoute("/equipment")({
  head: () => ({
    meta: [
      { title: "Equipment — Workout DNA" },
      { name: "description", content: "Manage the gear we'll program around." },
    ],
  }),
  component: EquipmentPage,
});

const ALL: { id: Equipment; label: string; desc: string }[] = [
  { id: "bodyweight_only", label: "Bodyweight", desc: "Always available" },
  { id: "dumbbells", label: "Dumbbells", desc: "Adjustable or fixed" },
  { id: "barbell", label: "Barbell", desc: "Olympic or standard" },
  { id: "kettlebell", label: "Kettlebell", desc: "Single or pair" },
  { id: "resistance_bands", label: "Resistance bands", desc: "Loop or tube" },
  { id: "pull_up_bar", label: "Pull-up bar", desc: "Doorframe or fixed" },
  { id: "bench", label: "Bench", desc: "Flat or adjustable" },
  { id: "cable_machine", label: "Cable machine", desc: "Single or dual stack" },
];

function EquipmentPage() {
  const { state, updateProfile } = useStore();
  const owned = new Set(state.profile.equipment);

  function toggle(id: Equipment) {
    const next = owned.has(id)
      ? state.profile.equipment.filter(e => e !== id)
      : [...state.profile.equipment, id];
    updateProfile({ equipment: next.length ? next : ["bodyweight_only"] });
  }

  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 mx-auto w-full max-w-4xl px-6 py-10">
        <h1 className="font-display font-bold text-4xl">Your equipment</h1>
        <p className="mt-2 text-muted-foreground">Workouts will only use what's selected.</p>

        <div className="mt-8 grid sm:grid-cols-2 gap-3">
          {ALL.map(e => {
            const active = owned.has(e.id);
            return (
              <button
                key={e.id}
                onClick={() => toggle(e.id)}
                className={`text-left p-5 rounded-xl border transition ${
                  active ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"
                }`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <div className="font-display font-semibold text-lg">{e.label}</div>
                    <div className="text-sm text-muted-foreground mt-0.5">{e.desc}</div>
                  </div>
                  <div className={`size-6 rounded-md border grid place-items-center text-xs ${
                    active ? "bg-primary border-primary text-primary-foreground" : "border-border"
                  }`}>
                    {active && "✓"}
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </main>
    </div>
  );
}
