import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Scale, Star, AlertTriangle } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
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
import { MEDICINES, inr } from "@/lib/mock-data";

export const Route = createFileRoute("/_app/compare")({
  head: () => ({
    meta: [
      { title: "Price Comparison — MedWise AI" },
      { name: "description", content: "Compare medicine prices, delivery times, ratings and total cost across Apollo, NetMeds, PharmEasy and 1mg." },
      { property: "og:title", content: "Price Comparison — MedWise AI" },
      { property: "og:description", content: "Side-by-side pharmacy pricing with the lowest total cost highlighted." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ComparePage,
});

function ComparePage() {
  const [id, setId] = useState(MEDICINES[0]!.id);
  const [loading, setLoading] = useState(false);
  const [compared, setCompared] = useState(true);

  const medicine = MEDICINES.find((m) => m.id === id)!;
  const rows = medicine.prices
    .map((p) => ({ ...p, total: p.price + p.deliveryFee }))
    .sort((a, b) => a.total - b.total);
  const lowest = rows[0]!.total;

  const runCompare = () => {
    setCompared(false);
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      setCompared(true);
    }, 900);
  };

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader title="Price Comparison" description="Total cost includes delivery fees so you see what you actually pay." />

      <div className="card-surface grid gap-3 p-4 sm:grid-cols-[minmax(0,1fr)_auto]">
        <Select value={id} onValueChange={setId}>
          <SelectTrigger className="h-12 rounded-xl">
            <SelectValue placeholder="Select a medicine" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            {MEDICINES.map((m) => (
              <SelectItem key={m.id} value={m.id}>
                {m.name} — {m.composition}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Button onClick={runCompare} className="h-12 rounded-xl bg-brand-gradient px-6">
          <Scale className="size-4" /> Compare
        </Button>
      </div>

      <section className="card-surface overflow-hidden">
        <div className="border-b border-border p-5">
          <h2 className="text-lg font-bold">{medicine.name}</h2>
          <p className="text-xs text-muted-foreground">{medicine.composition} · {medicine.form}</p>
        </div>

        {loading || !compared ? (
          <div className="space-y-3 p-5">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-14 rounded-xl" />
            ))}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Pharmacy</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead>Delivery Time</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead className="text-right">Total Cost</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {rows.map((r) => {
                  const isLowest = r.total === lowest;
                  return (
                    <TableRow key={r.pharmacy} className={isLowest ? "bg-success-soft/50 hover:bg-success-soft/60" : ""}>
                      <TableCell className="font-semibold">
                        <span className="flex flex-wrap items-center gap-2">
                          {r.pharmacy}
                          {isLowest && <Badge className="rounded-full bg-success text-success-foreground">Lowest</Badge>}
                        </span>
                      </TableCell>
                      <TableCell className="text-right tabular-nums">{inr(r.price)}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">{r.delivery}</TableCell>
                      <TableCell>
                        <span className="flex items-center gap-1 text-sm">
                          <Star className="size-3.5 fill-warning text-warning" /> {r.rating}
                        </span>
                      </TableCell>
                      <TableCell className={`text-right font-bold tabular-nums ${isLowest ? "text-success" : ""}`}>
                        {inr(r.total)}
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
