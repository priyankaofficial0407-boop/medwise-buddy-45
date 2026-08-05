import { Link, createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  PiggyBank,
  MapPin,
  Pill,
  Scale,
  ArrowUpRight,
  Sparkles,
  Clock,
  Check,
} from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { SPENDING, RECENT_SEARCHES, inr } from "@/lib/mock-data";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — MedWise AI" },
      { name: "description", content: "Track your medicine savings, spending trends, reminders and AI recommendations." },
      { property: "og:title", content: "Dashboard — MedWise AI" },
      { property: "og:description", content: "Your personal medicine savings and reminder command centre." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const STATS = [
  { label: "Total Savings This Month", value: "₹1,720", sub: "+18% vs June", icon: PiggyBank, tone: "success" },
  { label: "Nearby Pharmacies Within 5km", value: "6", sub: "Closest 0.6 km away", icon: MapPin, tone: "primary" },
  { label: "Medicines Tracked", value: "8", sub: "3 with active alerts", icon: Pill, tone: "teal" },
  { label: "Price Comparisons", value: "42", sub: "This month", icon: Scale, tone: "warning" },
] as const;

const toneClass: Record<string, string> = {
  success: "bg-success-soft text-success",
  primary: "bg-accent text-primary",
  teal: "bg-accent text-teal",
  warning: "bg-warning-soft text-warning",
};

function Dashboard() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [taken, setTaken] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 900);
    return () => clearTimeout(t);
  }, []);

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title={`Hello, ${user?.name.split(" ")[0] ?? "there"} 👋`}
        description="Here's how your medicine spending is trending this month."
        action={
          <Button asChild className="rounded-xl bg-brand-gradient">
            <Link to="/search" search={{ q: undefined }}>New search</Link>
          </Button>
        }
      />

      {/* Stat cards */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {STATS.map((s) =>
          loading ? (
            <Skeleton key={s.label} className="h-32 rounded-2xl" />
          ) : (
            <div key={s.label} className="card-surface p-5 transition-shadow hover:shadow-lift">
              <div className="flex items-start justify-between gap-3">
                <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${toneClass[s.tone]}`}>
                  <s.icon className="size-5" />
                </span>
                <ArrowUpRight className="size-4 text-muted-foreground" />
              </div>
              <p className="mt-4 text-2xl font-extrabold tracking-tight">{s.value}</p>
              <p className="mt-1 text-xs font-medium text-muted-foreground">{s.label}</p>
              <p className="mt-2 text-xs text-success">{s.sub}</p>
            </div>
          ),
        )}
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Chart */}
        <section className="card-surface p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-lg font-bold">Spending Overview</h2>
              <p className="text-xs text-muted-foreground">Spent vs saved over the last 6 months</p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-chart-1" /> Spent</span>
              <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-chart-2" /> Saved</span>
            </div>
          </div>

          {loading ? (
            <Skeleton className="mt-6 h-64 rounded-xl" />
          ) : (
            <div className="mt-6 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={SPENDING} margin={{ left: -18, right: 6, top: 6 }}>
                  <defs>
                    <linearGradient id="spent" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="saved" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="var(--chart-2)" stopOpacity={0.35} />
                      <stop offset="100%" stopColor="var(--chart-2)" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="4 4" stroke="var(--border)" vertical={false} />
                  <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="var(--muted-foreground)" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 14,
                      border: "1px solid var(--border)",
                      background: "var(--card)",
                      color: "var(--card-foreground)",
                      fontSize: 12,
                    }}
                    formatter={(v: number, n: string) => [inr(v), n === "spent" ? "Spent" : "Saved"]}
                  />
                  <Area type="monotone" dataKey="spent" stroke="var(--chart-1)" strokeWidth={2.5} fill="url(#spent)" />
                  <Area type="monotone" dataKey="saved" stroke="var(--chart-2)" strokeWidth={2.5} fill="url(#saved)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <div className="space-y-6">
          {/* AI recommendation */}
          <section className="card-surface overflow-hidden">
            <div className="bg-brand-gradient p-5 text-primary-foreground">
              <Badge className="rounded-full border-transparent bg-primary-foreground/15 text-primary-foreground">
                <Sparkles className="mr-1.5 size-3.5" /> AI Recommendation
              </Badge>
              <p className="mt-3 text-sm leading-relaxed">
                You buy <strong>Augmentin 625 Duo</strong> monthly. <strong>Amoxiclav 625</strong> has the identical
                salt composition at <strong>₹96.50</strong> — saving you <strong>₹126.90</strong> per strip.
              </p>
            </div>
            <div className="p-4">
              <Button asChild variant="outline" className="w-full rounded-xl">
                <Link to="/generics">View generic alternatives</Link>
              </Button>
            </div>
          </section>

          {/* Reminder widget */}
          <section className="card-surface p-5">
            <div className="flex items-center gap-2">
              <Clock className="size-4 text-warning" />
              <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">Next dose due</h2>
            </div>
            <p className="mt-3 text-lg font-extrabold">Pan 40 · 1 tablet</p>
            <p className="text-sm text-muted-foreground">Today at 8:00 PM · before dinner</p>
            <Button
              className="mt-4 w-full rounded-xl"
              variant={taken ? "outline" : "default"}
              disabled={taken}
              onClick={() => {
                setTaken(true);
                toast.success("Dose marked as taken.");
              }}
            >
              {taken ? <><Check className="size-4" /> Taken</> : "Mark as Taken"}
            </Button>
          </section>
        </div>
      </div>

      {/* Recent searches */}
      <section className="card-surface p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Recent Searches</h2>
          <Link to="/search" search={{ q: undefined }} className="text-sm font-semibold text-primary hover:underline">View All</Link>
        </div>
        <ul className="mt-4 divide-y divide-border">
          {loading
            ? Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="my-2 h-12 rounded-xl" />)
            : RECENT_SEARCHES.map((r) => (
                <li key={r.name} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-3">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{r.name}</p>
                    <p className="text-xs text-muted-foreground">{r.time}</p>
                  </div>
                  <Badge className="shrink-0 rounded-full bg-success-soft text-success">Saved {inr(r.saved)}</Badge>
                </li>
              ))}
        </ul>
      </section>
    </div>
  );
}
