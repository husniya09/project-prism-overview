import { Link } from "@tanstack/react-router";
import { CloudOff, X } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { usePreferences } from "@/hooks/usePreferences";
import { useWeather } from "@/hooks/useWeather";
import { cityLabel, formatTemp } from "@/lib/units";
import { getWeatherInfo } from "@/lib/weatherCodes";
import type { City } from "@/types/weather";

interface Props {
  city: City;
  onOpen: (city: City) => void;
  onRemove: (city: City) => void;
  removeLabel: string;
}

/** A saved city with a quick live weather overview; opens the dashboard for that city. */
export function CityQuickCard({ city, onOpen, onRemove, removeLabel }: Props) {
  const { unit } = usePreferences();
  const weather = useWeather(city);
  const info = weather.data
    ? getWeatherInfo(weather.data.current.weatherCode, weather.data.current.isDay)
    : null;

  return (
    <li className="group relative">
      <Link
        to="/"
        onClick={() => onOpen(city)}
        aria-label={`Open weather for ${city.name}`}
        className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-2xl border border-border bg-card p-5 pr-14 shadow-soft transition duration-200 hover:-translate-y-0.5 hover:border-primary focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
      >
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-medium">{city.name}</p>
          <p className="truncate text-sm text-muted-foreground">
            {cityLabel(city) || "Current position"}
          </p>
          <div className="mt-3 min-h-5 text-sm text-muted-foreground">
            {weather.data && info ? (
              <span>
                {info.label} · H {formatTemp(weather.data.current.max, unit)} · L{" "}
                {formatTemp(weather.data.current.min, unit)}
              </span>
            ) : weather.isError ? (
              <span className="flex items-center gap-1.5">
                <CloudOff className="size-4" aria-hidden />
                Weather unavailable right now
              </span>
            ) : (
              <Skeleton className="h-4 w-36" />
            )}
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {weather.data && info ? (
            <>
              <info.Icon className="size-8 text-primary" strokeWidth={1.5} aria-hidden />
              <span className="font-display text-3xl font-medium">
                {formatTemp(weather.data.current.temperature, unit)}
              </span>
            </>
          ) : weather.isError ? null : (
            <Skeleton className="h-9 w-20" />
          )}
        </div>
      </Link>
      <button
        type="button"
        aria-label={`${removeLabel} ${city.name}`}
        onClick={() => onRemove(city)}
        className="absolute right-3 top-3 flex size-8 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X className="size-4" />
      </button>
    </li>
  );
}
