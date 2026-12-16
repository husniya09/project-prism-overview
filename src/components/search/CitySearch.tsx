import { useQuery } from "@tanstack/react-query";
import { Loader2, MapPin, Search, SearchX, WifiOff, X } from "lucide-react";
import { useId, useState, type KeyboardEvent } from "react";
import { useDebouncedValue } from "@/hooks/useDebouncedValue";
import { geocodingQueryOptions } from "@/lib/cache";
import { cityLabel } from "@/lib/units";
import { cn } from "@/lib/utils";
import { describeError } from "@/services/http";
import type { City } from "@/types/weather";

const DEBOUNCE_MS = 400;
const MIN_LENGTH = 2;

export function CitySearch({ onSelect }: { onSelect: (city: City) => void }) {
  const listId = useId();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);

  const term = query.trim();
  const debounced = useDebouncedValue(term, DEBOUNCE_MS);
  const search = useQuery({
    ...geocodingQueryOptions(debounced),
    enabled: debounced.length >= MIN_LENGTH,
  });

  const settled = term === debounced;
  const loading = term.length >= MIN_LENGTH && (!settled || search.isPending);
  const results = settled && term.length >= MIN_LENGTH ? (search.data ?? []) : [];
  const failed = !loading && search.isError;
  const showPanel = open && term.length > 0;

  function choose(city: City) {
    onSelect(city);
    setQuery("");
    setOpen(false);
    setActive(0);
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "Escape") {
      setOpen(false);
      return;
    }
    if (results.length === 0) return;
    if (event.key === "ArrowDown") {
      event.preventDefault();
      setOpen(true);
      setActive((index) => (index + 1) % results.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      setActive((index) => (index - 1 + results.length) % results.length);
    } else if (event.key === "Enter") {
      event.preventDefault();
      const city = results[active] ?? results[0];
      if (city) choose(city);
    }
  }

  return (
    <div
      className="relative min-w-0 flex-1"
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <div className="relative">
        <Search
          className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
          aria-hidden
        />
        <input
          type="text"
          role="combobox"
          aria-label="Search for a city"
          aria-expanded={showPanel}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={
            showPanel && results.length > 0 ? `${listId}-${active}` : undefined
          }
          autoComplete="off"
          spellCheck={false}
          placeholder="Search for a city…"
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setOpen(true);
            setActive(0);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={onKeyDown}
          className="h-12 w-full rounded-full border border-input bg-card pl-12 pr-12 text-base shadow-soft outline-hidden transition-shadow placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring"
        />
        <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center">
          {loading ? (
            <Loader2 className="size-5 animate-spin text-muted-foreground" aria-hidden />
          ) : query ? (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="flex size-7 items-center justify-center rounded-full text-muted-foreground hover:bg-muted hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          ) : null}
        </div>
      </div>

      {showPanel && (
        <div className="absolute inset-x-0 top-full z-20 mt-2 overflow-hidden rounded-2xl border border-border bg-popover text-popover-foreground shadow-soft animate-in fade-in-0 slide-in-from-top-1">
          <ul id={listId} role="listbox" aria-label="City suggestions" className="max-h-80 overflow-y-auto p-1.5">
            {results.map((city, index) => (
              <li
                key={city.id}
                id={`${listId}-${index}`}
                role="option"
                aria-selected={index === active}
                onMouseDown={(event) => event.preventDefault()}
                onMouseEnter={() => setActive(index)}
                onClick={() => choose(city)}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5",
                  index === active && "bg-accent",
                )}
              >
                <MapPin className="size-4 shrink-0 text-primary" aria-hidden />
                <span className="min-w-0">
                  <span className="block truncate font-medium">{city.name}</span>
                  <span className="block truncate text-sm text-muted-foreground">
                    {cityLabel(city) || "Unknown region"}
                  </span>
                </span>
              </li>
            ))}
          </ul>

          <div role="status" aria-live="polite">
            {term.length < MIN_LENGTH ? (
              <p className="px-4 pb-4 pt-2 text-sm text-muted-foreground">
                Type at least {MIN_LENGTH} letters to search.
              </p>
            ) : loading ? (
              <p className="flex items-center gap-2 px-4 pb-4 pt-2 text-sm text-muted-foreground">
                <Loader2 className="size-4 animate-spin" aria-hidden />
                Searching cities…
              </p>
            ) : failed ? (
              <div className="flex items-start gap-3 px-4 pb-4 pt-2 text-sm">
                <WifiOff className="mt-0.5 size-4 shrink-0 text-destructive" aria-hidden />
                <div>
                  <p className="font-medium">{describeError(search.error).title}</p>
                  <p className="text-muted-foreground">{describeError(search.error).message}</p>
                  <button
                    type="button"
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={() => void search.refetch()}
                    className="mt-1 font-medium text-foreground underline underline-offset-4"
                  >
                    Try again
                  </button>
                </div>
              </div>
            ) : results.length === 0 ? (
              <p className="flex items-center gap-2 px-4 pb-4 pt-2 text-sm text-muted-foreground">
                <SearchX className="size-4" aria-hidden />
                No cities found for “{term}”.
              </p>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}
