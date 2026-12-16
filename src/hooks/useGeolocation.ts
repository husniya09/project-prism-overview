import { useCallback, useState } from "react";
import type { City } from "@/types/weather";

export type GeolocationStatus = "idle" | "locating" | "denied" | "unavailable" | "error";

export const GEOLOCATION_MESSAGES: Record<Exclude<GeolocationStatus, "idle" | "locating">, string> =
  {
    denied:
      "Location access was denied. Allow location for this site in your browser settings, or search for your city instead.",
    unavailable: "Your location isn't available on this device. Search for your city instead.",
    error: "We couldn't find your location in time. Please try again or search for your city.",
  };

export function useGeolocation(onLocated: (city: City) => void) {
  const [status, setStatus] = useState<GeolocationStatus>("idle");

  const locate = useCallback(() => {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      setStatus("unavailable");
      return;
    }
    setStatus("locating");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setStatus("idle");
        onLocated({
          id: `geo:${latitude.toFixed(2)},${longitude.toFixed(2)}`,
          name: "My location",
          latitude,
          longitude,
          timezone: "auto",
        });
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) setStatus("denied");
        else if (error.code === error.POSITION_UNAVAILABLE) setStatus("unavailable");
        else setStatus("error");
      },
      { timeout: 10000, maximumAge: 5 * 60 * 1000 },
    );
  }, [onLocated]);

  return { status, locate, dismiss: () => setStatus("idle") };
}
