/** A place the user can pick. `timezone` is an IANA name, or "auto" for a located position. */
export interface City {
  id: string;
  name: string;
  country?: string;
  admin1?: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export type TemperatureUnit = "c" | "f";
export type Theme = "light" | "dark";

// ---- Open-Meteo geocoding API ----
export interface GeocodingResult {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  country_code?: string;
  admin1?: string;
  timezone?: string;
}

export interface GeocodingResponse {
  results?: GeocodingResult[];
}

// ---- Open-Meteo forecast API ----
export interface ForecastResponse {
  timezone: string;
  utc_offset_seconds: number;
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    is_day: number;
    weather_code: number;
    pressure_msl: number;
    wind_speed_10m: number;
    wind_direction_10m: number;
    visibility: number | null;
    uv_index: number | null;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    weather_code: number[];
    precipitation_probability: (number | null)[];
    is_day: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: (number | null)[];
    sunrise: string[];
    sunset: string[];
    uv_index_max: (number | null)[];
  };
}

// ---- App model (all temperatures in Celsius, times local to the city) ----
export interface CurrentWeather {
  time: string;
  temperature: number;
  feelsLike: number;
  humidity: number;
  isDay: boolean;
  weatherCode: number;
  pressure: number;
  windSpeed: number;
  windDirection: number;
  visibility: number | null;
  uvIndex: number | null;
  min: number;
  max: number;
  sunrise: string;
  sunset: string;
}

export interface HourlyPoint {
  time: string;
  temperature: number;
  weatherCode: number;
  precipitationProbability: number;
  isDay: boolean;
}

export interface DailyPoint {
  date: string;
  weatherCode: number;
  max: number;
  min: number;
  precipitationProbability: number;
}

export interface WeatherData {
  timezone: string;
  current: CurrentWeather;
  hourly: HourlyPoint[];
  daily: DailyPoint[];
}
