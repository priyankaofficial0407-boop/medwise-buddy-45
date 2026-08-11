import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Scale, AlertTriangle, AlertCircle, PackageX } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TableSkeleton } from "@/components/skeletons";
import { EmptyState } from "@/components/empty-state";
import { PharmacyLinkButton } from "@/components/pharmacy-link-button";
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
import { allMedicinesQuery, latestPricesQuery, inr } from "@/lib/api";
import { track } from "@/lib/analytics";

export const Route = createFileRoute("/_app/compare")({
  head: () => ({
    meta: [
      { title: "Price Comparison — MedWise AI" },
      {
        name: "description",
        content:
          "Compare medicine prices, delivery times, ratings and total cost across Apollo, NetMeds, PharmEasy and 1mg.",
      },
      { property: "og:title", content: "Price Comparison — MedWise AI" },
      {
        property: "og:description",
        content: "Side-by-side pharmacy pricing with the lowest total cost highlighted.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ComparePage,
});

function ComparePage() {
  const { data: medicines = [], isLoading: medicinesLoading } = useQuery(allMedicinesQuery());
  const [id, setId] = useState<string | undefined>(undefined);

  const activeId = id ?? medicines[0]?.id;
  const medicine = medicines.find((m) => m.id === activeId);

  const {
    data: prices = [],
    isLoading: pricesLoading,
    isError: pricesError,
    refetch,
  } = useQuery(latestPricesQuery(activeId));

  useEffect(() => {
    if (medicine) track("price_comparison_viewed", { medicine: medicine.name });
  }, [medicine]);

  const rows = [...prices].sort((a, b) => Number(a.price) - Number(b.price));
  const lowest = rows[0] ? Number(rows[0].price) : 0;

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        title="Price Comparison"
        description="See live pharmacy pricing side-by-side to find the best deal."
      />

      <div className="card-surface grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto]">
        <Select
          value={activeId ?? ""}
          onValueChange={setId}
          disabled={medicinesLoading || medicines.length === 0}
        >
          <SelectTrigger className="h-12 rounded-xl">
            <SelectValue placeholder="Select a medicine" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            {medicines.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.name} — {m.composition}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button className="h-12 rounded-xl bg-brand-gradient px-6" disabled>
          <Scale className="size-4" aria-hidden="true" /> Comparing
        </Button>
      </div>

      <section className="card-surface overflow-hidden">
        <div className="border-b border-border p-5">
          <h2 className="text-lg font-bold">{medicine?.name ?? "Select a medicine"}</h2>
          <p className="text-xs text-muted-foreground">
            {medicine
              ? `${medicine.composition ?? ""} · ${medicine.form ?? ""}`
              : "Pick a medicine above to compare prices."}
          </p>
        </div>

        {medicinesLoading || pricesLoading ? (
          <div className="p-5">
            <TableSkeleton rows={4} cols={4} />
          </div>
        ) : pricesError ? (
          <div className="p-5">
            <ErrorBlock onRetry={() => refetch()} />
          </div>
        ) : !medicine || rows.length === 0 ? (
          <div className="p-5">
            <EmptyState
              icon={PackageX}
              title="No price data available"
              description="We don't have live pricing for this medicine yet."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Pharmacy</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead>Delivery</TableHead>
                  <TableHead>Stock</TableHead>
                  <TableHead className="text-right">Buy</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => {
                  const price = Number(r.price);
                  const isLowest = price === lowest;
                  return (
                    <TableRow
                      key={r.id}
                      className={isLowest ? "bg-success-soft/50 hover:bg-success-soft/60" : ""}
                    >
                      <TableCell className="font-semibold">
                        <span className="flex flex-wrap items-center gap-2">
                          {r.pharmacies?.name ?? "Pharmacy"}
                          {isLowest && (
                            <Badge className="rounded-full bg-success text-success-foreground">
                              Lowest
                            </Badge>
                          )}
                        </span>
                      </TableCell>
                      <TableCell
                        className={`text-right font-bold tabular-nums ${isLowest ? "text-success" : ""}`}
                      >
                        {inr(price)}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {r.delivery_time ?? "—"}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {r.stock_status ?? "—"}
                      </TableCell>
                      <TableCell className="text-right">
                        <PharmacyLinkButton
                          url={r.external_url}
                          pharmacyName={r.pharmacies?.name ?? "Pharmacy"}
                          medicineName={medicine.name}
                          outOfStock={(r.stock_status ?? "").toLowerCase().includes("out")}
                          label="Buy Now"
                          className="inline-flex"
                        />
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}

        <p className="flex items-start gap-2 border-t border-border bg-warning-soft/40 p-4 text-xs text-warning-foreground">
          <AlertTriangle className="mt-0.5 size-4 shrink-0" />
          Prices may vary. Please check before purchasing.
        </p>
      </section>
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
