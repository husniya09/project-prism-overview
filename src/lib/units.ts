import type { TemperatureUnit } from "@/types/weather";

export function toUnit(celsius: number, unit: TemperatureUnit): number {
  return unit === "f" ? (celsius * 9) / 5 + 32 : celsius;
}

export function formatTemp(celsius: number, unit: TemperatureUnit): string {
  return `${Math.round(toUnit(celsius, unit))}°`;
}

export function unitLabel(unit: TemperatureUnit): string {
  return unit === "f" ? "°F" : "°C";
}

const DIRECTIONS = ["N", "NE", "E", "SE", "S", "SW", "W", "NW"] as const;

export function windDirectionLabel(degrees: number): string {
  const index = Math.round((((degrees % 360) + 360) % 360) / 45) % 8;
  return DIRECTIONS[index] ?? "N";
}

export function uvCategory(uv: number): string {
  if (uv < 3) return "Low";
  if (uv < 6) return "Moderate";
  if (uv < 8) return "High";
  if (uv < 11) return "Very high";
  return "Extreme";
}

export function pressureCategory(hpa: number): string {
  if (hpa < 1009) return "Low";
  if (hpa > 1022) return "High";
  return "Normal";
}

export function visibilityCategory(km: number): string {
  if (km < 1) return "Poor";
  if (km < 5) return "Moderate";
  if (km < 10) return "Good";
  return "Excellent";
}

/** "2026-12-16T07:42" -> "07:42" (times from the API are already local to the city). */
export function clockTime(iso: string): string {
  return iso.slice(11, 16);
}

export function minutesOfDay(iso: string): number {
  const hours = Number(iso.slice(11, 13));
  const minutes = Number(iso.slice(14, 16));
  return (Number.isFinite(hours) ? hours : 0) * 60 + (Number.isFinite(minutes) ? minutes : 0);
}

export function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

export function formatDay(date: string): { weekday: string; label: string } {
  const parsed = new Date(`${date}T12:00:00Z`);
  return {
    weekday: new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "UTC" }).format(parsed),
    label: new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      timeZone: "UTC",
    }).format(parsed),
  };
}

export function formatCityNow(now: Date, timezone: string): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      timeZone: timezone,
      weekday: "long",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    }).format(now);
  } catch {
    return "";
  }
}

export function cityLabel(city: { name: string; admin1?: string; country?: string }): string {
  return [city.admin1 !== city.name ? city.admin1 : undefined, city.country]
    .filter((part): part is string => Boolean(part))
    .join(", ");
}
