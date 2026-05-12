import { createFileRoute, Link } from "@tanstack/react-router";
import { Header } from "@/components/Header";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Workout DNA — Daily workouts tailored to you" },
      { name: "description", content: "AI-built daily workouts that fit your time, gear, and body. No decision fatigue." },
      { property: "og:title", content: "Workout DNA — Daily workouts tailored to you" },
      { property: "og:description", content: "AI-built daily workouts that fit your time, gear, and body." },
    ],
  }),
  component: Landing,
});

const PERSONAS = [
  { tag: "Busy pros", text: "25–45 min sessions that fit anywhere in your day." },
  { tag: "Home gym", text: "Workouts built only from gear you actually own." },
  { tag: "Plateaued", text: "Smart variation when progress stalls." },
  { tag: "Returning", text: "Pain-aware, conservative ramp-ups." },
];

function Landing() {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden">
          <div className="absolute inset-0 grid-bg opacity-40 pointer-events-none" />
          <div className="mx-auto max-w-6xl px-6 pt-24 pb-32 relative">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-3 py-1 text-xs font-mono text-muted-foreground">
              <span className="size-1.5 rounded-full bg-primary animate-pulse" />
              v1.0 · Frontend preview
            </div>
            <h1 className="mt-6 font-display font-bold text-5xl md:text-7xl leading-[0.95] tracking-tight max-w-4xl">
              The workout that <span className="text-gradient">knows you</span>.
              <br/>Open the app. Train. Done.
            </h1>
            <p className="mt-6 text-lg text-muted-foreground max-w-2xl">
              Workout DNA generates one daily session built around your time, your equipment, and how you actually feel — with safe, evidence-informed progression.
            </p>
            <div className="mt-10 flex flex-wrap gap-3">
              <Link
                to="/onboarding"
                className="px-6 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 glow-primary transition"
              >
                Build my profile →
              </Link>
              <Link
                to="/dashboard"
                className="px-6 py-3 rounded-lg border border-border bg-surface hover:surface-elevated font-semibold transition"
              >
                See today's workout
              </Link>
            </div>

            {/* Stat strip */}
            <div className="mt-20 grid grid-cols-2 md:grid-cols-4 gap-px bg-border rounded-xl overflow-hidden border border-border">
              {[
                { k: "1", v: "workout / day" },
                { k: "0", v: "decisions to make" },
                { k: "25–60", v: "minutes, your call" },
                { k: "∞", v: "ways to vary it" },
              ].map(s => (
                <div key={s.v} className="bg-surface p-6">
                  <div className="font-display text-3xl font-bold text-primary">{s.k}</div>
                  <div className="text-sm text-muted-foreground mt-1">{s.v}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Personas */}
        <section className="border-t border-border bg-background/40">
          <div className="mx-auto max-w-6xl px-6 py-24">
            <h2 className="text-3xl md:text-4xl font-display font-bold">Built for four kinds of training reality.</h2>
            <p className="mt-3 text-muted-foreground max-w-2xl">Pick yours during onboarding. The system tunes volume, intensity, and exercise selection accordingly.</p>
            <div className="mt-12 grid md:grid-cols-2 lg:grid-cols-4 gap-4">
              {PERSONAS.map((p, i) => (
                <div key={p.tag} className="group relative p-6 rounded-xl border border-border bg-surface hover:surface-elevated transition">
                  <div className="font-mono text-xs text-primary">0{i+1}</div>
                  <div className="mt-3 font-display font-semibold text-xl">{p.tag}</div>
                  <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{p.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* How it works */}
        <section className="border-t border-border">
          <div className="mx-auto max-w-6xl px-6 py-24 grid md:grid-cols-3 gap-10">
            {[
              { n: "01", t: "Tell us your gear & time", d: "One‑shot setup. We respect your equipment list — no 'go use the leg press'." },
              { n: "02", t: "Open today's session", d: "One workout, clearly written, sized to fit your day." },
              { n: "03", t: "Train. We learn.", d: "Log sets. We watch for stalls and adapt next session — conservatively." },
            ].map(step => (
              <div key={step.n}>
                <div className="font-mono text-primary">{step.n}</div>
                <div className="mt-2 font-display font-semibold text-2xl">{step.t}</div>
                <p className="mt-3 text-muted-foreground leading-relaxed">{step.d}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA */}
        <section className="border-t border-border">
          <div className="mx-auto max-w-4xl px-6 py-24 text-center">
            <h2 className="font-display font-bold text-4xl md:text-5xl">Stop designing workouts. Start doing them.</h2>
            <Link to="/onboarding" className="mt-8 inline-flex px-8 py-4 rounded-lg bg-primary text-primary-foreground font-semibold glow-primary">
              Get my first workout
            </Link>
          </div>
        </section>
      </main>
      <footer className="border-t border-border">
        <div className="mx-auto max-w-6xl px-6 py-8 text-sm text-muted-foreground flex justify-between">
          <span>© Workout DNA</span>
          <span className="font-mono">frontend preview</span>
        </div>
      </footer>
    </div>
  );
}
