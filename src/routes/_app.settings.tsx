import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";

export const Route = createFileRoute("/_app/settings")({
  head: () => ({
    meta: [
      { title: "Settings — MedWise AI" },
      { name: "description", content: "Control notifications, privacy and data preferences for your MedWise AI account." },
      { property: "og:title", content: "Settings — MedWise AI" },
      { property: "og:description", content: "Manage notifications, privacy and account data." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

const TOGGLES = [
  { id: "price", label: "Price drop alerts", desc: "Notify me when a tracked medicine gets cheaper." },
  { id: "dose", label: "Dose reminders", desc: "Push notifications at scheduled dose times." },
  { id: "generic", label: "Generic suggestions", desc: "Suggest cheaper generic alternatives automatically." },
  { id: "email", label: "Email summaries", desc: "Weekly savings and spending summary by email." },
];

function SettingsPage() {
  const [state, setState] = useState<Record<string, boolean>>({ price: true, dose: true, generic: true, email: false });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader title="Settings" description="Notifications, privacy and account data." />

      <section className="card-surface p-6">
        <h2 className="text-lg font-bold">Notifications</h2>
        <div className="mt-4 space-y-4">
          {TOGGLES.map((t) => (
            <div key={t.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
              <div className="min-w-0">
                <Label htmlFor={t.id} className="font-semibold">{t.label}</Label>
                <p className="text-xs text-muted-foreground">{t.desc}</p>
              </div>
              <Switch
                id={t.id}
                checked={state[t.id] ?? false}
                onCheckedChange={(v) => {
                  setState((p) => ({ ...p, [t.id]: v }));
                  toast.success(`${t.label} ${v ? "enabled" : "disabled"}.`);
                }}
              />
            </div>
          ))}
        </div>
      </section>

      <section className="card-surface p-6">
        <h2 className="text-lg font-bold">Privacy & data</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Prescriptions and search history are stored securely and never sold to third parties.
        </p>
        <Separator className="my-4" />
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" className="rounded-xl" onClick={() => toast.success("Your data export is on its way.")}>
            Export my data
          </Button>
          <Button variant="outline" className="rounded-xl" onClick={() => toast.success("Search history cleared.")}>
            Clear search history
          </Button>
          <Button variant="destructive" className="rounded-xl" onClick={() => toast.error("Account deletion requires email confirmation.")}>
            Delete account
          </Button>
        </div>
      </section>
    </div>
  );
}
