import { Link, createFileRoute } from "@tanstack/react-router";
import { Clock, Trash2 } from "lucide-react";
import { EmptyState, PageHeader } from "@/components/layout/PageHeader";
import { Button } from "@/components/ui/button";
import { CityQuickCard } from "@/components/weather/CityQuickCard";
import { usePreferences } from "@/hooks/usePreferences";
import { preferences } from "@/lib/preferences";

const TITLE = "Recent searches — WeatherNow";
const DESCRIPTION = "Cities you searched for recently, ready to open again.";

export const Route = createFileRoute("/recent")({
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
  component: Recent,
});

function Recent() {
  const { recents } = usePreferences();
  return (
    <div>
      <PageHeader
        title="Recent searches"
        description="Jump back to a city you looked up."
        action={
          recents.length > 0 ? (
            <Button
              variant="outline"
              className="rounded-full bg-card"
              onClick={() => preferences.clearRecents()}
            >
              <Trash2 />
              Clear history
            </Button>
          ) : undefined
        }
      />
      {recents.length === 0 ? (
        <EmptyState
          Icon={Clock}
          title="No recent searches"
          message="Cities you search for will show up here so you can open them again quickly."
          action={
            <Button asChild className="rounded-full">
              <Link to="/">Search for a city</Link>
            </Button>
          }
        />
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {recents.map((city) => (
            <CityQuickCard
              key={city.id}
              city={city}
              onOpen={(picked) => preferences.selectCity(picked, true)}
              onRemove={(picked) => preferences.removeRecent(picked)}
              removeLabel="Remove from history"
            />
          ))}
        </ul>
      )}
    </div>
  );
}
