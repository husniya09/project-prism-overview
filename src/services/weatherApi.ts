import type { City, ForecastResponse, HourlyPoint, DailyPoint, WeatherData } from "@/types/weather";
import { fetchJson } from "./http";

const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

const CURRENT = [
  "temperature_2m",
  "relative_humidity_2m",
  "apparent_temperature",
  "is_day",
  "weather_code",
  "pressure_msl",
  "wind_speed_10m",
  "wind_direction_10m",
  "visibility",
  "uv_index",
];
const HOURLY = ["temperature_2m", "weather_code", "precipitation_probability", "is_day"];
const DAILY = [
  "weather_code",
  "temperature_2m_max",
  "temperature_2m_min",
  "precipitation_probability_max",
  "sunrise",
  "sunset",
  "uv_index_max",
];

export const HOURS_SHOWN = 24;

/** Turns the raw Open-Meteo response into the app model: next 24 hours and 7 days. */
export function normalizeForecast(raw: ForecastResponse): WeatherData {
  const { current, hourly, daily } = raw;

  const currentHour = `${current.time.slice(0, 13)}:00`;
  const found = hourly.time.findIndex((time) => time >= currentHour);
  const start = found === -1 ? 0 : found;
  const hours: HourlyPoint[] = hourly.time.slice(start, start + HOURS_SHOWN).map((time, offset) => {
    const i = start + offset;
    return {
      time,
      temperature: hourly.temperature_2m[i] ?? 0,
      weatherCode: hourly.weather_code[i] ?? 0,
      precipitationProbability: hourly.precipitation_probability[i] ?? 0,
      isDay: (hourly.is_day[i] ?? 1) === 1,
    };
  });

  const days: DailyPoint[] = daily.time.slice(0, 7).map((date, i) => ({
    date,
    weatherCode: daily.weather_code[i] ?? 0,
    max: daily.temperature_2m_max[i] ?? 0,
    min: daily.temperature_2m_min[i] ?? 0,
    precipitationProbability: daily.precipitation_probability_max[i] ?? 0,
  }));

  return {
    timezone: raw.timezone,
    current: {
      time: current.time,
      temperature: current.temperature_2m,
      feelsLike: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      isDay: current.is_day === 1,
      weatherCode: current.weather_code,
      pressure: current.pressure_msl,
      windSpeed: current.wind_speed_10m,
      windDirection: current.wind_direction_10m,
      visibility: current.visibility,
      uvIndex: current.uv_index ?? daily.uv_index_max[0] ?? null,
      min: daily.temperature_2m_min[0] ?? current.temperature_2m,
      max: daily.temperature_2m_max[0] ?? current.temperature_2m,
      sunrise: daily.sunrise[0] ?? "",
      sunset: daily.sunset[0] ?? "",
    },
    hourly: hours,
    daily: days,
  };
}

export async function fetchWeather(city: City, signal?: AbortSignal): Promise<WeatherData> {
  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    timezone: city.timezone,
    current: CURRENT.join(","),
    hourly: HOURLY.join(","),
    daily: DAILY.join(","),
    forecast_days: "8",
    wind_speed_unit: "kmh",
  });
  const raw = await fetchJson<ForecastResponse>(`${FORECAST_URL}?${params}`, signal);
  return normalizeForecast(raw);
}
