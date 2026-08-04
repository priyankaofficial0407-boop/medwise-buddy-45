import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Pill, Search as SearchIcon, IndianRupee } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/_app/profile")({
  head: () => ({
    meta: [
      { title: "My Profile — MedWise AI" },
      { name: "description", content: "Manage your MedWise profile, saved medicines, search history and total savings." },
      { property: "og:title", content: "My Profile — MedWise AI" },
      { property: "og:description", content: "Your medicines, history and savings in one place." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: ProfilePage,
});

const SAVED = ["Dolo 650", "Pan 40", "Augmentin 625 Duo", "Glycomet 500"];
const HISTORY = ["Azithromycin 500", "Crocin Advance", "Montek LC", "Shelcal 500"];

function ProfilePage() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [phone, setPhone] = useState("+91 98765 43210");

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <PageHeader title="My Profile" description="Your account details and medicine activity." />

      <section className="card-surface grid grid-cols-[auto_minmax(0,1fr)] items-center gap-4 p-6">
        <Avatar className="size-16 shrink-0">
          <AvatarFallback className="bg-brand-gradient text-lg font-bold text-primary-foreground">
            {(name || "U").slice(0, 1).toUpperCase()}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <h2 className="truncate text-xl font-bold">{name || "MedWise user"}</h2>
          <p className="truncate text-sm text-muted-foreground">{email}</p>
          <Badge className="mt-2 rounded-full bg-success-soft text-success">
            <IndianRupee className="mr-1 size-3" /> ₹4,280 saved so far
          </Badge>
        </div>
      </section>

      <form
        className="card-surface space-y-4 p-6"
        onSubmit={(e) => {
          e.preventDefault();
          toast.success("Profile updated.");
        }}
      >
        <h3 className="text-lg font-bold">Personal details</h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="p-name">Full name</Label>
            <Input id="p-name" value={name} onChange={(e) => setName(e.target.value)} className="rounded-xl" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="p-email">Email</Label>
            <Input id="p-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="rounded-xl" />
          </div>
          <div className="space-y-2">
            <Label htmlFor="p-phone">Phone</Label>
            <Input id="p-phone" value={phone} onChange={(e) => setPhone(e.target.value)} className="rounded-xl" />
          </div>
        </div>
        <Button type="submit" className="rounded-xl bg-brand-gradient">Save changes</Button>
      </form>

      <div className="grid gap-6 md:grid-cols-2">
        <section className="card-surface p-6">
          <h3 className="flex items-center gap-2 text-lg font-bold"><Pill className="size-4 text-primary" /> Saved medicines</h3>
          <ul className="mt-4 space-y-2">
            {SAVED.map((m) => (
              <li key={m} className="flex items-center justify-between rounded-xl border border-border px-3 py-2.5 text-sm font-medium">
                <span className="truncate">{m}</span>
                <Badge variant="secondary" className="shrink-0 rounded-full">Tracked</Badge>
              </li>
            ))}
          </ul>
        </section>

        <section className="card-surface p-6">
          <h3 className="flex items-center gap-2 text-lg font-bold"><SearchIcon className="size-4 text-primary" /> Recent searches</h3>
          <ul className="mt-4 space-y-2">
            {HISTORY.map((m) => (
              <li key={m} className="rounded-xl border border-border px-3 py-2.5 text-sm font-medium">
                <span className="truncate">{m}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}
