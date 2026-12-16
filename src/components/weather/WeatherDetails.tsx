import { Droplets, Eye, Gauge, Navigation2, Sun, Sunrise, Sunset, Wind } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import {
  clamp01,
  clockTime,
  minutesOfDay,
  pressureCategory,
  uvCategory,
  visibilityCategory,
  windDirectionLabel,
} from "@/lib/units";
import { cn } from "@/lib/utils";
import type { WeatherData } from "@/types/weather";

function Meter({ value, label, tone = "primary" }: { value: number; label: string; tone?: "primary" | "sun" }) {
  const percent = Math.round(clamp01(value) * 100);
  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={percent}
      className="h-2 overflow-hidden rounded-full bg-muted"
    >
      <div
        className={cn(
          "h-full rounded-full transition-[width] duration-700 ease-out",
          tone === "sun" ? "bg-sun" : "bg-primary",
        )}
        style={{ width: `${percent}%` }}
      />
    </div>
  );
}

function DetailCard({
  Icon,
  title,
  value,
  unit,
  hint,
  children,
}: {
  Icon: LucideIcon;
  title: string;
  value: string;
  unit?: string;
  hint: string;
  children?: ReactNode;
}) {
  return (
    <article className="flex flex-col rounded-2xl border border-border bg-card p-4 shadow-soft transition-transform duration-200 hover:-translate-y-0.5 sm:p-5">
      <h3 className="flex items-center gap-2 font-sans text-sm font-medium text-muted-foreground">
        <Icon className="size-4 text-primary" aria-hidden />
        {title}
      </h3>
      <p className="mt-3 font-display text-3xl font-medium leading-none">
        {value}
        {unit && <span className="ml-1 text-base font-normal text-muted-foreground">{unit}</span>}
      </p>
      <p className="mt-1.5 text-sm text-muted-foreground">{hint}</p>
      {children && <div className="mt-auto pt-4">{children}</div>}
    </article>
  );
}

export function WeatherDetails({ data }: { data: WeatherData }) {
  const { current } = data;
  const uv = current.uvIndex;
  const visibilityKm = current.visibility === null ? null : current.visibility / 1000;
  const sunrise = minutesOfDay(current.sunrise);
  const sunset = minutesOfDay(current.sunset);
  const daylight = clamp01((minutesOfDay(current.time) - sunrise) / (sunset - sunrise));
  const hasSun = current.sunrise !== "" && current.sunset !== "";

  return (
    <section aria-labelledby="details-heading">
      <h2 id="details-heading" className="mb-3 text-lg font-medium">
        Weather details
      </h2>
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
        <DetailCard
          Icon={Droplets}
          title="Humidity"
          value={`${Math.round(current.humidity)}`}
          unit="%"
          hint={current.humidity >= 70 ? "Humid" : current.humidity <= 30 ? "Dry" : "Comfortable"}
        >
          <Meter value={current.humidity / 100} label="Humidity" />
        </DetailCard>

        <DetailCard
          Icon={Wind}
          title="Wind"
          value={`${Math.round(current.windSpeed)}`}
          unit="km/h"
          hint={`From ${windDirectionLabel(current.windDirection)} · ${Math.round(current.windDirection)}°`}
        >
          <div className="flex items-center gap-3">
            <span className="flex size-10 items-center justify-center rounded-full bg-muted">
              <Navigation2
                className="size-5 text-primary transition-transform duration-700"
                style={{ transform: `rotate(${current.windDirection + 180}deg)` }}
                aria-hidden
              />
            </span>
            <div className="min-w-0 flex-1">
              <Meter value={current.windSpeed / 60} label="Wind speed" />
            </div>
          </div>
        </DetailCard>

        <DetailCard
          Icon={Sun}
          title="UV index"
          value={uv === null ? "—" : uv.toFixed(1)}
          hint={uv === null ? "Not available" : uvCategory(uv)}
        >
          <Meter value={(uv ?? 0) / 11} label="UV index" tone="sun" />
        </DetailCard>

        <DetailCard
          Icon={Gauge}
          title="Pressure"
          value={`${Math.round(current.pressure)}`}
          unit="hPa"
          hint={pressureCategory(current.pressure)}
        >
          <Meter value={(current.pressure - 970) / 80} label="Atmospheric pressure" />
        </DetailCard>

        <DetailCard
          Icon={Eye}
          title="Visibility"
          value={visibilityKm === null ? "—" : visibilityKm.toFixed(visibilityKm < 10 ? 1 : 0)}
          {...(visibilityKm === null ? {} : { unit: "km" })}
          hint={visibilityKm === null ? "Not available" : visibilityCategory(visibilityKm)}
        >
          <Meter value={(visibilityKm ?? 0) / 20} label="Visibility" />
        </DetailCard>

        <DetailCard
          Icon={Sunrise}
          title="Sunrise & sunset"
          value={hasSun ? clockTime(current.sunrise) : "—"}
          hint={hasSun ? `Sunset at ${clockTime(current.sunset)}` : "Not available"}
        >
          <div className="flex items-center gap-2 text-muted-foreground">
            <Sunrise className="size-4 shrink-0 text-sun" aria-hidden />
            <div className="min-w-0 flex-1">
              <Meter value={hasSun ? daylight : 0} label="Daylight passed" tone="sun" />
            </div>
            <Sunset className="size-4 shrink-0 text-sun" aria-hidden />
          </div>
        </DetailCard>
      </div>
    </section>
  );
}
