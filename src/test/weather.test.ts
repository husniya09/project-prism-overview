import { QueryClient } from "@tanstack/react-query";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  GEOCODING_STALE_MS,
  WEATHER_STALE_MS,
  geocodingQueryOptions,
  weatherKey,
  weatherQueryOptions,
} from "@/lib/cache";
import { MAX_RECENTS, addRecent, toggleFavorite } from "@/lib/preferences";
import { formatTemp, windDirectionLabel } from "@/lib/units";
import { getWeatherInfo } from "@/lib/weatherCodes";
import { normalizeForecast } from "@/services/weatherApi";
import type { City, ForecastResponse } from "@/types/weather";

const city = (id: string, latitude = 51.5, longitude = -0.12): City => ({
  id,
  name: `City ${id}`,
  latitude,
  longitude,
  timezone: "Europe/London",
});

function rawForecast(): ForecastResponse {
  const hours = Array.from({ length: 72 }, (_, i) => {
    const day = 16 + Math.floor(i / 24);
    return `2026-12-${day}T${String(i % 24).padStart(2, "0")}:00`;
  });
  const days = Array.from({ length: 8 }, (_, i) => `2026-12-${16 + i}`);
  return {
    timezone: "Europe/London",
    utc_offset_seconds: 0,
    current: {
      time: "2026-12-16T21:15",
      temperature_2m: 5,
      relative_humidity_2m: 80,
      apparent_temperature: 2,
      is_day: 0,
      weather_code: 61,
      pressure_msl: 1012,
      wind_speed_10m: 14,
      wind_direction_10m: 270,
      visibility: 9000,
      uv_index: 0,
    },
    hourly: {
      time: hours,
      temperature_2m: hours.map((_, i) => i),
      weather_code: hours.map(() => 3),
      precipitation_probability: hours.map(() => null),
      is_day: hours.map(() => 0),
    },
    daily: {
      time: days,
      weather_code: days.map(() => 3),
      temperature_2m_max: days.map((_, i) => 10 + i),
      temperature_2m_min: days.map((_, i) => i),
      precipitation_probability_max: days.map(() => 40),
      sunrise: days.map((d) => `${d}T08:00`),
      sunset: days.map((d) => `${d}T15:50`),
      uv_index_max: days.map(() => 1),
    },
  };
}

afterEach(() => vi.unstubAllGlobals());

describe("temperature unit", () => {
  it("shows Celsius as is and converts to Fahrenheit", () => {
    expect(formatTemp(20, "c")).toBe("20°");
    expect(formatTemp(20, "f")).toBe("68°");
    expect(formatTemp(-40, "f")).toBe("-40°");
  });
});

describe("weather conditions", () => {
  it("names conditions from the weather code", () => {
    expect(getWeatherInfo(0, true).label).toBe("Sunny");
    expect(getWeatherInfo(3).label).toBe("Cloudy");
    expect(getWeatherInfo(63).label).toBe("Rainy");
    expect(getWeatherInfo(73).label).toBe("Snowy");
  });

  it("names wind direction from degrees", () => {
    expect(windDirectionLabel(0)).toBe("N");
    expect(windDirectionLabel(270)).toBe("W");
    expect(windDirectionLabel(359)).toBe("N");
  });
});

describe("forecast", () => {
  it("shows the next 24 hours starting from the current hour, and 7 days", () => {
    const data = normalizeForecast(rawForecast());
    expect(data.hourly).toHaveLength(24);
    expect(data.hourly[0]?.time).toBe("2026-12-16T21:00");
    expect(data.hourly[23]?.time).toBe("2026-12-17T20:00");
    expect(data.hourly[0]?.precipitationProbability).toBe(0);
    expect(data.daily).toHaveLength(7);
    expect(data.current.min).toBe(0);
    expect(data.current.max).toBe(10);
  });
});

describe("recent searches and favorites", () => {
  it("puts the newest search first without duplicates and caps the list", () => {
    const list = addRecent([city("1"), city("2")], city("2"));
    expect(list.map((c) => c.id)).toEqual(["2", "1"]);

    let many: City[] = [];
    for (let i = 0; i < MAX_RECENTS + 3; i++) many = addRecent(many, city(String(i)));
    expect(many).toHaveLength(MAX_RECENTS);
  });

  it("adds a favorite and removes it again", () => {
    const added = toggleFavorite([], city("1"));
    expect(added.map((c) => c.id)).toEqual(["1"]);
    expect(toggleFavorite(added, city("1"))).toEqual([]);
  });
});

describe("caching", () => {
  it("keeps weather fresh for 10 minutes and city searches for 30", () => {
    expect(WEATHER_STALE_MS).toBe(10 * 60 * 1000);
    expect(GEOCODING_STALE_MS).toBe(30 * 60 * 1000);
    expect(weatherQueryOptions(city("1")).staleTime).toBe(WEATHER_STALE_MS);
    expect(geocodingQueryOptions("lon").staleTime).toBe(GEOCODING_STALE_MS);
  });

  it("uses the city coordinates in the cache key", () => {
    expect(weatherKey(city("1", 51.5074, -0.1278))).toEqual([
      "weather",
      "51.51",
      "-0.13",
      "Europe/London",
    ]);
    expect(weatherKey(city("1", 48.85, 2.35))).not.toEqual(weatherKey(city("1")));
  });

  it("reuses cached weather instead of requesting it again", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify(rawForecast())));
    vi.stubGlobal("fetch", fetchMock);
    const client = new QueryClient();

    await client.fetchQuery(weatherQueryOptions(city("1")));
    await client.fetchQuery(weatherQueryOptions(city("1")));
    expect(fetchMock).toHaveBeenCalledTimes(1);

    await client.fetchQuery(weatherQueryOptions(city("2", 48.85, 2.35)));
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("reuses cached city search results", async () => {
    const fetchMock = vi.fn(async () => new Response(JSON.stringify({ results: [] })));
    vi.stubGlobal("fetch", fetchMock);
    const client = new QueryClient();

    await client.fetchQuery(geocodingQueryOptions("London"));
    await client.fetchQuery(geocodingQueryOptions(" london "));
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });
});
