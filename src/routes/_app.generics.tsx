import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Pill, TrendingDown } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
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
import { MEDICINES, GENERICS, inr } from "@/lib/mock-data";

export const Route = createFileRoute("/_app/generics")({
  head: () => ({
    meta: [
      { title: "Generic Alternatives — MedWise AI" },
      { name: "description", content: "Find CDSCO-approved generic medicines with the same salt composition and save up to 70%." },
      { property: "og:title", content: "Generic Alternatives — MedWise AI" },
      { property: "og:description", content: "AI-matched generics ranked by savings and composition match score." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: GenericsPage,
});

function GenericsPage() {
  const [id, setId] = useState("augmentin-625");
  const medicine = MEDICINES.find((m) => m.id === id)!;
  const list = (GENERICS[id] ?? [])
    .map((g) => ({ ...g, savings: Math.round(((medicine.mrp - g.price) / medicine.mrp) * 100) }))
    .sort((a, b) => b.savings - a.savings);

  return (
    <div className="mx-auto max-w-5xl space-y-6">
      <PageHeader
        title="Generic Alternatives"
        description="Same active salt, same strength — a fraction of the branded price."
      />

      <div className="card-surface p-4">
        <Select value={id} onValueChange={setId}>
          <SelectTrigger className="h-12 rounded-xl">
            <SelectValue placeholder="Select a branded medicine" />
          </SelectTrigger>
          <SelectContent className="rounded-xl">
            {MEDICINES.map((m) => (
              <SelectItem key={m.id} value={m.id}>{m.name}</SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <section className="card-surface p-5">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Original Medicine</p>
        <div className="mt-3 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
          <div className="flex min-w-0 items-center gap-3">
            <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-accent text-primary">
              <Pill className="size-5" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-lg font-bold">{medicine.name}</span>
              <span className="block truncate text-xs text-muted-foreground">{medicine.composition}</span>
            </span>
          </div>
          <span className="shrink-0 text-xl font-extrabold tabular-nums">{inr(medicine.mrp)}</span>
        </div>
      </section>

      <section className="card-surface overflow-hidden">
        <div className="border-b border-border p-5">
          <h2 className="text-lg font-bold">Recommended Generics</h2>
          <p className="text-xs text-muted-foreground">Sorted by highest savings · verified salt composition match</p>
        </div>

        {list.length === 0 ? (
          <div className="p-10 text-center text-sm text-muted-foreground">
            No verified generic match found for this medicine yet.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader>
                <TableRow className="hover:bg-transparent">
                  <TableHead>Medicine</TableHead>
                  <TableHead>Composition</TableHead>
                  <TableHead className="text-right">Price</TableHead>
                  <TableHead className="text-right">Savings</TableHead>
                  <TableHead className="w-40">Match Score</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {list.map((g, i) => (
                  <TableRow key={g.name} className={i === 0 ? "bg-success-soft/40" : ""}>
                    <TableCell>
                      <span className="block font-semibold">{g.name}</span>
                      <span className="block text-xs text-muted-foreground">{g.manufacturer}</span>
                    </TableCell>
                    <TableCell className="max-w-56 text-xs text-muted-foreground">{g.composition}</TableCell>
                    <TableCell className="text-right font-bold tabular-nums">{inr(g.price)}</TableCell>
                    <TableCell className="text-right">
                      <Badge className="rounded-full bg-success text-success-foreground">
                        <TrendingDown className="mr-1 size-3" /> {g.savings}%
                      </Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Progress value={g.match} className="h-2" />
                        <span className="w-9 shrink-0 text-xs font-semibold tabular-nums">{g.match}%</span>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </section>
    </div>
  );
}
