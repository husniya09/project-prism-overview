import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, Loader2, LocateFixed, X } from "lucide-react";
import { useCallback } from "react";
import { DailyForecast } from "@/components/forecast/DailyForecast";
import { HourlyForecast } from "@/components/forecast/HourlyForecast";
import { CitySearch } from "@/components/search/CitySearch";
import { Button } from "@/components/ui/button";
import { CurrentWeatherCard } from "@/components/weather/CurrentWeatherCard";
import { WeatherDetails } from "@/components/weather/WeatherDetails";
import { WeatherError, WeatherSkeleton } from "@/components/weather/WeatherStates";
import { GEOLOCATION_MESSAGES, useGeolocation } from "@/hooks/useGeolocation";
import { usePreferences } from "@/hooks/usePreferences";
import { useWeather } from "@/hooks/useWeather";
import { preferences } from "@/lib/preferences";
import { describeError } from "@/services/http";
import type { City } from "@/types/weather";

const TITLE = "WeatherNow — Live weather for any city";
const DESCRIPTION =
  "Search any city worldwide for live conditions, an hourly outlook and a 7-day forecast.";

// The home route ships no og:image, so serve-time hosting can inject the
// project's social preview (explicit og:image or latest screenshot).
export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const { selected } = usePreferences();
  const weather = useWeather(selected);
  const onLocated = useCallback((city: City) => preferences.selectCity(city), []);
  const geo = useGeolocation(onLocated);
  const locating = geo.status === "locating";
  const geoProblem = geo.status === "idle" || geo.status === "locating" ? null : geo.status;

  return (
    <div className="space-y-6">
      <div className="flex gap-2 sm:gap-3">
        <CitySearch onSelect={(city) => preferences.selectCity(city, true)} />
        <Button
          variant="outline"
          onClick={geo.locate}
          disabled={locating}
          aria-label="Use my location"
          className="h-12 shrink-0 rounded-full bg-card px-3.5 shadow-soft sm:px-5"
        >
          {locating ? <Loader2 className="animate-spin" /> : <LocateFixed />}
          <span className="hidden sm:inline">{locating ? "Locating…" : "Use my location"}</span>
        </Button>
      </div>

      {geoProblem && (
        <div
          role="alert"
          className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 rounded-2xl border border-sun bg-card p-4 text-sm"
        >
          <AlertTriangle className="mt-0.5 size-5 text-sun" aria-hidden />
          <p>{GEOLOCATION_MESSAGES[geoProblem]}</p>
          <button
            type="button"
            aria-label="Dismiss"
            onClick={geo.dismiss}
            className="rounded-full p-1 text-muted-foreground hover:bg-muted hover:text-foreground"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {!selected || (weather.isPending && !weather.data) ? (
        <WeatherSkeleton />
      ) : !weather.data ? (
        <WeatherError
          error={weather.error}
          onRetry={() => void weather.refetch()}
          retrying={weather.isFetching}
        />
      ) : (
        <>
          {weather.isError && (
            <p role="status" className="rounded-2xl border border-border bg-card px-4 py-3 text-sm">
              <span className="font-medium">{describeError(weather.error).title}.</span>{" "}
              <span className="text-muted-foreground">
                Showing the last saved weather for {selected.name}.
              </span>
            </p>
          )}
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="min-w-0 space-y-6 lg:col-span-2">
              <CurrentWeatherCard
                city={selected}
                data={weather.data}
                updatedAt={weather.dataUpdatedAt}
                refreshing={weather.isFetching}
                onRefresh={() => void weather.refetch()}
              />
              <HourlyForecast hours={weather.data.hourly} />
            </div>
            <DailyForecast days={weather.data.daily} />
          </div>
          <WeatherDetails data={weather.data} />
        </>
      )}
    </div>
  );
}
