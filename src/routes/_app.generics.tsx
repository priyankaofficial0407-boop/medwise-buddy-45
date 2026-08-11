import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Pill, TrendingDown, AlertCircle, PackageSearch } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TableSkeleton } from "@/components/skeletons";
import { EmptyState } from "@/components/empty-state";
import { track } from "@/lib/analytics";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { allMedicinesQuery, genericAlternativesQuery, latestPricesQuery, inr } from "@/lib/api";

export const Route = createFileRoute("/_app/generics")({
  head: () => ({
    meta: [
      { title: "Generic Alternatives — MedWise AI" },
      {
        name: "description",
        content:
          "Find CDSCO-approved generic medicines with the same salt composition and save up to 70%.",
      },
      { property: "og:title", content: "Generic Alternatives — MedWise AI" },
      {
        property: "og:description",
        content: "AI-matched generics ranked by savings and composition match score.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GenericsPage,
});

function GenericsPage() {
  const { data: medicines = [], isLoading: medicinesLoading } = useQuery(allMedicinesQuery());
  const [id, setId] = useState<string | undefined>(undefined);

  const activeId = id ?? medicines.find((m) => !m.is_generic)?.id ?? medicines[0]?.id;
  const medicine = medicines.find((m) => m.id === activeId) ?? null;

  const {
    data: alternatives = [],
    isLoading: genericsLoading,
    isError: genericsError,
    refetch,
  } = useQuery(genericAlternativesQuery(medicine));

  const { data: originalPrices = [] } = useQuery(latestPricesQuery(medicine?.id));
  const originalPrice = originalPrices.length
    ? Math.min(...originalPrices.map((p) => Number(p.price)))
    : null;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        title="Generic Alternatives"
        description="Same active salt, same strength — a fraction of the branded price."
      />

      <div className="card-surface p-4">
        <Select
          value={activeId ?? ""}
          onValueChange={setId}
          disabled={medicinesLoading || medicines.length === 0}
        >
          <SelectTrigger className="h-12 rounded-xl">
            <SelectValue placeholder="Select a branded medicine" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            {medicines.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {medicine && (
        <section className="card-surface p-5">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Original Medicine
          </p>
          <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-primary">
                <Pill className="size-5" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-lg font-bold">{medicine.name}</span>
                <span className="block truncate text-xs text-muted-foreground">
                  {medicine.composition}
                </span>
              </span>
            </div>
            {originalPrice != null && (
              <span className="shrink-0 text-xl font-extrabold tabular-nums">
                {inr(originalPrice)}
              </span>
            )}
          </div>
        </section>
      )}

      <section className="card-surface overflow-hidden">
        <div className="border-b border-border p-5">
          <h2 className="text-lg font-bold">Recommended Generics</h2>
          <p className="text-xs text-muted-foreground">Verified salt composition match</p>
        </div>

        {medicinesLoading || genericsLoading ? (
          <div className="p-5">
            <TableSkeleton rows={4} cols={3} />
          </div>
        ) : genericsError ? (
          <div className="p-5">
            <ErrorBlock onRetry={() => refetch()} />
          </div>
        ) : !medicine ? (
          <div className="p-10">
            <EmptyState
              icon={PackageSearch}
              title="Select a medicine to see generic alternatives"
            />
          </div>
        ) : alternatives.length === 0 ? (
          <div className="p-10">
            <EmptyState
              icon={PackageSearch}
              title="No verified generic match found"
              description="We haven't found a generic alternative for this medicine yet."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Medicine</TableHead>
                  <TableHead>Composition</TableHead>
                  <TableHead className="text-right">Savings</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {alternatives.map((g, i) => (
                  <GenericRow
                    key={g.id}
                    generic={g}
                    originalPrice={originalPrice}
                    highlight={i === 0}
                  />
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </div>
  );
}

function GenericRow({
  generic,
  originalPrice,
  highlight,
}: {
  generic: { id: string; name: string; manufacturer: string | null; composition: string | null };
  originalPrice: number | null;
  highlight: boolean;
}) {
  const { data: prices = [] } = useQuery(latestPricesQuery(generic.id));
  const price = prices.length ? Math.min(...prices.map((p) => Number(p.price))) : null;
  const savings =
    price != null && originalPrice
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : null;

  return (
    <TableRow className={highlight ? "bg-success-soft/40" : ""}>
      <TableCell>
        <span className="block font-semibold">{generic.name}</span>
        <span className="block text-xs text-muted-foreground">{generic.manufacturer ?? "—"}</span>
      </TableCell>
      <TableCell className="max-w-56 text-xs text-muted-foreground">
        {generic.composition}
      </TableCell>
      <TableCell className="text-right">
        {savings != null ? (
          <Badge className="rounded-full bg-success text-success-foreground">
            <TrendingDown className="mr-1 size-3" aria-hidden="true" /> {savings}%
          </Badge>
        ) : price != null ? (
          <span className="text-sm font-bold tabular-nums">{inr(price)}</span>
        ) : (
          <span className="text-xs text-muted-foreground">No price data</span>
        )}
      </TableCell>
      <TableCell className="text-right">
        <Button
          asChild
          size="sm"
          variant="outline"
          className="cursor-pointer rounded-xl transition-transform hover:scale-[1.02] hover:border-primary hover:text-primary"
        >
          <Link
            to="/search"
            search={{ q: generic.name }}
            aria-label={`See prices for ${generic.name}`}
            onClick={() => track("generic_alternative_clicked", { medicine: generic.name })}
          >
            See prices
          </Link>
        </Button>
      </TableCell>
    </TableRow>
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
