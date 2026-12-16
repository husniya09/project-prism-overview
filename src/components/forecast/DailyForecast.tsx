import { Droplet } from "lucide-react";
import { usePreferences } from "@/hooks/usePreferences";
import { clamp01, formatDay, formatTemp } from "@/lib/units";
import { getWeatherInfo } from "@/lib/weatherCodes";
import type { DailyPoint } from "@/types/weather";

export function DailyForecast({ days }: { days: DailyPoint[] }) {
  const { unit } = usePreferences();
  const weekMin = Math.min(...days.map((day) => day.min));
  const weekMax = Math.max(...days.map((day) => day.max));
  const span = weekMax - weekMin || 1;

  return (
    <section
      aria-labelledby="daily-heading"
      className="rounded-3xl border border-border bg-card p-5 shadow-soft"
    >
      <h2 id="daily-heading" className="text-lg font-medium">
        7-day forecast
      </h2>
      <ul className="mt-2 divide-y divide-border">
        {days.map((day, index) => {
          const { label, Icon } = getWeatherInfo(day.weatherCode);
          const { weekday, label: dateLabel } = formatDay(day.date);
          const left = clamp01((day.min - weekMin) / span) * 100;
          const width = Math.max(8, clamp01((day.max - day.min) / span) * 100);
          return (
            <li
              key={day.date}
              className="grid grid-cols-[3.5rem_auto_minmax(0,1fr)_auto] items-center gap-3 py-3"
            >
              <div>
                <p className="font-medium">{index === 0 ? "Today" : weekday}</p>
                <p className="text-xs text-muted-foreground">{dateLabel}</p>
              </div>
              <Icon className="size-6 text-primary" strokeWidth={1.75} aria-hidden />
              <div className="min-w-0">
                <p className="truncate text-sm">{label}</p>
                <p
                  className="flex items-center gap-0.5 text-xs text-rain"
                  aria-label={`${day.precipitationProbability}% chance of precipitation`}
                >
                  <Droplet className="size-3" aria-hidden />
                  {day.precipitationProbability}%
                </p>
              </div>
              <div className="flex items-center gap-2 text-sm font-medium">
                <span className="w-8 text-right text-muted-foreground">
                  <span className="sr-only">Low </span>
                  {formatTemp(day.min, unit)}
                </span>
                <span className="relative hidden h-1.5 w-16 rounded-full bg-muted sm:block lg:hidden xl:block" aria-hidden>
                  <span
                    className="absolute inset-y-0 rounded-full bg-linear-to-r from-primary to-sun"
                    style={{ left: `${Math.min(left, 100 - width)}%`, width: `${width}%` }}
                  />
                </span>
                <span className="w-8 text-right">
                  <span className="sr-only">High </span>
                  {formatTemp(day.max, unit)}
                </span>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
