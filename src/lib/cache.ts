import { queryOptions } from "@tanstack/react-query";
import { searchCities } from "@/services/geocodingApi";
import { fetchWeather } from "@/services/weatherApi";
import type { City } from "@/types/weather";

const MINUTE = 60 * 1000;

/** Weather stays fresh for 10 minutes, city search results for 30. */
export const WEATHER_STALE_MS = 10 * MINUTE;
export const GEOCODING_STALE_MS = 30 * MINUTE;
const WEATHER_GC_MS = 60 * MINUTE;
const GEOCODING_GC_MS = 60 * MINUTE;

/** Coordinates are rounded so the same place always maps to the same cache entry. */
export function weatherKey(city: Pick<City, "latitude" | "longitude" | "timezone">) {
  return [
    "weather",
    city.latitude.toFixed(2),
    city.longitude.toFixed(2),
    city.timezone,
  ] as const;
}

export function geocodingKey(name: string) {
  return ["geocoding", name.trim().toLowerCase()] as const;
}

export function weatherQueryOptions(city: City) {
  return queryOptions({
    queryKey: weatherKey(city),
    queryFn: ({ signal }) => fetchWeather(city, signal),
    staleTime: WEATHER_STALE_MS,
    gcTime: WEATHER_GC_MS,
    // Keeps an open page up to date once the cached data goes stale.
    refetchInterval: WEATHER_STALE_MS,
  });
}

export function geocodingQueryOptions(name: string) {
  return queryOptions({
    queryKey: geocodingKey(name),
    queryFn: ({ signal }) => searchCities(name.trim(), signal),
    staleTime: GEOCODING_STALE_MS,
    gcTime: GEOCODING_GC_MS,
  });
}
