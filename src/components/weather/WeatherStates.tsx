import { CloudOff, RefreshCw, WifiOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ApiError, describeError } from "@/services/http";

export function WeatherSkeleton() {
  return (
    <div role="status" aria-label="Loading weather" className="grid gap-6 lg:grid-cols-3">
      <Skeleton className="h-80 rounded-3xl lg:col-span-2" />
      <Skeleton className="h-80 rounded-3xl lg:row-span-2 lg:h-auto" />
      <Skeleton className="h-44 rounded-3xl lg:col-span-2" />
      <div className="grid grid-cols-2 gap-3 lg:col-span-3 lg:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <Skeleton key={index} className="h-36 rounded-2xl" />
        ))}
      </div>
    </div>
  );
}

export function WeatherError({
  error,
  onRetry,
  retrying,
}: {
  error: unknown;
  onRetry: () => void;
  retrying: boolean;
}) {
  const { title, message } = describeError(error);
  const offline = error instanceof ApiError && error.kind === "network";
  const Icon = offline ? WifiOff : CloudOff;
  return (
    <div
      role="alert"
      className="flex flex-col items-center rounded-3xl border border-border bg-card px-6 py-14 text-center shadow-soft"
    >
      <span className="flex size-14 items-center justify-center rounded-full bg-muted">
        <Icon className="size-7 text-muted-foreground" aria-hidden />
      </span>
      <h2 className="mt-4 text-xl font-medium">{title}</h2>
      <p className="mt-1 max-w-sm text-muted-foreground">{message}</p>
      <Button className="mt-6 rounded-full" onClick={onRetry} disabled={retrying}>
        <RefreshCw className={retrying ? "animate-spin" : ""} />
        {retrying ? "Trying again…" : "Try again"}
      </Button>
    </div>
  );
}
