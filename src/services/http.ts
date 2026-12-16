export type ApiErrorKind = "network" | "api";

export class ApiError extends Error {
  readonly kind: ApiErrorKind;
  constructor(kind: ApiErrorKind, message: string) {
    super(message);
    this.name = "ApiError";
    this.kind = kind;
  }
}

export async function fetchJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  let response: Response;
  try {
    response = await fetch(url, signal ? { signal } : {});
  } catch (error) {
    if (error instanceof DOMException && error.name === "AbortError") throw error;
    throw new ApiError("network", "Could not reach the weather service");
  }
  if (!response.ok) {
    throw new ApiError("api", `Weather service responded with ${response.status}`);
  }
  return (await response.json()) as T;
}

export function describeError(error: unknown): { title: string; message: string } {
  const offline = typeof navigator !== "undefined" && navigator.onLine === false;
  if (offline || (error instanceof ApiError && error.kind === "network")) {
    return {
      title: "No connection",
      message: "Check your internet connection and try again.",
    };
  }
  return {
    title: "Weather service unavailable",
    message: "The weather service didn't respond properly. Please try again in a moment.",
  };
}
