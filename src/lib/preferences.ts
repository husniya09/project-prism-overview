import type { City, TemperatureUnit, Theme } from "@/types/weather";

export interface Preferences {
  unit: TemperatureUnit;
  theme: Theme;
  selected: City | null;
  favorites: City[];
  recents: City[];
}

export const STORAGE_KEY = "weathernow:prefs:v1";
export const MAX_RECENTS = 8;

/** Shown the first time someone opens the app, before they pick a city. */
export const DEFAULT_CITY: City = {
  id: "1512569",
  name: "Tashkent",
  country: "Uzbekistan",
  admin1: "Tashkent",
  latitude: 41.26465,
  longitude: 69.21627,
  timezone: "Asia/Tashkent",
};

// ---- Pure rules ----
export function addRecent(recents: City[], city: City, max = MAX_RECENTS): City[] {
  return [city, ...recents.filter((item) => item.id !== city.id)].slice(0, max);
}

export function isFavorite(favorites: City[], city: City): boolean {
  return favorites.some((item) => item.id === city.id);
}

export function toggleFavorite(favorites: City[], city: City): City[] {
  return isFavorite(favorites, city)
    ? favorites.filter((item) => item.id !== city.id)
    : [...favorites, city];
}

// ---- Store (browser storage, read only after hydration) ----
const SERVER_STATE: Preferences = {
  unit: "c",
  theme: "light",
  selected: null,
  favorites: [],
  recents: [],
};

function isCity(value: unknown): value is City {
  if (typeof value !== "object" || value === null) return false;
  const city = value as Partial<City>;
  return (
    typeof city.id === "string" &&
    typeof city.name === "string" &&
    typeof city.latitude === "number" &&
    typeof city.longitude === "number" &&
    typeof city.timezone === "string"
  );
}

function readStored(): Preferences {
  const prefersDark =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
  const fallback: Preferences = {
    ...SERVER_STATE,
    theme: prefersDark ? "dark" : "light",
    selected: DEFAULT_CITY,
  };
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const stored = JSON.parse(raw) as Partial<Preferences>;
    return {
      unit: stored.unit === "f" ? "f" : "c",
      theme: stored.theme === "dark" || stored.theme === "light" ? stored.theme : fallback.theme,
      selected: isCity(stored.selected) ? stored.selected : DEFAULT_CITY,
      favorites: Array.isArray(stored.favorites) ? stored.favorites.filter(isCity) : [],
      recents: Array.isArray(stored.recents) ? stored.recents.filter(isCity) : [],
    };
  } catch {
    return fallback;
  }
}

let state: Preferences = SERVER_STATE;
let loaded = false;
const listeners = new Set<() => void>();

export function getSnapshot(): Preferences {
  if (!loaded) {
    state = readStored();
    loaded = true;
  }
  return state;
}

export function getServerSnapshot(): Preferences {
  return SERVER_STATE;
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

function update(change: (current: Preferences) => Preferences) {
  state = change(getSnapshot());
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage can be full or blocked; the app keeps working for this visit.
  }
  listeners.forEach((listener) => listener());
}

export const preferences = {
  setUnit: (unit: TemperatureUnit) => update((s) => ({ ...s, unit })),
  setTheme: (theme: Theme) => update((s) => ({ ...s, theme })),
  /** `remember` adds the city to recent searches. */
  selectCity: (city: City, remember = false) =>
    update((s) => ({
      ...s,
      selected: city,
      recents: remember ? addRecent(s.recents, city) : s.recents,
    })),
  toggleFavorite: (city: City) =>
    update((s) => ({ ...s, favorites: toggleFavorite(s.favorites, city) })),
  removeRecent: (city: City) =>
    update((s) => ({ ...s, recents: s.recents.filter((item) => item.id !== city.id) })),
  clearRecents: () => update((s) => ({ ...s, recents: [] })),
};
