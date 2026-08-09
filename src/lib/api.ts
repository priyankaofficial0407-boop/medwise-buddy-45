import { queryOptions } from "@tanstack/react-query";

import { supabase } from "@/lib/supabase";
import type { Tables } from "@/lib/supabase";

export type Medicine = Tables<"medicines">;
export type Pharmacy = Tables<"pharmacies">;
export type MedicinePrice = Tables<"medicine_prices">;
export type Profile = Tables<"profiles">;
export type Reminder = Tables<"medicine_reminders">;
export type Notification = Tables<"notifications">;
export type TrackedMedicine = Tables<"tracked_medicines">;
export type PriceAlert = Tables<"price_alerts">;

export type PriceWithPharmacy = MedicinePrice & { pharmacies: Pharmacy | null };

function unwrap<T>(res: { data: T | null; error: { message: string } | null }): T {
  if (res.error) throw new Error(res.error.message);
  return res.data as T;
}

export const inr = (n: number) =>
  `₹${n.toLocaleString("en-IN", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

/* ---------------- medicines ---------------- */

export const medicineSearchQuery = (term: string) =>
  queryOptions({
    queryKey: ["medicines", "search", term],
    queryFn: async () =>
      unwrap(
        await supabase
          .from("medicines")
          .select("*")
          .or(`name.ilike.%${term}%,composition.ilike.%${term}%`)
          .order("name")
          .limit(20),
      ),
    enabled: term.trim().length > 0,
  });

export const allMedicinesQuery = () =>
  queryOptions({
    queryKey: ["medicines", "all"],
    queryFn: async () => unwrap(await supabase.from("medicines").select("*").order("name")),
  });

export const medicineQuery = (id: string | undefined) =>
  queryOptions({
    queryKey: ["medicine", id],
    queryFn: async (): Promise<Medicine | null> =>
      unwrap(await supabase.from("medicines").select("*").eq("id", id!).maybeSingle()),
    enabled: Boolean(id),
  });

/* ---------------- prices ---------------- */

/** Latest price per pharmacy for a medicine. */
export const latestPricesQuery = (medicineId: string | undefined) =>
  queryOptions({
    queryKey: ["prices", "latest", medicineId],
    queryFn: async (): Promise<PriceWithPharmacy[]> => {
      const rows = unwrap(
        await supabase
          .from("medicine_prices")
          .select("*, pharmacies(*)")
          .eq("medicine_id", medicineId!)
          .order("recorded_at", { ascending: false })
          .limit(400),
      ) as PriceWithPharmacy[];
      const seen = new Set<string>();
      return rows
        .filter((r) => {
          if (seen.has(r.pharmacy_id)) return false;
          seen.add(r.pharmacy_id);
          return true;
        })
        .sort((a, b) => Number(a.price) - Number(b.price));
    },
    enabled: Boolean(medicineId),
  });

export const priceHistoryQuery = (medicineId: string | undefined) =>
  queryOptions({
    queryKey: ["prices", "history", medicineId],
    queryFn: async () => {
      const rows = unwrap(
        await supabase
          .from("medicine_prices")
          .select("price, recorded_at")
          .eq("medicine_id", medicineId!)
          .order("recorded_at", { ascending: true }),
      );
      const buckets = new Map<string, { total: number; count: number }>();
      for (const r of rows) {
        const key = new Date(r.recorded_at).toISOString().slice(0, 10);
        const b = buckets.get(key) ?? { total: 0, count: 0 };
        b.total += Number(r.price);
        b.count += 1;
        buckets.set(key, b);
      }
      return [...buckets.entries()].map(([date, b]) => ({
        date,
        label: new Date(date).toLocaleDateString("en-IN", { day: "numeric", month: "short" }),
        avg: Math.round((b.total / b.count) * 100) / 100,
      }));
    },
    enabled: Boolean(medicineId),
  });

/* ---------------- generics ---------------- */

export const genericAlternativesQuery = (medicine: Medicine | null | undefined) =>
  queryOptions({
    queryKey: ["generics", medicine?.id],
    queryFn: async () =>
      unwrap(
        await supabase
          .from("medicines")
          .select("*")
          .eq("salt_composition_id", medicine!.salt_composition_id!)
          .eq("is_generic", true)
          .neq("id", medicine!.id),
      ),
    enabled: Boolean(medicine?.salt_composition_id),
  });

/* ---------------- pharmacies ---------------- */

export type NearbyPharmacy = Pharmacy & { distance_km: number };

export const nearbyPharmaciesQuery = (lat: number, lng: number) =>
  queryOptions({
    queryKey: ["pharmacies", "nearby", lat, lng],
    queryFn: async () =>
      unwrap(
        await supabase.rpc("nearby_pharmacies", { user_lat: lat, user_lng: lng }),
      ) as NearbyPharmacy[],
  });

/* ---------------- user data ---------------- */

export const profileQuery = (userId: string | undefined) =>
  queryOptions({
    queryKey: ["profile", userId],
    queryFn: async (): Promise<Profile | null> =>
      unwrap(await supabase.from("profiles").select("*").eq("id", userId!).maybeSingle()),
    enabled: Boolean(userId),
  });

export const remindersQuery = (userId: string | undefined) =>
  queryOptions({
    queryKey: ["reminders", userId],
    queryFn: async () =>
      unwrap(
        await supabase
          .from("medicine_reminders")
          .select("*, medicines(id, name, composition)")
          .eq("user_id", userId!)
          .order("time_of_day", { ascending: true }),
      ) as (Reminder & { medicines: Pick<Medicine, "id" | "name" | "composition"> | null })[],
    enabled: Boolean(userId),
  });

export const trackedMedicinesQuery = (userId: string | undefined) =>
  queryOptions({
    queryKey: ["tracked", userId],
    queryFn: async () =>
      unwrap(
        await supabase
          .from("tracked_medicines")
          .select("*, medicines(*)")
          .eq("user_id", userId!)
          .order("created_at", { ascending: false }),
      ) as (TrackedMedicine & { medicines: Medicine | null })[],
    enabled: Boolean(userId),
  });

export const priceAlertsQuery = (userId: string | undefined) =>
  queryOptions({
    queryKey: ["alerts", userId],
    queryFn: async () =>
      unwrap(
        await supabase
          .from("price_alerts")
          .select("*, medicines(id, name)")
          .eq("user_id", userId!)
          .eq("is_active", true),
      ),
    enabled: Boolean(userId),
  });

export const searchHistoryQuery = (userId: string | undefined) =>
  queryOptions({
    queryKey: ["search-history", userId],
    queryFn: async () =>
      unwrap(
        await supabase
          .from("search_history")
          .select("id, searched_at, medicines(id, name)")
          .eq("user_id", userId!)
          .order("searched_at", { ascending: false })
          .limit(10),
      ),
    enabled: Boolean(userId),
  });

export const notificationsQuery = (userId: string | undefined) =>
  queryOptions({
    queryKey: ["notifications", userId],
    queryFn: async () =>
      unwrap(
        await supabase
          .from("notifications")
          .select("*")
          .eq("user_id", userId!)
          .order("created_at", { ascending: false })
          .limit(20),
      ),
    enabled: Boolean(userId),
  });

/* ---------------- dashboard ---------------- */

export type DashboardStats = {
  trackedCount: number;
  alertCount: number;
  comparisons: number;
  savings: number;
  spending: { month: string; spent: number; saved: number }[];
};

export const dashboardQuery = (userId: string | undefined) =>
  queryOptions({
    queryKey: ["dashboard", userId],
    queryFn: async (): Promise<DashboardStats> => {
      const tracked = unwrap(
        await supabase.from("tracked_medicines").select("medicine_id").eq("user_id", userId!),
      );
      const alerts = unwrap(
        await supabase
          .from("price_alerts")
          .select("id")
          .eq("user_id", userId!)
          .eq("is_active", true),
      );
      const history = unwrap(
        await supabase.from("search_history").select("id").eq("user_id", userId!),
      );

      const ids = tracked.map((t) => t.medicine_id);
      let savings = 0;
      const spending: { month: string; spent: number; saved: number }[] = [];

      if (ids.length > 0) {
        const prices = unwrap(
          await supabase
            .from("medicine_prices")
            .select("medicine_id, price, recorded_at")
            .in("medicine_id", ids)
            .order("recorded_at", { ascending: false }),
        );

        // savings = sum over medicines of (max - min) of the newest price snapshot
        const latestByMedicine = new Map<string, number[]>();
        const newest = new Map<string, string>();
        for (const p of prices) {
          const day = p.recorded_at.slice(0, 10);
          if (!newest.has(p.medicine_id)) newest.set(p.medicine_id, day);
          if (newest.get(p.medicine_id) !== day) continue;
          const list = latestByMedicine.get(p.medicine_id) ?? [];
          list.push(Number(p.price));
          latestByMedicine.set(p.medicine_id, list);
        }
        for (const list of latestByMedicine.values()) {
          savings += Math.max(...list) - Math.min(...list);
        }

        // monthly spent (avg market price) vs saved (avg - cheapest)
        const months = new Map<string, { avg: number[]; min: number[] }>();
        const perMonthMedicine = new Map<string, number[]>();
        for (const p of prices) {
          const key = `${p.recorded_at.slice(0, 7)}|${p.medicine_id}`;
          const list = perMonthMedicine.get(key) ?? [];
          list.push(Number(p.price));
          perMonthMedicine.set(key, list);
        }
        for (const [key, list] of perMonthMedicine) {
          const month = key.split("|")[0]!;
          const avg = list.reduce((a, b) => a + b, 0) / list.length;
          const entry = months.get(month) ?? { avg: [], min: [] };
          entry.avg.push(avg);
          entry.min.push(Math.min(...list));
          months.set(month, entry);
        }
        for (const [month, entry] of [...months.entries()].sort()) {
          const spent = Math.round(entry.avg.reduce((a, b) => a + b, 0));
          const cheapest = Math.round(entry.min.reduce((a, b) => a + b, 0));
          spending.push({
            month: new Date(`${month}-01`).toLocaleDateString("en-IN", { month: "short" }),
            spent,
            saved: Math.max(spent - cheapest, 0),
          });
        }
      }

      return {
        trackedCount: tracked.length,
        alertCount: alerts.length,
        comparisons: history.length,
        savings: Math.round(savings * 100) / 100,
        spending,
      };
    },
    enabled: Boolean(userId),
  });

/* ---------------- mutations helpers ---------------- */

export async function recordSearch(userId: string, medicineId: string) {
  await supabase.from("search_history").insert({ user_id: userId, medicine_id: medicineId });
}

export async function toggleTracked(userId: string, medicineId: string, tracked: boolean) {
  if (tracked) {
    const { error } = await supabase
      .from("tracked_medicines")
      .delete()
      .eq("user_id", userId)
      .eq("medicine_id", medicineId);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase
      .from("tracked_medicines")
      .insert({ user_id: userId, medicine_id: medicineId });
    if (error) throw new Error(error.message);
  }
}
