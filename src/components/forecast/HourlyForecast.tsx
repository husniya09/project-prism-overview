import { Droplet } from "lucide-react";
import { usePreferences } from "@/hooks/usePreferences";
import { clockTime, formatTemp } from "@/lib/units";
import { getWeatherInfo } from "@/lib/weatherCodes";
import { cn } from "@/lib/utils";
import type { HourlyPoint } from "@/types/weather";

export function HourlyForecast({ hours }: { hours: HourlyPoint[] }) {
  const { unit } = usePreferences();
  return (
    <section
      aria-labelledby="hourly-heading"
      className="min-w-0 rounded-3xl border border-border bg-card py-5 shadow-soft"
    >
      <h2 id="hourly-heading" className="px-5 text-lg font-medium">
        Next 24 hours
      </h2>
      <ul className="scrollbar-none mt-4 flex gap-2 overflow-x-auto px-5 pb-1" tabIndex={0} aria-label="Hourly forecast">
        {hours.map((hour, index) => {
          const { label, Icon } = getWeatherInfo(hour.weatherCode, hour.isDay);
          return (
            <li
              key={hour.time}
              className={cn(
                "flex w-16 shrink-0 flex-col items-center gap-2 rounded-2xl px-2 py-3 text-sm",
                index === 0 ? "bg-primary text-primary-foreground" : "bg-muted/60",
              )}
            >
              <span className={cn("font-medium", index !== 0 && "text-muted-foreground")}>
                {index === 0 ? "Now" : clockTime(hour.time)}
              </span>
              <Icon className="size-6" strokeWidth={1.75} role="img" aria-label={label} />
              <span className="font-display text-base font-medium">
                {formatTemp(hour.temperature, unit)}
              </span>
              <span
                className={cn(
                  "flex items-center gap-0.5 text-xs",
                  index === 0 ? "text-primary-foreground" : "text-rain",
                )}
                aria-label={`${hour.precipitationProbability}% chance of precipitation`}
              >
                <Droplet className="size-3" aria-hidden />
                {hour.precipitationProbability}%
              </span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
