import { useQuery } from "@tanstack/react-query";
import { weatherQueryOptions } from "@/lib/cache";
import { DEFAULT_CITY } from "@/lib/preferences";
import type { City } from "@/types/weather";

export function useWeather(city: City | null) {
  return useQuery({ ...weatherQueryOptions(city ?? DEFAULT_CITY), enabled: city !== null });
}
