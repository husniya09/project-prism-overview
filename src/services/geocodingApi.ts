import type { City, GeocodingResponse, GeocodingResult } from "@/types/weather";
import { fetchJson } from "./http";

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";

export function toCity(result: GeocodingResult): City {
  return {
    id: String(result.id),
    name: result.name,
    latitude: result.latitude,
    longitude: result.longitude,
    timezone: result.timezone ?? "auto",
    ...(result.country ? { country: result.country } : {}),
    ...(result.admin1 ? { admin1: result.admin1 } : {}),
  };
}

export async function searchCities(name: string, signal?: AbortSignal): Promise<City[]> {
  const params = new URLSearchParams({ name, count: "8", language: "en", format: "json" });
  const data = await fetchJson<GeocodingResponse>(`${GEOCODING_URL}?${params}`, signal);
  return (data.results ?? []).map(toCity);
}
