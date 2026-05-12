import { Link, useLocation } from "@tanstack/react-router";
import { useStore } from "@/lib/store";

const NAV = [
  { to: "/dashboard", label: "Today" },
  { to: "/equipment", label: "Equipment" },
  { to: "/progress", label: "Progress" },
] as const;

export function Header() {
  const { state } = useStore();
  const loc = useLocation();
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 backdrop-blur-md bg-background/70">
      <div className="mx-auto max-w-6xl flex items-center justify-between px-6 h-16">
        <Link to="/" className="flex items-center gap-2">
          <div className="size-8 rounded-md bg-primary grid place-items-center text-primary-foreground font-display font-bold">
            W
          </div>
          <span className="font-display font-semibold tracking-tight text-lg">
            Workout<span className="text-primary">DNA</span>
          </span>
        </Link>
        {state.profile.onboarded && (
          <nav className="hidden md:flex items-center gap-1">
            {NAV.map(n => {
              const active = loc.pathname === n.to;
              return (
                <Link
                  key={n.to}
                  to={n.to}
                  className={`px-3 py-1.5 rounded-md text-sm font-medium transition ${
                    active ? "bg-secondary text-foreground" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>
        )}
        <div className="flex items-center gap-3">
          {state.profile.onboarded ? (
            <span className="text-sm text-muted-foreground hidden sm:inline">
              Hi, <span className="text-foreground font-medium">{state.profile.name || "Athlete"}</span>
            </span>
          ) : (
            <Link
              to="/onboarding"
              className="px-3 py-1.5 rounded-md bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90"
            >
              Start
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
