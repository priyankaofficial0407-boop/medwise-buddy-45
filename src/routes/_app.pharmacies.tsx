import { createFileRoute } from "@tanstack/react-router";
import { ClientOnly } from "@tanstack/react-router";
import { Suspense, lazy, useMemo, useState } from "react";
import { MapPin, Star, Navigation, Search, Loader2, Clock } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PHARMACIES, DEFAULT_CENTER, distanceKm } from "@/lib/mock-data";

const PharmacyMap = lazy(() => import("@/components/pharmacy-map"));

export const Route = createFileRoute("/_app/pharmacies")({
  head: () => ({
    meta: [
      { title: "Nearby Pharmacies — MedWise AI" },
      { name: "description", content: "Find pharmacies near you on an interactive map with distance, opening hours and ratings, sorted by proximity." },
      { property: "og:title", content: "Nearby Pharmacies — MedWise AI" },
      { property: "og:description", content: "Locate stocked pharmacies around you in seconds." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PharmaciesPage,
});

const MapSkeleton = () => (
  <div className="grid size-full place-items-center bg-soft-gradient">
    <Loader2 className="size-6 animate-spin text-primary" />
  </div>
);

function PharmaciesPage() {
  const [query, setQuery] = useState(DEFAULT_CENTER.label);
  const [center, setCenter] = useState({ lat: DEFAULT_CENTER.lat, lng: DEFAULT_CENTER.lng });
  const [userPos, setUserPos] = useState<{ lat: number; lng: number } | null>(null);
  const [locating, setLocating] = useState(false);
  const [searching, setSearching] = useState(false);
  const [activeId, setActiveId] = useState<number | null>(null);

  const list = useMemo(
    () =>
      PHARMACIES.map((p) => ({ ...p, distance: distanceKm(center, p) }))
        .filter((p) => p.distance <= 10)
        .sort((a, b) => a.distance - b.distance),
    [center],
  );

  const useMyLocation = () => {
    if (!("geolocation" in navigator)) {
      toast.error("Geolocation isn't supported by this browser.");
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const next = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setCenter(next);
        setUserPos(next);
        setQuery(`${next.lat.toFixed(4)}, ${next.lng.toFixed(4)}`);
        setLocating(false);
        toast.success("Map centred on your current location.");
      },
      () => {
        setLocating(false);
        toast.error("Location permission denied. Try searching for an area instead.");
      },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  };

  const searchLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(query)}`,
        { headers: { Accept: "application/json" } },
      );
      const data = (await res.json()) as Array<{ lat: string; lon: string; display_name: string }>;
      const hit = data[0];
      if (!hit) {
        toast.error("Couldn't find that location. Try a nearby town or pincode.");
        return;
      }
      setCenter({ lat: Number(hit.lat), lng: Number(hit.lon) });
      toast.success(`Showing pharmacies near ${hit.display_name.split(",")[0]}.`);
    } catch {
      toast.error("Location search failed. Please try again.");
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader title="Nearby Pharmacies" description="Interactive map of stocked pharmacies, sorted by distance." />

      <form onSubmit={searchLocation} className="card-surface grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto_auto]">
        <div className="relative min-w-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter area, city or pincode"
            className="h-12 rounded-xl pl-9"
          />
        </div>
        <Button type="submit" variant="outline" className="h-12 rounded-xl px-6" disabled={searching}>
          {searching ? <Loader2 className="size-4 animate-spin" /> : <Search className="size-4" />} Search
        </Button>
        <Button type="button" onClick={useMyLocation} className="h-12 rounded-xl bg-brand-gradient px-6" disabled={locating}>
          {locating ? <Loader2 className="size-4 animate-spin" /> : <Navigation className="size-4" />} Use my location
        </Button>
      </form>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <div className="card-surface relative h-[420px] overflow-hidden lg:h-[560px]">
          <ClientOnly fallback={<MapSkeleton />}>
            <Suspense fallback={<MapSkeleton />}>
              <PharmacyMap
                center={center}
                pharmacies={list}
                activeId={activeId}
                onSelect={setActiveId}
                userPos={userPos}
              />
            </Suspense>
          </ClientOnly>
          <Badge className="pointer-events-none absolute bottom-4 left-4 z-[500] rounded-full bg-card text-foreground shadow-soft">
            {list.length} pharmacies within 10 km
          </Badge>
        </div>

        <div className="space-y-3">
          {list.length === 0 ? (
            <div className="card-surface flex flex-col items-center gap-2 p-12 text-center">
              <MapPin className="size-8 text-muted-foreground" />
              <p className="text-sm font-semibold">No pharmacies found nearby</p>
              <p className="text-xs text-muted-foreground">Try a different area or pincode.</p>
            </div>
          ) : (
            list.map((p) => (
              <button
                key={p.id}
                onClick={() => setActiveId(p.id)}
                className={`card-surface block w-full p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-lift ${
                  activeId === p.id ? "border-primary" : ""
                }`}
              >
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-3">
                  <div className="min-w-0">
                    <p className="truncate font-bold">{p.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{p.address}</p>
                  </div>
                  <Badge variant="secondary" className="shrink-0 rounded-full tabular-nums">
                    {p.distance.toFixed(1)} km
                  </Badge>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                  <span className={`flex items-center gap-1 font-semibold ${p.open ? "text-success" : "text-destructive"}`}>
                    <Clock className="size-3.5" /> {p.hours}
                  </span>
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Star className="size-3.5 fill-warning text-warning" /> {p.rating}
                  </span>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lng}`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={(e) => e.stopPropagation()}
                    className="ml-auto font-semibold text-primary hover:underline"
                  >
                    Get Directions
                  </a>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
