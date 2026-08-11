import type { SupabaseClient } from "@supabase/supabase-js";

import type { Database } from "@/integrations/supabase/types";

type DB = SupabaseClient<Database>;

export type PriceRow = { pharmacy_name: string; price: number; stock_status: string };
export type GenericRow = { name: string; price: number; savings_percent: number };

const SYSTEM_PROMPT = `You are MedWise Assistant, a helpful AI for MedWise AI — a medicine price comparison platform. You help users find medicine prices, compare pharmacies, and discover generic alternatives. You must NOT provide medical advice, dosage recommendations, or diagnose symptoms — for any medical question, respond that you're not able to give medical advice and recommend consulting a doctor or pharmacist. Keep responses concise and friendly.`;

const TOOLS = [
  {
    type: "function",
    function: {
      name: "search_medicine_prices",
      description: "Get current prices of a medicine across pharmacies.",
      parameters: {
        type: "object",
        properties: { medicine_name: { type: "string" } },
        required: ["medicine_name"],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "find_generic_alternative",
      description: "Find cheaper generic alternatives with the same salt composition.",
      parameters: {
        type: "object",
        properties: { medicine_name: { type: "string" } },
        required: ["medicine_name"],
        additionalProperties: false,
      },
    },
  },
  {
    type: "function",
    function: {
      name: "set_price_alert",
      description: "Create a price alert for the current user on a medicine.",
      parameters: {
        type: "object",
        properties: {
          medicine_name: { type: "string" },
          target_price: { type: "number" },
        },
        required: ["medicine_name", "target_price"],
        additionalProperties: false,
      },
    },
  },
] as const;

async function findMedicine(supabase: DB, name: string) {
  const { data } = await supabase
    .from("medicines")
    .select("*")
    .ilike("name", `%${name}%`)
    .limit(1)
    .maybeSingle();
  return data;
}

async function latestPrices(supabase: DB, medicineId: string): Promise<PriceRow[]> {
  const { data } = await supabase
    .from("medicine_prices")
    .select("price, stock_status, pharmacy_id, recorded_at, pharmacies(name)")
    .eq("medicine_id", medicineId)
    .order("recorded_at", { ascending: false })
    .limit(200);
  const seen = new Set<string>();
  const rows: PriceRow[] = [];
  for (const r of data ?? []) {
    if (seen.has(r.pharmacy_id)) continue;
    seen.add(r.pharmacy_id);
    rows.push({
      pharmacy_name: (r.pharmacies as { name: string } | null)?.name ?? "Pharmacy",
      price: Number(r.price),
      stock_status: r.stock_status,
    });
  }
  return rows.sort((a, b) => a.price - b.price);
}

async function cheapestPrice(supabase: DB, medicineId: string) {
  const rows = await latestPrices(supabase, medicineId);
  return rows.length ? rows[0]!.price : null;
}

async function runTool(
  supabase: DB,
  userId: string,
  name: string,
  args: Record<string, unknown>,
): Promise<{ result: unknown; priceData?: PriceRow[] }> {
  if (name === "search_medicine_prices") {
    const med = await findMedicine(supabase, String(args["medicine_name"] ?? ""));
    if (!med) return { result: { error: "Medicine not found" } };
    const priceData = await latestPrices(supabase, med.id);
    return { result: { medicine: med.name, prices: priceData }, priceData };
  }

  if (name === "find_generic_alternative") {
    const med = await findMedicine(supabase, String(args["medicine_name"] ?? ""));
    if (!med?.salt_composition_id) return { result: { error: "No generic match found" } };
    const base = (await cheapestPrice(supabase, med.id)) ?? 0;
    const { data } = await supabase
      .from("medicines")
      .select("id, name")
      .eq("salt_composition_id", med.salt_composition_id)
      .eq("is_generic", true)
      .neq("id", med.id);
    const out: GenericRow[] = [];
    for (const g of data ?? []) {
      const price = (await cheapestPrice(supabase, g.id)) ?? 0;
      out.push({
        name: g.name,
        price,
        savings_percent: base > 0 && price > 0 ? Math.round(((base - price) / base) * 100) : 0,
      });
    }
    return { result: { brand: med.name, generics: out } };
  }

  if (name === "set_price_alert") {
    const med = await findMedicine(supabase, String(args["medicine_name"] ?? ""));
    if (!med) return { result: { error: "Medicine not found" } };
    const target = Number(args["target_price"]);
    const { error } = await supabase
      .from("price_alerts")
      .insert({ user_id: userId, medicine_id: med.id, target_price: target });
    if (error) return { result: { error: "Could not create the alert" } };
    return { result: { ok: true, medicine: med.name, target_price: target } };
  }

  return { result: { error: "Unknown tool" } };
}

type ChatMessage = {
  role: "system" | "user" | "assistant" | "tool";
  content: string | null;
  tool_calls?: unknown;
  tool_call_id?: string;
};

async function callGateway(messages: ChatMessage[], apiKey: string) {
  const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", "Lovable-API-Key": apiKey },
    body: JSON.stringify({ model: "google/gemini-3.6-flash", messages, tools: TOOLS }),
  });
  if (!res.ok) throw new Error(`AI gateway ${res.status}: ${await res.text()}`);
  return (await res.json()) as {
    choices: {
      message: {
        content: string | null;
        tool_calls?: { id: string; function: { name: string; arguments: string } }[];
      };
    }[];
  };
}

export const RATE_LIMIT_MESSAGE = "You've reached your chat limit for now, try again in a bit.";

/** Max assistant messages per user per hour. */
const CHAT_LIMIT = 20;

export type AssistantResult = {
  reply: string;
  priceData: PriceRow[] | null;
  conversationId: string | null;
  rateLimited: boolean;
  retryAt: string | null;
};

async function consumeChatQuota(
  supabase: DB,
): Promise<{ allowed: boolean; resetAt: string | null }> {
  const { data, error } = await (
    supabase.rpc as unknown as (
      fn: string,
      args: Record<string, unknown>,
    ) => Promise<{
      data: { allowed: boolean; remaining: number; reset_at: string }[] | null;
      error: { message: string } | null;
    }>
  )("consume_rate_limit", {
    _bucket: "ai_assistant",
    _limit: CHAT_LIMIT,
    _window: "1 hour",
  });

  if (error) {
    console.error("[ai-assistant] rate limit check failed", error.message);
    // Fail open so a limiter outage never blocks the product.
    return { allowed: true, resetAt: null };
  }
  const row = data?.[0];
  return { allowed: row?.allowed !== false, resetAt: row?.reset_at ?? null };
}

export async function runAssistant(
  supabase: DB,
  userId: string,
  input: { conversationId: string | null; message: string },
): Promise<AssistantResult> {
  const quota = await consumeChatQuota(supabase);
  if (!quota.allowed) {
    return {
      reply: RATE_LIMIT_MESSAGE,
      priceData: null,
      conversationId: input.conversationId,
      rateLimited: true,
      retryAt: quota.resetAt,
    };
  }

  let conversationId = input.conversationId;

  if (!conversationId) {
    const title = input.message.split(/\s+/).slice(0, 6).join(" ").slice(0, 60) || "New chat";
    const { data, error } = await supabase
      .from("chat_conversations")
      .insert({ user_id: userId, title })
      .select("id")
      .single();
    if (error || !data) throw new Error(error?.message ?? "Could not start conversation");
    conversationId = data.id;
  }

  const { data: history } = await supabase
    .from("chat_messages")
    .select("role, content")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: false })
    .limit(10);

  const messages: ChatMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...[...(history ?? [])].reverse().map((m) => ({
      role: m.role === "assistant" ? ("assistant" as const) : ("user" as const),
      content: m.content,
    })),
    { role: "user", content: input.message },
  ];

  const apiKey = process.env["LOVABLE_API_KEY"];
  let reply = "I'm having trouble connecting right now, please try again in a moment.";
  let priceData: PriceRow[] | null = null;

  try {
    if (!apiKey) throw new Error("Missing LOVABLE_API_KEY");
    let completion = await callGateway(messages, apiKey);
    let choice = completion.choices[0]?.message;

    for (let round = 0; round < 3 && choice?.tool_calls?.length; round += 1) {
      messages.push({
        role: "assistant",
        content: choice.content ?? "",
        tool_calls: choice.tool_calls,
      });
      for (const call of choice.tool_calls) {
        let args: Record<string, unknown> = {};
        try {
          args = JSON.parse(call.function.arguments || "{}") as Record<string, unknown>;
        } catch {
          args = {};
        }
        const { result, priceData: pd } = await runTool(supabase, userId, call.function.name, args);
        if (pd?.length) priceData = pd;
        messages.push({ role: "tool", tool_call_id: call.id, content: JSON.stringify(result) });
      }
      completion = await callGateway(messages, apiKey);
      choice = completion.choices[0]?.message;
    }

    if (choice?.content) reply = choice.content;
  } catch (error) {
    console.error("[ai-assistant]", error);
    priceData = null;
  }

  await supabase.from("chat_messages").insert([
    { conversation_id: conversationId, role: "user", content: input.message },
    { conversation_id: conversationId, role: "assistant", content: reply },
  ]);

  return { reply, priceData, conversationId, rateLimited: false, retryAt: null };
}
