import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Moon, Sun, Monitor } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useTheme, type Theme } from "@/lib/theme";

export const Route = createFileRoute("/_app/settings")({
  head: () => ({
    meta: [
      { title: "Settings — MedWise AI" },
      {
        name: "description",
        content:
          "Control appearance, notifications, privacy and data preferences for your MedWise AI account.",
      },
      { property: "og:title", content: "Settings — MedWise AI" },
      {
        property: "og:description",
        content: "Manage theme, notifications, privacy and account data.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: SettingsPage,
});

const TOGGLES = [
  {
    id: "price",
    label: "Price drop alerts",
    desc: "Notify me when a tracked medicine gets cheaper.",
  },
  { id: "dose", label: "Dose reminders", desc: "Push notifications at scheduled dose times." },
  {
    id: "generic",
    label: "Generic suggestions",
    desc: "Suggest cheaper generic alternatives automatically.",
  },
  { id: "email", label: "Email summaries", desc: "Weekly savings and spending summary by email." },
];

const THEME_OPTIONS: { value: Theme; label: string; icon: typeof Sun; desc: string }[] = [
  { value: "light", label: "Light", icon: Sun, desc: "Bright surfaces, best in daylight." },
  {
    value: "dark",
    label: "Dark",
    icon: Moon,
    desc: "Slate surfaces, easier on the eyes at night.",
  },
];

function SettingsPage() {
  const [state, setState] = useState<Record<string, boolean>>({
    price: true,
    dose: true,
    generic: true,
    email: false,
  });
  const { theme, setTheme } = useTheme();

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <PageHeader
        title="Settings"
        description="Appearance, notifications, privacy and account data."
      />

      <Tabs defaultValue="preferences">
        <TabsList className="rounded-xl">
          <TabsTrigger value="preferences" className="rounded-lg">
            Preferences
          </TabsTrigger>
          <TabsTrigger value="notifications" className="rounded-lg">
            Notifications
          </TabsTrigger>
          <TabsTrigger value="privacy" className="rounded-lg">
            Privacy & data
          </TabsTrigger>
        </TabsList>

        <TabsContent value="preferences" className="mt-4">
          <section className="card-surface p-6">
            <h2 className="text-lg font-bold">Appearance</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Choose how MedWise AI looks. Your choice is saved on this device.
            </p>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {THEME_OPTIONS.map((opt) => (
                <button
                  key={opt.value}
                  onClick={() => {
                    setTheme(opt.value);
                    toast.success(`${opt.label} mode enabled.`);
                  }}
                  className={`rounded-2xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-lift ${
                    theme === opt.value ? "border-primary bg-accent" : "border-border bg-card"
                  }`}
                >
                  <opt.icon
                    className={`size-5 ${theme === opt.value ? "text-primary" : "text-muted-foreground"}`}
                  />
                  <p className="mt-2 font-bold">{opt.label} mode</p>
                  <p className="text-xs text-muted-foreground">{opt.desc}</p>
                </button>
              ))}
            </div>

            <Separator className="my-5" />

            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
              <div className="min-w-0">
                <Label htmlFor="dark-switch" className="font-semibold">
                  Dark mode
                </Label>
                <p className="text-xs text-muted-foreground">
                  Quick toggle — same as the sun/moon icon in the top bar.
                </p>
              </div>
              <Switch
                id="dark-switch"
                checked={theme === "dark"}
                onCheckedChange={(v) => setTheme(v ? "dark" : "light")}
              />
            </div>

            <p className="mt-4 flex items-center gap-2 text-xs text-muted-foreground">
              <Monitor className="size-3.5" /> New devices follow your system preference until you
              pick a theme.
            </p>
          </section>
        </TabsContent>

        <TabsContent value="notifications" className="mt-4">
          <section className="card-surface p-6">
            <h2 className="text-lg font-bold">Notifications</h2>
            <div className="mt-4 space-y-4">
              {TOGGLES.map((t) => (
                <div key={t.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
                  <div className="min-w-0">
                    <Label htmlFor={t.id} className="font-semibold">
                      {t.label}
                    </Label>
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
        </TabsContent>

        <TabsContent value="privacy" className="mt-4">
          <section className="card-surface p-6">
            <h2 className="text-lg font-bold">Privacy & data</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Prescriptions and search history are stored securely and never sold to third parties.
            </p>
            <Separator className="my-4" />
            <div className="flex flex-wrap gap-2">
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() => toast.success("Your data export is on its way.")}
              >
                Export my data
              </Button>
              <Button
                variant="outline"
                className="rounded-xl"
                onClick={() => toast.success("Search history cleared.")}
              >
                Clear search history
              </Button>
              <Button
                variant="destructive"
                className="rounded-xl"
                onClick={() => toast.error("Account deletion requires email confirmation.")}
              >
                Delete account
              </Button>
            </div>
          </section>
        </TabsContent>
      </Tabs>
    </div>
  );
}
