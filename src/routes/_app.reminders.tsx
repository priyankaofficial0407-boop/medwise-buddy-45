import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Check, AlarmClock, BellRing } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

export const Route = createFileRoute("/_app/reminders")({
  head: () => ({
    meta: [
      { title: "Medicine Reminder — MedWise AI" },
      { name: "description", content: "Schedule dose reminders, mark medicines as taken and snooze alerts across your day." },
      { property: "og:title", content: "Medicine Reminder — MedWise AI" },
      { property: "og:description", content: "Never miss a dose with smart medicine reminders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RemindersPage,
});

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type Reminder = { id: number; name: string; dose: string; time: string; frequency: string; taken: boolean };

const INITIAL: Reminder[] = [
  { id: 1, name: "Pan 40", dose: "1 tablet", time: "08:00 AM", frequency: "Daily · before breakfast", taken: true },
  { id: 2, name: "Augmentin 625 Duo", dose: "1 tablet", time: "02:00 PM", frequency: "Twice daily · 5 days", taken: false },
  { id: 3, name: "Glycomet 500", dose: "1 tablet", time: "08:30 PM", frequency: "Daily · after dinner", taken: false },
  { id: 4, name: "Zincovit", dose: "1 tablet", time: "01:30 PM", frequency: "Mon, Wed, Fri", taken: false },
];

function RemindersPage() {
  const [items, setItems] = useState<Reminder[]>(INITIAL);
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", dose: "", time: "" });
  const [days, setDays] = useState<string[]>(["Mon", "Tue", "Wed", "Thu", "Fri"]);

  const add = (e: React.FormEvent) => {
    e.preventDefault();
    setItems((p) => [
      ...p,
      { id: Date.now(), name: form.name, dose: form.dose, time: form.time, frequency: days.join(", "), taken: false },
    ]);
    setForm({ name: "", dose: "", time: "" });
    setOpen(false);
    toast.success("Reminder added.");
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Medicine Reminder"
        description="Today's schedule and upcoming doses."
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="rounded-xl bg-brand-gradient"><Plus className="size-4" /> Add Reminder</Button>
            </DialogTrigger>
            <DialogContent className="rounded-2xl">
              <DialogHeader>
                <DialogTitle>Add reminder</DialogTitle>
                <DialogDescription>We'll notify you at the scheduled time on the selected days.</DialogDescription>
              </DialogHeader>
              <form className="space-y-4" onSubmit={add}>
                <div className="space-y-2">
                  <Label htmlFor="r-name">Medicine name</Label>
                  <Input id="r-name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Dolo 650" className="rounded-xl" />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="r-dose">Dose</Label>
                    <Input id="r-dose" required value={form.dose} onChange={(e) => setForm({ ...form, dose: e.target.value })} placeholder="1 tablet" className="rounded-xl" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="r-time">Time</Label>
                    <Input id="r-time" type="time" required value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} className="rounded-xl" />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>Repeat days</Label>
                  <div className="flex flex-wrap gap-1.5">
                    {DAYS.map((d) => (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDays((p) => (p.includes(d) ? p.filter((x) => x !== d) : [...p, d]))}
                        className={`rounded-full border px-3 py-1.5 text-xs font-semibold transition-colors ${
                          days.includes(d) ? "border-primary bg-accent text-primary" : "border-border text-muted-foreground"
                        }`}
                      >
                        {d}
                      </button>
                    ))}
                  </div>
                </div>
                <DialogFooter>
                  <Button type="submit" className="rounded-xl bg-brand-gradient">Save reminder</Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      {items.length === 0 ? (
        <div className="card-surface flex flex-col items-center gap-2 p-16 text-center">
          <BellRing className="size-8 text-muted-foreground" />
          <p className="text-sm font-semibold">No medicines tracked yet</p>
          <p className="text-xs text-muted-foreground">Add a reminder to start tracking your doses.</p>
        </div>
      ) : (
        <ul className="space-y-3">
          {items.map((r) => (
            <li key={r.id} className="card-surface grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-4 sm:flex sm:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${r.taken ? "bg-success-soft text-success" : "bg-accent text-primary"}`}>
                  <AlarmClock className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-bold">{r.name}</span>
                  <span className="block truncate text-xs text-muted-foreground">{r.dose} · {r.frequency}</span>
                </span>
              </div>
              <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                <Badge variant="secondary" className="rounded-full tabular-nums">{r.time}</Badge>
                {r.taken ? (
                  <Badge className="rounded-full bg-success text-success-foreground"><Check className="mr-1 size-3" /> Taken</Badge>
                ) : (
                  <>
                    <Button
                      size="sm"
                      variant="outline"
                      className="rounded-xl"
                      onClick={() => toast.info(`${r.name} snoozed for 15 minutes.`)}
                    >
                      Snooze
                    </Button>
                    <Button
                      size="sm"
                      className="rounded-xl"
                      onClick={() => {
                        setItems((p) => p.map((x) => (x.id === r.id ? { ...x, taken: true } : x)));
                        toast.success(`${r.name} marked as taken.`);
                      }}
                    >
                      Mark as Taken
                    </Button>
                  </>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
