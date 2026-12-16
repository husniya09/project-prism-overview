import { Link } from "@tanstack/react-router";
import { Clock, CloudSun, LayoutDashboard, Moon, Star, Sun } from "lucide-react";
import { useEffect, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { usePreferences } from "@/hooks/usePreferences";
import { preferences } from "@/lib/preferences";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/", label: "Dashboard", Icon: LayoutDashboard },
  { to: "/favorites", label: "Favorites", Icon: Star },
  { to: "/recent", label: "Recent", Icon: Clock },
] as const;

function UnitToggle() {
  const { unit } = usePreferences();
  return (
    <div
      role="group"
      aria-label="Temperature unit"
      className="flex rounded-full border border-border bg-card p-0.5 text-sm font-medium"
    >
      {(["c", "f"] as const).map((option) => (
        <button
          key={option}
          type="button"
          aria-pressed={unit === option}
          aria-label={option === "c" ? "Celsius" : "Fahrenheit"}
          onClick={() => preferences.setUnit(option)}
          className={cn(
            "h-8 min-w-9 rounded-full px-2 transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring",
            unit === option
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:text-foreground",
          )}
        >
          °{option.toUpperCase()}
        </button>
      ))}
    </div>
  );
}

function ThemeToggle() {
  const { theme } = usePreferences();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <Button
      variant="outline"
      size="icon"
      className="rounded-full bg-card"
      aria-label={`Switch to ${next} theme`}
      onClick={() => preferences.setTheme(next)}
    >
      {theme === "dark" ? <Sun /> : <Moon />}
    </Button>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { theme } = usePreferences();

  useEffect(() => {
    document.documentElement.classList.toggle("dark", theme === "dark");
  }, [theme]);

  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
          <Link to="/" className="flex shrink-0 items-center gap-2.5 rounded-lg">
            <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground">
              <CloudSun className="size-5" aria-hidden />
            </span>
            <span className="font-display text-lg font-semibold tracking-tight">WeatherNow</span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
            {NAV.map(({ to, label, Icon }) => (
              <Link
                key={to}
                to={to}
                activeOptions={{ exact: true }}
                className="flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                activeProps={{ className: "bg-accent text-foreground" }}
              >
                <Icon className="size-4" aria-hidden />
                {label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <UnitToggle />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 pb-28 pt-6 sm:px-6 md:pb-12 md:pt-8">{children}</main>

      <nav
        aria-label="Main"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-background/90 backdrop-blur-md md:hidden"
      >
        <div className="mx-auto grid max-w-md grid-cols-3 px-2 pb-[env(safe-area-inset-bottom)]">
          {NAV.map(({ to, label, Icon }) => (
            <Link
              key={to}
              to={to}
              activeOptions={{ exact: true }}
              className="flex flex-col items-center gap-1 py-2.5 text-xs font-medium text-muted-foreground transition-colors"
              activeProps={{ className: "text-foreground [&_span]:bg-primary [&_span]:text-primary-foreground" }}
            >
              <span className="flex h-8 w-14 items-center justify-center rounded-full transition-colors">
                <Icon className="size-5" aria-hidden />
              </span>
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </div>
  );
}
