import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Search,
  PackageCheck,
  PackageX,
  PackageMinus,
  SearchX,
  AlertCircle,
  Bookmark,
  BookmarkCheck,
} from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ListSkeleton, TableSkeleton } from "@/components/skeletons";
import { EmptyState } from "@/components/empty-state";
import { PharmacyLinkButton } from "@/components/pharmacy-link-button";
import { useAuth } from "@/lib/auth";
import { notify, notifyError } from "@/lib/notify";
import { track } from "@/lib/analytics";
import { sanitizeSearchTerm } from "@/lib/sanitize";
import {
  inr,
  medicineSearchQuery,
  latestPricesQuery,
  recordSearch,
  toggleTracked,
  trackedMedicinesQuery,
  type Medicine,
} from "@/lib/api";

export const Route = createFileRoute("/_app/search")({
  validateSearch: (s: Record<string, unknown>) => ({
    q: typeof s["q"] === "string" ? (s["q"] as string) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "Medicine Search — MedWise AI" },
      {
        name: "description",
        content:
          "Search any medicine to see composition, uses, dosage and live prices across four pharmacies.",
      },
      { property: "og:title", content: "Medicine Search — MedWise AI" },
      {
        property: "og:description",
        content: "Instant medicine details with live pharmacy pricing and stock status.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SearchPage,
});

function stockMeta(status: string | null | undefined) {
  const s = (status ?? "").toLowerCase();
  if (s.includes("out")) return { label: "Out of Stock", tone: "text-destructive", Icon: PackageX };
  if (s.includes("low")) return { label: "Low Stock", tone: "text-warning", Icon: PackageMinus };
  return { label: "In Stock", tone: "text-success", Icon: PackageCheck };
}

function splitList(value: string | null | undefined) {
  return (value ?? "")
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
}

function SearchPage() {
  const { q } = Route.useSearch();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [query, setQuery] = useState(q ?? "");
  const [selected, setSelected] = useState<Medicine | null>(null);

  const debounced = useDebouncedValue(query, 300);
  const {
    data: results = [],
    isLoading: searching,
    isError: searchError,
    refetch: refetchSearch,
  } = useQuery(medicineSearchQuery(debounced));

  const {
    data: prices = [],
    isLoading: pricesLoading,
    isError: pricesError,
    refetch: refetchPrices,
  } = useQuery(latestPricesQuery(selected?.id));

  const { data: tracked = [] } = useQuery(trackedMedicinesQuery(user?.id));
  const isTracked = useMemo(
    () => (selected ? tracked.some((t) => t.medicine_id === selected.id) : false),
    [tracked, selected],
  );

  const trackMutation = useMutation({
    mutationFn: async () => {
      if (!user || !selected) throw new Error("Not signed in");
      await toggleTracked(user.id, selected.id, isTracked);
    },
    onSuccess: () => {
      notify.success(isTracked ? "Medicine removed from tracked" : "Medicine tracked");
      queryClient.invalidateQueries({ queryKey: ["tracked", user?.id] });
    },
    onError: (err) => notifyError(err),
  });

  useEffect(() => {
    if (!user || !selected) return;
    track("medicine_searched", { medicine: selected.name });
    track("price_comparison_viewed", { medicine: selected.name });
    recordSearch(user.id, selected.id).catch(() => {});
  }, [user, selected]);

  const cheapest = prices.length
    ? Math.min(
        ...prices
          .filter((p) => !stockMeta(p.stock_status).label.includes("Out"))
          .map((p) => Number(p.price)),
      )
    : 0;

  return (
    <div className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        title="Medicine Search"
        description="Search by brand name or salt composition to see live pricing."
      />

      <div className="card-surface p-4">
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            autoFocus
            value={query}
            onChange={(e) => setQuery(sanitizeSearchTerm(e.target.value))}
            aria-label="Search medicines by brand name or salt composition"
            placeholder="Try Dolo 650, Pantoprazole, Augmentin…"
            className="h-12 rounded-xl pl-9"
          />
        </div>

        {query.trim() && (
          <div className="mt-3 space-y-2">
            {searching ? (
              <ListSkeleton rows={3} />
            ) : searchError ? (
              <ErrorBlock onRetry={() => refetchSearch()} />
            ) : results.length === 0 ? (
              <EmptyState
                icon={SearchX}
                title={`No medicines found for "${query}"`}
                description="Check the spelling or search by salt composition."
              />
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
                    <span className="block truncate text-xs text-muted-foreground">
                      {m.composition}
                    </span>
                  </span>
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
              <Button
                variant="outline"
                size="sm"
                className="shrink-0 rounded-xl"
                disabled={!user || trackMutation.isPending}
                onClick={() => trackMutation.mutate()}
              >
                {isTracked ? (
                  <BookmarkCheck className="size-3.5" />
                ) : (
                  <Bookmark className="size-3.5" />
                )}
                {isTracked ? "Tracked" : "Track"}
              </Button>
            </div>

            <dl className="mt-5 grid gap-4 sm:grid-cols-3">
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Manufacturer
                </dt>
                <dd className="mt-1 text-sm font-medium">{selected.manufacturer ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Form
                </dt>
                <dd className="mt-1 text-sm font-medium">{selected.form ?? "—"}</dd>
              </div>
              <div>
                <dt className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Dosage
                </dt>
                <dd className="mt-1 text-sm font-medium">{selected.dosage_info ?? "—"}</dd>
              </div>
            </dl>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Uses
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {splitList(selected.uses).map((u) => (
                    <Badge key={u} variant="secondary" className="rounded-full font-normal">
                      {u}
                    </Badge>
                  ))}
                </div>
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Side effects
                </p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {splitList(selected.side_effects).map((s) => (
                    <Badge
                      key={s}
                      className="rounded-full border-transparent bg-warning-soft font-normal text-warning-foreground"
                    >
                      {s}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="p-6">
            <h3 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
              Available At
            </h3>
            {pricesLoading ? (
              <div className="mt-4">
                <TableSkeleton rows={4} cols={1} />
              </div>
            ) : pricesError ? (
              <div className="mt-4">
                <ErrorBlock onRetry={() => refetchPrices()} />
              </div>
            ) : prices.length === 0 ? (
              <div className="mt-4">
                <EmptyState
                  icon={PackageX}
                  title="No price data available"
                  description="We don't have live pricing for this medicine yet."
                />
              </div>
            ) : (
              <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
                {prices.map((p) => {
                  const { label, tone, Icon } = stockMeta(p.stock_status);
                  const isCheapest = Number(p.price) === cheapest && !label.includes("Out");
                  const pharmacyName = p.pharmacies?.name ?? "Pharmacy";
                  return (
                    <div
                      key={p.id}
                      className={`rounded-2xl border p-4 transition-all hover:-translate-y-0.5 hover:shadow-soft ${
                        isCheapest ? "border-success bg-success-soft/40" : "border-border"
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="min-w-0 truncate text-sm font-bold">{pharmacyName}</p>
                        {isCheapest && (
                          <Badge className="shrink-0 rounded-full bg-success text-success-foreground">
                            Cheapest
                          </Badge>
                        )}
                      </div>
                      <p className="mt-3 text-2xl font-extrabold tracking-tight">
                        {inr(Number(p.price))}
                      </p>
                      <p className={`mt-1 flex items-center gap-1.5 text-xs font-medium ${tone}`}>
                        <Icon className="size-3.5" aria-hidden="true" /> {label}
                      </p>
                      {p.delivery_time && (
                        <p className="mt-0.5 text-xs text-muted-foreground">
                          Delivery: {p.delivery_time}
                        </p>
                      )}
                      <PharmacyLinkButton
                        url={p.external_url}
                        pharmacyName={pharmacyName}
                        medicineName={selected.name}
                        outOfStock={label.includes("Out")}
                      />
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>
      )}
    </div>
  );
}

function ErrorBlock({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-dashed border-destructive/40 bg-destructive/5 p-6 text-center">
      <AlertCircle className="size-6 text-destructive" />
      <p className="text-sm font-semibold">Something went wrong.</p>
      <p className="text-xs text-muted-foreground">We couldn't load this data. Please try again.</p>
      <Button size="sm" variant="outline" className="mt-2 rounded-xl" onClick={onRetry}>
        Retry
      </Button>
    </div>
  );
}

function useDebouncedValue<T>(value: T, delay: number) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}
