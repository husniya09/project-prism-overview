import { ArrowDown, ArrowUp, MapPin, RefreshCw, Star } from "lucide-react";
import { useNow } from "@/hooks/useNow";
import { usePreferences } from "@/hooks/usePreferences";
import { isFavorite, preferences } from "@/lib/preferences";
import { cityLabel, formatCityNow, formatTemp, unitLabel } from "@/lib/units";
import { getWeatherInfo } from "@/lib/weatherCodes";
import { cn } from "@/lib/utils";
import type { City, WeatherData } from "@/types/weather";

interface Props {
  city: City;
  data: WeatherData;
  updatedAt: number;
  refreshing: boolean;
  onRefresh: () => void;
}

export function CurrentWeatherCard({ city, data, updatedAt, refreshing, onRefresh }: Props) {
  const { unit, favorites } = usePreferences();
  const now = useNow();
  const { current } = data;
  const { label, Icon } = getWeatherInfo(current.weatherCode, current.isDay);
  const favorite = isFavorite(favorites, city);
  const region = cityLabel(city);
  const localTime = now ? formatCityNow(now, data.timezone) : "";
  const updated = new Intl.DateTimeFormat("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(new Date(updatedAt));

  return (
    <section
      aria-label="Current weather"
      className={cn(
        "relative overflow-hidden rounded-3xl p-6 text-hero-foreground shadow-hero sm:p-8",
        current.isDay ? "bg-hero-day" : "bg-hero-night",
      )}
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-hero-foreground/10 blur-2xl"
      />

      <div className="relative grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4">
        <div className="min-w-0">
          <h1 className="flex items-center gap-2 text-2xl font-medium sm:text-3xl">
            <MapPin className="size-5 shrink-0 opacity-80" aria-hidden />
            <span className="truncate">{city.name}</span>
          </h1>
          {region && <p className="mt-1 truncate text-hero-foreground/80">{region}</p>}
          <p className="mt-1 min-h-5 text-sm text-hero-foreground/80">{localTime}</p>
        </div>
        <button
          type="button"
          aria-pressed={favorite}
          aria-label={favorite ? "Remove from favorites" : "Add to favorites"}
          onClick={() => preferences.toggleFavorite(city)}
          className="flex size-11 shrink-0 items-center justify-center rounded-full bg-hero-foreground/15 transition hover:bg-hero-foreground/25 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-hero-foreground active:scale-95"
        >
          <Star className={cn("size-5 transition-colors", favorite && "fill-sun text-sun")} />
        </button>
      </div>

      <div className="relative mt-8 flex flex-wrap items-end justify-between gap-6">
        <div>
          <p className="flex items-start font-display font-light leading-none">
            <span className="text-8xl tracking-tight sm:text-9xl">
              {formatTemp(current.temperature, unit).replace("°", "")}
            </span>
            <span className="mt-2 text-3xl sm:text-4xl">{unitLabel(unit)}</span>
          </p>
          <p className="mt-3 text-lg font-medium">{label}</p>
          <p className="text-hero-foreground/80">
            Feels like {formatTemp(current.feelsLike, unit)}
          </p>
        </div>
        <Icon className="size-24 shrink-0 sm:size-32" strokeWidth={1.25} aria-hidden />
      </div>

      <div className="relative mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-hero-foreground/20 pt-4 text-sm">
        <div className="flex items-center gap-4 font-medium">
          <span className="flex items-center gap-1">
            <ArrowUp className="size-4" aria-hidden />
            <span className="sr-only">High</span>
            {formatTemp(current.max, unit)}
          </span>
          <span className="flex items-center gap-1 text-hero-foreground/80">
            <ArrowDown className="size-4" aria-hidden />
            <span className="sr-only">Low</span>
            {formatTemp(current.min, unit)}
          </span>
        </div>
        <button
          type="button"
          onClick={onRefresh}
          disabled={refreshing}
          className="flex items-center gap-2 rounded-full px-2 py-1 text-hero-foreground/80 transition hover:text-hero-foreground focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-hero-foreground"
        >
          <RefreshCw className={cn("size-3.5", refreshing && "animate-spin")} aria-hidden />
          {refreshing ? "Updating…" : `Updated ${updated}`}
        </button>
      </div>
    </section>
  );
}
