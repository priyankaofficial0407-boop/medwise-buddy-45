import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { MapPin, Star, Navigation, Search } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PHARMACIES } from "@/lib/mock-data";

export const Route = createFileRoute("/_app/pharmacies")({
  head: () => ({
    meta: [
      { title: "Nearby Pharmacies — MedWise AI" },
      { name: "description", content: "Find pharmacies near you with distance, opening hours and ratings, sorted by proximity." },
      { property: "og:title", content: "Nearby Pharmacies — MedWise AI" },
      { property: "og:description", content: "Locate stocked pharmacies around you in seconds." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: PharmaciesPage,
});

function PharmaciesPage() {
  const [location, setLocation] = useState("Koramangala, Bengaluru");
  const [activeId, setActiveId] = useState<number | null>(PHARMACIES[0]?.id ?? null);

  const list = [...PHARMACIES]
    .filter(() => location.trim().length > 0)
    .sort((a, b) => a.distance - b.distance);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader title="Nearby Pharmacies" description="Sorted by distance from your current location." />

      <div className="card-surface grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto]">
        <div className="relative min-w-0">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Enter area, pincode or landmark" className="h-12 rounded-xl pl-9" />
        </div>
        <Button className="h-12 rounded-xl bg-brand-gradient px-6">
          <Navigation className="size-4" /> Use my location
        </Button>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        {/* Map */}
        <div className="card-surface relative h-[420px] overflow-hidden bg-soft-gradient lg:h-[560px]">
          <div
            className="absolute inset-0 opacity-60"
            style={{
              backgroundImage:
                "linear-gradient(var(--border) 1px, transparent 1px), linear-gradient(90deg, var(--border) 1px, transparent 1px)",
              backgroundSize: "48px 48px",
            }}
          />
          <span className="absolute left-1/2 top-1/2 grid size-6 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-primary ring-8 ring-primary/20">
            <span className="size-2 rounded-full bg-primary-foreground" />
          </span>

          {list.map((p) => (
            <button
              key={p.id}
              onClick={() => setActiveId(p.id)}
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
              className={`absolute -translate-x-1/2 -translate-y-full transition-transform hover:scale-110 ${
                activeId === p.id ? "z-10 scale-110" : ""
              }`}
            >
              <span
                className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[11px] font-bold shadow-lift ${
                  activeId === p.id ? "bg-primary text-primary-foreground" : "bg-card text-foreground"
                }`}
              >
                <MapPin className="size-3.5" /> {p.distance} km
              </span>
            </button>
          ))}

          <Badge className="absolute bottom-4 left-4 rounded-full bg-card text-foreground shadow-soft">
            {list.length} pharmacies within 5 km
          </Badge>
        </div>

        {/* List */}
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
                  <Badge variant="secondary" className="shrink-0 rounded-full tabular-nums">{p.distance} km</Badge>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-xs">
                  <span className={p.open ? "font-semibold text-success" : "font-semibold text-destructive"}>{p.hours}</span>
                  <span className="flex items-center gap-1 text-muted-foreground">
                    <Star className="size-3.5 fill-warning text-warning" /> {p.rating}
                  </span>
                </div>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
