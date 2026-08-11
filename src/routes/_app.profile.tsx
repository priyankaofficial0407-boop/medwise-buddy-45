import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Pill, Search as SearchIcon, IndianRupee, History } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { EmptyState } from "@/components/empty-state";
import { FormSkeleton, ListSkeleton } from "@/components/skeletons";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { notify, notifyError } from "@/lib/notify";
import { sanitizeText, sanitizePhone } from "@/lib/sanitize";
import {
  dashboardQuery,
  inr,
  profileQuery,
  searchHistoryQuery,
  trackedMedicinesQuery,
} from "@/lib/api";

export const Route = createFileRoute("/_app/profile")({
  head: () => ({
    meta: [
      { title: "My Profile — MedWise AI" },
      {
        name: "description",
        content: "Manage your MedWise profile, saved medicines, search history and total savings.",
      },
      { property: "og:title", content: "My Profile — MedWise AI" },
      { property: "og:description", content: "Your medicines, history and savings in one place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: profile, isLoading } = useQuery(profileQuery(user?.id));
  const { data: tracked = [], isLoading: trackedLoading } = useQuery(
    trackedMedicinesQuery(user?.id),
  );
  const { data: history = [], isLoading: historyLoading } = useQuery(searchHistoryQuery(user?.id));
  const { data: stats } = useQuery(dashboardQuery(user?.id));

  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) {
      setName(profile.full_name ?? "");
      setPhone(profile.phone ?? "");
    }
  }, [profile]);

  const email = user?.email ?? "";

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    const { error } = await supabase
      .from("profiles")
      .update({ full_name: sanitizeText(name, 100), phone: sanitizePhone(phone) })
      .eq("id", user.id);
    setSaving(false);
    if (error) {
      notifyError(error);
      return;
    }
    queryClient.invalidateQueries({ queryKey: ["profile"] });
    notify.success("Profile updated.");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title="My Profile" description="Your account details and medicine activity." />

      {isLoading ? (
        <Skeleton className="h-28 rounded-2xl" />
      ) : (
        <section className="card-surface grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 p-6">
          <Avatar className="size-16 shrink-0">
            <AvatarFallback className="bg-brand-gradient text-lg font-bold text-primary-foreground">
              {(name || email || "U").slice(0, 1).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="min-w-0">
            <h2 className="truncate text-xl font-bold">{name || "MedWise user"}</h2>
            <p className="truncate text-sm text-muted-foreground">{email}</p>
            <Badge className="mt-2 rounded-full bg-success-soft text-success">
              <IndianRupee className="mr-1 size-3" /> {inr(stats?.savings ?? 0)} potential savings
            </Badge>
          </div>
        </section>
      )}

      <form className="card-surface space-y-4 p-6" onSubmit={save}>
        <h3 className="text-lg font-bold">Personal details</h3>
        {isLoading ? (
          <FormSkeleton fields={3} />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="p-name">Full name</Label>
              <Input
                id="p-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="p-email">Email</Label>
              <Input
                id="p-email"
                type="email"
                value={email}
                readOnly
                disabled
                className="rounded-xl"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="p-phone">Phone</Label>
              <Input
                id="p-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="rounded-xl"
              />
            </div>
          </div>
        )}
        <Button
          type="submit"
          disabled={saving || isLoading}
          className="rounded-xl bg-brand-gradient"
        >
          {saving ? "Saving…" : "Save changes"}
        </Button>
      </form>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="card-surface p-6">
          <h3 className="flex items-center gap-2 text-lg font-bold">
            <Pill className="size-4 text-primary" /> Saved medicines
          </h3>
          <div className="mt-4">
            {trackedLoading ? (
              <ListSkeleton rows={3} />
            ) : tracked.length === 0 ? (
              <EmptyState icon={Pill} title="No tracked medicines yet" />
            ) : (
              <ul className="space-y-2">
                {tracked.map((t) => (
                  <li
                    key={t.id}
                    className="flex items-center justify-between rounded-xl border border-border px-3 py-2.5 text-sm font-medium"
                  >
                    <span className="truncate">{t.medicines?.name ?? "Medicine"}</span>
                    <Badge variant="secondary" className="shrink-0 rounded-full">
                      Tracked
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>

        <section className="card-surface p-6">
          <h3 className="flex items-center gap-2 text-lg font-bold">
            <SearchIcon className="size-4 text-primary" /> Recent searches
          </h3>
          <div className="mt-4">
            {historyLoading ? (
              <ListSkeleton rows={3} />
            ) : history.length === 0 ? (
              <EmptyState icon={History} title="Your search history will appear here" />
            ) : (
              <ul className="space-y-2">
                {history.map((h) => (
                  <li
                    key={h.id}
                    className="rounded-xl border border-border px-3 py-2.5 text-sm font-medium"
                  >
                    <span className="truncate">{h.medicines?.name ?? "Medicine"}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
