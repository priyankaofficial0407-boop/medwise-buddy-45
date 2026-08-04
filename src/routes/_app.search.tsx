import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { Search, ExternalLink, PackageCheck, PackageX, PackageMinus, Inbox } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { MEDICINES, inr, type Medicine } from "@/lib/mock-data";

export const Route = createFileRoute("/_app/search")({
  validateSearch: (s: Record<string, unknown>) => ({
    q: typeof s["q"] === "string" ? (s["q"] as string) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Medicine Search — MedWise AI" },
      { name: "description", content: "Search any medicine to see composition, uses, dosage and live prices across four pharmacies." },
      { property: "og:title", content: "Medicine Search — MedWise AI" },
      { property: "og:description", content: "Instant medicine details with live pharmacy pricing and stock status." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SearchPage,
});

const stockIcon = {
  "In Stock": PackageCheck,
  "Low Stock": PackageMinus,
  "Out of Stock": PackageX,
};

const stockTone = {
  "In Stock": "text-success",
  "Low Stock": "text-warning",
  "Out of Stock": "text-destructive",
};

function SearchPage() {
  const { q } = Route.useSearch();
  const [query, setQuery] = useState(q ?? "");
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<Medicine | null>(MEDICINES[0] ?? null);

  const results = useMemo(() => {
    if (!query.trim()) return [];
    const t = query.toLowerCase();
    return MEDICINES.filter((m) => m.name.toLowerCase().includes(t) || m.composition.toLowerCase().includes(t));
  }, [query]);

  useEffect(() => {
    if (!query.trim()) return;
    setLoading(true);
    const t = setTimeout(() => setLoading(false), 500);
    return () => clearTimeout(t);
  }, [query]);

  const cheapest = selected
    ? Math.min(...selected.prices.filter((p) => p.stock !== "Out of Stock").map((p) => p.price))
    : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader title="Medicine Search" description="Search by brand name or salt composition to see live pricing." />

      <div className="card-surface p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Try Dolo 650, Pantoprazole, Augmentin…"
            className="h-12 rounded-xl pl-9"
          />
        </div>

        {query.trim() && (
          <div className="mt-3 space-y-2">
            {loading ? (
              Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-14 rounded-xl" />)
            ) : results.length === 0 ? (
              <div className="flex flex-col items-center gap-2 py-8 text-center">
                <Inbox className="size-8 text-muted-foreground" />
                <p className="text-sm font-semibold">No medicines found for “{query}”</p>
                <p className="text-xs text-muted-foreground">Check the spelling or search by salt composition.</p>
              </div>
            ) : (
              results.map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    setSelected(m);
                    setQuery("");
                  }}
                  className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-xl border border-border p-3 text-left transition-colors hover:border-primary hover:bg-accent/50"
                >
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{m.name}</span>
                    <span className="block truncate text-xs text-muted-foreground">{m.composition}</span>
                  </span>
                  <span className="shrink-0 text-sm font-bold text-primary">{inr(Math.min(...m.prices.map((p) => p.price)))}</span>
                </button>
              ))
            )}
          </div>
        )}
      </div>

      {selected && (
        <section className="card-surface overflow-hidden">
          <div className="border-b border-border p-6">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-4 sm:flex sm:items-center sm:justify-between">
              <div className="min-w-0">
                <h2 className="truncate text-2xl font-extrabold tracking-tight">{selected.name}</h2>
                <p className="mt-1 text-sm text-muted-foreground">{selected.composition}</p>
              </div>
              <Badge variant="secondary" className="shrink-0 rounded-full">MRP {inr(selected.mrp)}</Badge>
            </div>

            <dl className="mt-5 grid gap-4 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Manufacturer</dt>
                <dd className="mt-1 text-sm font-medium">{selected.manufacturer}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Form</dt>
                <dd className="mt-1 text-sm font-medium">{selected.form}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Dosage</dt>
                <dd className="mt-1 text-sm font-medium">{selected.dosage}</dd>
              </div>
            </dl>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Uses</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selected.uses.map((u) => (
                    <Badge key={u} variant="secondary" className="rounded-full font-normal">{u}</Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Side effects</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {selected.sideEffects.map((s) => (
                    <Badge key={s} className="rounded-full border-transparent bg-warning-soft font-normal text-warning-foreground">{s}</Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="p-6">
            <h3 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Available At</h3>
            <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              {selected.prices.map((p) => {
                const Icon = stockIcon[p.stock];
                const isCheapest = p.price === cheapest && p.stock !== "Out of Stock";
                return (
                  <div
                    key={p.pharmacy}
                    className={`rounded-2xl border p-4 transition-all hover:-translate-y-0.5 hover:shadow-soft ${
                      isCheapest ? "border-success bg-success-soft/40" : "border-border"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="min-w-0 truncate text-sm font-bold">{p.pharmacy}</p>
                      {isCheapest && <Badge className="shrink-0 rounded-full bg-success text-success-foreground">Cheapest</Badge>}
                    </div>
                    <p className="mt-3 text-2xl font-extrabold tracking-tight">{inr(p.price)}</p>
                    <p className={`mt-1 flex items-center gap-1.5 text-xs font-medium ${stockTone[p.stock]}`}>
                      <Icon className="size-3.5" /> {p.stock}
                    </p>
                    <p className="mt-0.5 text-xs text-muted-foreground">Delivery: {p.delivery}</p>
                    <Button variant="outline" size="sm" className="mt-3 w-full rounded-xl" disabled={p.stock === "Out of Stock"}>
                      View <ExternalLink className="size-3.5" />
                    </Button>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
