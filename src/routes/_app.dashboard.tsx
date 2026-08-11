import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PiggyBank, MapPin, Pill, Scale, ArrowUpRight, Sparkles, Clock, Check } from "lucide-react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { StatCardsSkeleton, ChartSkeleton, ListSkeleton } from "@/components/skeletons";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { notify, notifyError } from "@/lib/notify";
import {
  dashboardQuery,
  inr,
  profileQuery,
  remindersQuery,
  searchHistoryQuery,
  nearbyPharmaciesQuery,
} from "@/lib/api";

export const Route = createFileRoute("/_app/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — MedWise AI" },
      {
        name: "description",
        content: "Track your medicine savings, spending trends, reminders and AI recommendations.",
      },
      { property: "og:title", content: "Dashboard — MedWise AI" },
      {
        property: "og:description",
        content: "Your personal medicine savings and reminder command centre.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Dashboard,
});

const toneClass: Record<string, string> = {
  success: "bg-success-soft text-success",
  primary: "bg-accent text-primary",
  teal: "bg-accent text-teal",
  warning: "bg-warning-soft text-warning",
};

function Dashboard() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const { data: profile } = useQuery(profileQuery(user?.id));
  const { data: stats, isLoading, error, refetch } = useQuery(dashboardQuery(user?.id));
  const { data: history = [], isLoading: historyLoading } = useQuery(searchHistoryQuery(user?.id));
  const { data: reminders = [] } = useQuery(remindersQuery(user?.id));
  const { data: pharmacies = [] } = useQuery(nearbyPharmaciesQuery(13.2437, 77.7091));

  const nextDose = reminders.find((r) => !r.is_taken_today) ?? null;
  const within5km = pharmacies.filter((p) => p.distance_km <= 5).length;
  const closest = pharmacies[0];

  const cards = [
    {
      label: "Potential Savings On Tracked Medicines",
      value: inr(stats?.savings ?? 0),
      sub: `${stats?.trackedCount ?? 0} medicines tracked`,
      icon: PiggyBank,
      tone: "success",
    },
    {
      label: "Nearby Pharmacies Within 5km",
      value: String(within5km),
      sub: closest ? `Closest ${closest.distance_km.toFixed(1)} km away` : "Locating…",
      icon: MapPin,
      tone: "primary",
    },
    {
      label: "Medicines Tracked",
      value: String(stats?.trackedCount ?? 0),
      sub: `${stats?.alertCount ?? 0} with active alerts`,
      icon: Pill,
      tone: "teal",
    },
    {
      label: "Price Comparisons",
      value: String(stats?.comparisons ?? 0),
      sub: "All time",
      icon: Scale,
      tone: "warning",
    },
  ] as const;

  if (error) {
    return (
      <div className="mx-auto max-w-3xl card-surface p-8 text-center">
        <p className="font-semibold">We couldn't load your dashboard.</p>
        <Button variant="outline" size="sm" className="mt-4 rounded-xl" onClick={() => refetch()}>
          Try again
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title={`Hello, ${(profile?.full_name ?? user?.email?.split("@")[0] ?? "there").split(" ")[0]} 👋`}
        description="Here's how your medicine spending is trending."
        action={
          <Button asChild className="rounded-xl bg-brand-gradient">
            <Link to="/search" search={{ q: undefined }}>
              New search
            </Link>
          </Button>
        }
      />

      {isLoading ? (
        <StatCardsSkeleton count={4} />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {cards.map((s) => (
            <div key={s.label} className="card-surface p-5 transition-shadow hover:shadow-lift">
              <div className="flex items-start justify-between gap-3">
                <span
                  className={`grid size-10 shrink-0 place-items-center rounded-xl ${toneClass[s.tone]}`}
                >
                  <s.icon className="size-5" />
                </span>
                <ArrowUpRight className="size-4 text-muted-foreground" />
              </div>
              <p className="mt-4 text-2xl font-extrabold tracking-tight">{s.value}</p>
              <p className="mt-1 text-xs font-medium text-muted-foreground">{s.label}</p>
              <p className="mt-2 text-xs text-success">{s.sub}</p>
            </div>
          ))}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <section className="card-surface p-5 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <h2 className="text-lg font-bold">Spending Overview</h2>
              <p className="text-xs text-muted-foreground">
                Market price vs cheapest option for your tracked medicines
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-medium">
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-chart-1" /> Spent
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-full bg-chart-2" /> Saved
              </span>
            </div>
          </div>

          {isLoading ? (
            <ChartSkeleton className="mt-6 border-0 p-0" />
          ) : (stats?.spending.length ?? 0) === 0 ? (
            <EmptyState
              icon={Pill}
              title="No medicines tracked yet"
              description="Track a few medicines to see how your spending trends over time."
              actionLabel="Search Medicine"
              onAction={() => navigate({ to: "/search", search: { q: undefined } })}
              className="mt-6"
            />
          ) : (
            <div className="mt-6 h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats?.spending ?? []} margin={{ left: -18, right: 6, top: 6 }}>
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
                  <XAxis
                    dataKey="month"
                    stroke="var(--muted-foreground)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    stroke="var(--muted-foreground)"
                    fontSize={12}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 14,
                      border: "1px solid var(--border)",
                      background: "var(--card)",
                      color: "var(--card-foreground)",
                      fontSize: 12,
                    }}
                    formatter={(v: number, n: string) => [
                      inr(v),
                      n === "spent" ? "Spent" : "Saved",
                    ]}
                  />
                  <Area
                    type="monotone"
                    dataKey="spent"
                    stroke="var(--chart-1)"
                    strokeWidth={2.5}
                    fill="url(#spent)"
                  />
                  <Area
                    type="monotone"
                    dataKey="saved"
                    stroke="var(--chart-2)"
                    strokeWidth={2.5}
                    fill="url(#saved)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        <div className="space-y-6">
          <section className="card-surface overflow-hidden">
            <div className="bg-brand-gradient p-5 text-primary-foreground">
              <Badge className="rounded-full border-transparent bg-primary-foreground/15 text-primary-foreground">
                <Sparkles className="mr-1.5 size-3.5" /> AI Recommendation
              </Badge>
              <p className="mt-3 text-sm leading-relaxed">
                Many branded medicines have a generic twin with the identical salt composition at a
                fraction of the price. Check your tracked medicines for cheaper equivalents.
              </p>
            </div>
            <div className="p-4">
              <Button asChild variant="outline" className="w-full rounded-xl">
                <Link to="/generics">View generic alternatives</Link>
              </Button>
            </div>
          </section>

          <section className="card-surface p-5">
            <div className="flex items-center gap-2">
              <Clock className="size-4 text-warning" />
              <h2 className="text-sm font-bold uppercase tracking-wide text-muted-foreground">
                Next dose due
              </h2>
            </div>
            {nextDose ? (
              <>
                <p className="mt-3 text-lg font-extrabold">
                  {nextDose.medicines?.name ?? "Medicine"} · {nextDose.dose ?? "1 dose"}
                </p>
                <p className="text-sm text-muted-foreground">
                  Today at {nextDose.time_of_day?.slice(0, 5) ?? "—"} ·{" "}
                  {nextDose.frequency ?? "as prescribed"}
                </p>
                <Button
                  className="mt-4 w-full rounded-xl"
                  onClick={async () => {
                    const { error: err } = await supabase
                      .from("medicine_reminders")
                      .update({ is_taken_today: true })
                      .eq("id", nextDose.id);
                    if (err) {
                      notifyError(err);
                      return;
                    }
                    queryClient.invalidateQueries({ queryKey: ["reminders"] });
                    notify.success("Dose marked as taken.");
                  }}
                >
                  Mark as Taken
                </Button>
              </>
            ) : (
              <>
                <p className="mt-3 text-lg font-extrabold flex items-center gap-2">
                  <Check className="size-5 text-success" /> All done for today
                </p>
                <Button asChild variant="outline" className="mt-4 w-full rounded-xl">
                  <Link to="/reminders">Manage reminders</Link>
                </Button>
              </>
            )}
          </section>
        </div>
      </div>

      <section className="card-surface p-5">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-lg font-bold">Recent Searches</h2>
          <Link
            to="/search"
            search={{ q: undefined }}
            className="text-sm font-semibold text-primary hover:underline"
          >
            View All
          </Link>
        </div>
        {historyLoading ? (
          <ListSkeleton rows={4} className="mt-4" />
        ) : history.length === 0 ? (
          <EmptyState
            icon={Clock}
            title="No searches yet"
            description="Search for a medicine to compare prices and see it here."
            actionLabel="Search Medicine"
            onAction={() => navigate({ to: "/search", search: { q: undefined } })}
            className="mt-4"
          />
        ) : (
          <ul className="mt-4 divide-y divide-border">
            {history.map((r) => (
              <li
                key={r.id}
                className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 py-3"
              >
                <div className="min-w-0">
                  <p className="truncate font-semibold">{r.medicines?.name ?? "Medicine"}</p>
                  <p className="text-xs text-muted-foreground">
                    {new Date(r.searched_at).toLocaleString("en-IN", {
                      dateStyle: "medium",
                      timeStyle: "short",
                    })}
                  </p>
                </div>
                <Badge variant="secondary" className="shrink-0 rounded-full">
                  Compared
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
