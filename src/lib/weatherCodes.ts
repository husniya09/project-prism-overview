import {
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudMoon,
  CloudRain,
  CloudRainWind,
  CloudSnow,
  CloudSun,
  Moon,
  Snowflake,
  Sun,
  type LucideIcon,
} from "lucide-react";

export interface WeatherInfo {
  label: string;
  Icon: LucideIcon;
}

/** Maps a WMO weather code (as returned by Open-Meteo) to a label and icon. */
export function getWeatherInfo(code: number, isDay = true): WeatherInfo {
  if (code === 0) return { label: isDay ? "Sunny" : "Clear", Icon: isDay ? Sun : Moon };
  if (code === 1) return { label: "Mostly clear", Icon: isDay ? Sun : Moon };
  if (code === 2) return { label: "Partly cloudy", Icon: isDay ? CloudSun : CloudMoon };
  if (code === 3) return { label: "Cloudy", Icon: Cloud };
  if (code === 45 || code === 48) return { label: "Foggy", Icon: CloudFog };
  if (code >= 51 && code <= 57) return { label: "Drizzle", Icon: CloudDrizzle };
  if (code >= 61 && code <= 67) return { label: "Rainy", Icon: CloudRain };
  if (code >= 71 && code <= 75) return { label: "Snowy", Icon: CloudSnow };
  if (code === 77) return { label: "Snow grains", Icon: Snowflake };
  if (code >= 80 && code <= 82) return { label: "Rain showers", Icon: CloudRainWind };
  if (code === 85 || code === 86) return { label: "Snow showers", Icon: CloudSnow };
  if (code >= 95 && code <= 99) return { label: "Thunderstorm", Icon: CloudLightning };
  return { label: "Cloudy", Icon: Cloud };
}
