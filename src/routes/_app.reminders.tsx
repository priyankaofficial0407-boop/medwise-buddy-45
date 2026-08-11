import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Check, AlarmClock, BellRing, Trash2 } from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/empty-state";
import { ListSkeleton } from "@/components/skeletons";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { allMedicinesQuery, remindersQuery } from "@/lib/api";
import { notify, notifyError } from "@/lib/notify";
import { track } from "@/lib/analytics";

export const Route = createFileRoute("/_app/reminders")({
  head: () => ({
    meta: [
      { title: "Medicine Reminder — MedWise AI" },
      {
        name: "description",
        content:
          "Schedule dose reminders, mark medicines as taken and snooze alerts across your day.",
      },
      { property: "og:title", content: "Medicine Reminder — MedWise AI" },
      { property: "og:description", content: "Never miss a dose with smart medicine reminders." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RemindersPage,
});

function RemindersPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const { data: reminders = [], isLoading, error, refetch } = useQuery(remindersQuery(user?.id));
  const { data: medicines = [] } = useQuery(allMedicinesQuery());

  const [open, setOpen] = useState(false);
  const [medicineId, setMedicineId] = useState<string>("");
  const [dose, setDose] = useState("");
  const [time, setTime] = useState("");
  const [frequency, setFrequency] = useState("Daily");
  const [saving, setSaving] = useState(false);

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["reminders"] });

  const resetForm = () => {
    setMedicineId("");
    setDose("");
    setTime("");
    setFrequency("Daily");
  };

  const add = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !medicineId || !time) return;
    setSaving(true);
    const { error: err } = await supabase.from("medicine_reminders").insert({
      user_id: user.id,
      medicine_id: medicineId,
      dose: dose || null,
      time_of_day: time,
      frequency,
      is_taken_today: false,
    });
    setSaving(false);
    if (err) {
      notifyError(err);
      return;
    }
    invalidate();
    resetForm();
    setOpen(false);
    track("reminder_created");
    notify.success("Reminder added.");
  };

  const markTaken = async (id: string, name: string) => {
    const { error: err } = await supabase
      .from("medicine_reminders")
      .update({ is_taken_today: true })
      .eq("id", id);
    if (err) {
      notifyError(err);
      return;
    }
    invalidate();
    notify.success(`${name} marked as taken.`);
  };

  const remove = async (id: string, name: string) => {
    const { error: err } = await supabase.from("medicine_reminders").delete().eq("id", id);
    if (err) {
      notifyError(err);
      return;
    }
    invalidate();
    notify.success(`Reminder for ${name} removed.`);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader
        title="Medicine Reminder"
        description="Today's schedule and upcoming doses."
        action={
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button className="rounded-xl bg-brand-gradient">
                <Plus className="size-4" /> Add Reminder
              </Button>
            </DialogTrigger>
            <DialogContent className="rounded-2xl">
              <DialogHeader>
                <DialogTitle>Add reminder</DialogTitle>
                <DialogDescription>
                  We'll notify you at the scheduled time each day.
                </DialogDescription>
              </DialogHeader>
              <form className="space-y-4" onSubmit={add}>
                <div className="space-y-2">
                  <Label htmlFor="r-med">Medicine</Label>
                  <Select value={medicineId} onValueChange={setMedicineId} required>
                    <SelectTrigger id="r-med" className="rounded-xl">
                      <SelectValue placeholder="Select a medicine" />
                    </SelectTrigger>
                    <SelectContent>
                      {medicines.map((m) => (
                        <SelectItem key={m.id} value={m.id}>
                          {m.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-2">
                    <Label htmlFor="r-dose">Dose</Label>
                    <Input
                      id="r-dose"
                      value={dose}
                      onChange={(e) => setDose(e.target.value)}
                      placeholder="1 tablet"
                      className="rounded-xl"
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="r-time">Time</Label>
                    <Input
                      id="r-time"
                      type="time"
                      required
                      value={time}
                      onChange={(e) => setTime(e.target.value)}
                      className="rounded-xl"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="r-freq">Frequency</Label>
                  <Input
                    id="r-freq"
                    value={frequency}
                    onChange={(e) => setFrequency(e.target.value)}
                    placeholder="Daily · before breakfast"
                    className="rounded-xl"
                  />
                </div>
                <DialogFooter>
                  <Button
                    type="submit"
                    disabled={saving || !medicineId}
                    className="rounded-xl bg-brand-gradient"
                  >
                    {saving ? "Saving…" : "Save reminder"}
                  </Button>
                </DialogFooter>
              </form>
            </DialogContent>
          </Dialog>
        }
      />

      {isLoading ? (
        <ListSkeleton rows={4} />
      ) : error ? (
        <div className="card-surface flex flex-col items-center gap-3 p-10 text-center">
          <p className="text-sm font-semibold">We couldn't load your reminders.</p>
          <Button variant="outline" size="sm" className="rounded-xl" onClick={() => refetch()}>
            Try again
          </Button>
        </div>
      ) : reminders.length === 0 ? (
        <EmptyState
          icon={BellRing}
          title="No reminders set"
          description="Add a reminder to start tracking your doses."
          actionLabel="Add Reminder"
          onAction={() => setOpen(true)}
        />
      ) : (
        <ul className="space-y-3">
          {reminders.map((r) => (
            <li
              key={r.id}
              className="card-surface grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 p-4 sm:flex sm:justify-between"
            >
              <div className="flex min-w-0 items-center gap-3">
                <span
                  className={`grid size-11 shrink-0 place-items-center rounded-xl ${r.is_taken_today ? "bg-success-soft text-success" : "bg-accent text-primary"}`}
                >
                  <AlarmClock className="size-5" />
                </span>
                <span className="min-w-0">
                  <span className="block truncate font-bold">
                    {r.medicines?.name ?? "Medicine"}
                  </span>
                  <span className="block truncate text-xs text-muted-foreground">
                    {r.dose ?? "1 dose"} · {r.frequency ?? "as prescribed"}
                  </span>
                </span>
              </div>
              <div className="flex shrink-0 flex-wrap items-center justify-end gap-2">
                <Badge variant="secondary" className="rounded-full tabular-nums">
                  {r.time_of_day?.slice(0, 5)}
                </Badge>
                {r.is_taken_today ? (
                  <Badge className="rounded-full bg-success text-success-foreground">
                    <Check className="mr-1 size-3" /> Taken
                  </Badge>
                ) : (
                  <Button
                    size="sm"
                    className="rounded-xl"
                    onClick={() => markTaken(r.id, r.medicines?.name ?? "Medicine")}
                  >
                    Mark as Taken
                  </Button>
                )}
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label={`Delete reminder for ${r.medicines?.name ?? "medicine"}`}
                  className="rounded-xl text-muted-foreground hover:text-destructive"
                  onClick={() => remove(r.id, r.medicines?.name ?? "Medicine")}
                >
                  <Trash2 className="size-4" />
                </Button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
