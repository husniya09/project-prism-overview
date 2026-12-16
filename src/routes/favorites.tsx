import { Link, createFileRoute } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { CityQuickCard } from "@/components/weather/CityQuickCard";
import { usePreferences } from "@/hooks/usePreferences";
import { preferences } from "@/lib/preferences";

const TITLE = "Favorite cities — WeatherNow";
const DESCRIPTION = "Your saved cities with a quick look at the weather in each one.";

export const Route = createFileRoute("/favorites")({
  head: () => ({
    meta: [
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Favorites,
});

function Favorites() {
  const { favorites } = usePreferences();
  return (
    <div>
      <PageHeader title="Favorite cities" description="Your saved places at a glance." />
      {favorites.length === 0 ? (
        <EmptyState
          Icon={Star}
          title="No favorites yet"
          message="Tap the star on any city's weather to keep it here for quick access."
          action={
            <Button asChild className="rounded-full">
              <Link to="/">Find a city</Link>
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {favorites.map((city) => (
            <CityQuickCard
              key={city.id}
              city={city}
              onOpen={(picked) => preferences.selectCity(picked)}
              onRemove={(picked) => preferences.toggleFavorite(picked)}
              removeLabel="Remove favorite"
            />
          ))}
        </ul>
      )}
    </div>
  );
}
