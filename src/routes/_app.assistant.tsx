import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import {
  Send,
  Plus,
  Trash2,
  Bot,
  User as UserIcon,
  Info,
  MessageSquare,
  AlertCircle,
} from "lucide-react";

import { PageHeader } from "@/components/page-header";
import { EmptyState } from "@/components/empty-state";
import { ListSkeleton } from "@/components/skeletons";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { supabase } from "@/lib/supabase";
import { useAuth } from "@/lib/auth";
import { notify, notifyError } from "@/lib/notify";
import { sanitizeMultiline } from "@/lib/sanitize";
import { track } from "@/lib/analytics";
import { sendAssistantMessage } from "@/lib/assistant.functions";
import { QUICK_REPLIES } from "@/lib/mock-data";

export const Route = createFileRoute("/_app/assistant")({
  head: () => ({
    meta: [
      { title: "AI Health Assistant — MedWise AI" },
      {
        name: "description",
        content:
          "Ask the MedWise AI assistant about medicine prices, cheaper generics and price alerts.",
      },
      { property: "og:title", content: "AI Health Assistant — MedWise AI" },
      {
        property: "og:description",
        content: "Conversational medicine price guidance, available 24/7.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AssistantPage,
});

type PriceRow = { pharmacy_name: string; price: number; stock_status: string };
type Msg = { id: string; role: "user" | "assistant"; text: string; prices?: PriceRow[] };

const WELCOME: Msg = {
  id: "welcome",
  role: "assistant",
  text: "Hi! I'm your MedWise assistant. Ask me to compare a medicine's price across pharmacies, find a cheaper generic, or set a price alert.",
};

const inr = (n: number) => `₹${n.toFixed(2)}`;

function AssistantPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const send = useServerFn(sendAssistantMessage);

  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<Msg[]>([WELCOME]);
  const [input, setInput] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const conversations = useQuery({
    queryKey: ["chat-conversations", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("chat_conversations")
        .select("id, title, created_at")
        .order("created_at", { ascending: false });
      if (error) throw error;
      return data;
    },
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const openConversation = async (id: string) => {
    setConversationId(id);
    const { data, error } = await supabase
      .from("chat_messages")
      .select("id, role, content")
      .eq("conversation_id", id)
      .order("created_at", { ascending: true });
    if (error) {
      notifyError(error, "Could not load that conversation.");
      return;
    }
    setMessages(
      data.length
        ? data.map((m) => ({
            id: m.id,
            role: m.role === "assistant" ? "assistant" : "user",
            text: m.content,
          }))
        : [WELCOME],
    );
  };

  const mutation = useMutation({
    mutationFn: (message: string) => send({ data: { conversationId, message } }),
    onSuccess: (res) => {
      if (res.rateLimited) {
        notify.info(res.reply);
      }
      setConversationId(res.conversationId);
      setMessages((m) => [
        ...m,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          text: res.reply,
          ...(res.priceData?.length ? { prices: res.priceData } : {}),
        },
      ]);
      void queryClient.invalidateQueries({ queryKey: ["chat-conversations"] });
    },
    onError: (error) =>
      notifyError(error, "The assistant is unavailable right now. Please try again."),
  });

  const submit = (text: string) => {
    const value = sanitizeMultiline(text, 2000);
    if (!value || mutation.isPending) return;
    setMessages((m) => [...m, { id: `u-${Date.now()}`, role: "user", text: value }]);
    setInput("");
    track("chatbot_message_sent", { length: value.length });
    mutation.mutate(value);
  };

  const startNewChat = () => {
    setConversationId(null);
    setMessages([WELCOME]);
    notify.info("Started a new chat.");
  };

  const deleteConversation = async (id: string) => {
    const { error } = await supabase.from("chat_conversations").delete().eq("id", id);
    if (error) {
      notifyError(error, "Could not delete that conversation.");
      return;
    }
    if (conversationId === id) startNewChat();
    notify.success("Conversation deleted.");
    void queryClient.invalidateQueries({ queryKey: ["chat-conversations"] });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader
        title="AI Assistant"
        description="Medicine price questions answered instantly — not a replacement for your doctor."
      />

      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="card-surface hidden flex-col p-4 lg:flex">
          <Button className="w-full rounded-xl bg-brand-gradient" onClick={startNewChat}>
            <Plus className="size-4" /> New Chat
          </Button>
          <ScrollArea className="mt-4 h-[480px] pr-2">
            {conversations.isLoading ? (
              <ListSkeleton rows={4} />
            ) : conversations.isError ? (
              <div className="rounded-xl border border-border p-4 text-center">
                <AlertCircle className="mx-auto size-5 text-destructive" />
                <p className="mt-2 text-xs text-muted-foreground">Couldn't load your chats.</p>
                <Button
                  size="sm"
                  variant="outline"
                  className="mt-3 rounded-xl"
                  onClick={() => void conversations.refetch()}
                >
                  Retry
                </Button>
              </div>
            ) : !conversations.data?.length ? (
              <EmptyState
                icon={MessageSquare}
                title="Start a new conversation"
                description="Your chats with the MedWise assistant will show up here."
                actionLabel="New Chat"
                onAction={startNewChat}
                className="border-0"
              />
            ) : (
              <ul className="space-y-1">
                {conversations.data.map((c) => (
                  <li key={c.id} className="group flex items-center gap-1">
                    <button
                      onClick={() => void openConversation(c.id)}
                      className={`min-w-0 flex-1 rounded-xl px-3 py-2.5 text-left transition-colors ${
                        conversationId === c.id ? "bg-accent text-primary" : "hover:bg-secondary"
                      }`}
                    >
                      <span className="block truncate text-sm font-medium">
                        {c.title ?? "Untitled chat"}
                      </span>
                      <span className="block text-[11px] text-muted-foreground">
                        {new Date(c.created_at).toLocaleDateString()}
                      </span>
                    </button>
                    <button
                      aria-label="Delete conversation"
                      onClick={() => void deleteConversation(c.id)}
                      className="rounded-lg p-2 text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </ScrollArea>
        </aside>

        <section className="card-surface flex h-[640px] flex-col overflow-hidden">
          <div className="flex items-center justify-between gap-3 border-b border-border p-4">
            <div className="flex min-w-0 items-center gap-2.5">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-brand-gradient text-primary-foreground">
                <Bot className="size-5" />
              </span>
              <span className="min-w-0">
                <span className="block truncate text-sm font-bold">MedWise Assistant</span>
                <span className="block text-[11px] text-success">Online</span>
              </span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              className="shrink-0 rounded-xl text-destructive hover:text-destructive"
              onClick={startNewChat}
            >
              <Trash2 className="size-4" /> Clear Chat
            </Button>
          </div>

          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {messages.map((m) => (
                <div key={m.id} className={`flex gap-3 ${m.role === "user" ? "justify-end" : ""}`}>
                  {m.role === "assistant" && (
                    <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-accent text-primary">
                      <Bot className="size-4" />
                    </span>
                  )}
                  <div className="max-w-[80%] space-y-2">
                    <p
                      className={`whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                        m.role === "user"
                          ? "bg-primary text-primary-foreground"
                          : "bg-secondary text-secondary-foreground"
                      }`}
                    >
                      {m.text}
                    </p>
                    {m.prices?.length ? (
                      <ul className="space-y-1.5 rounded-2xl border border-border p-3">
                        {m.prices.map((p) => (
                          <li
                            key={p.pharmacy_name}
                            className="flex items-center justify-between gap-3 text-xs"
                          >
                            <span className="truncate font-medium">{p.pharmacy_name}</span>
                            <span className="flex items-center gap-2">
                              <span className="text-muted-foreground">
                                {p.stock_status.replace("_", " ")}
                              </span>
                              <span className="font-bold text-primary">{inr(p.price)}</span>
                            </span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </div>
                  {m.role === "user" && (
                    <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-secondary">
                      <UserIcon className="size-4" />
                    </span>
                  )}
                </div>
              ))}

              {mutation.isPending && (
                <div className="flex gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-accent text-primary">
                    <Bot className="size-4" />
                  </span>
                  <span className="flex items-center gap-1 rounded-2xl bg-secondary px-4 py-3">
                    {[0, 150, 300].map((d) => (
                      <span
                        key={d}
                        className="size-1.5 animate-bounce rounded-full bg-muted-foreground"
                        style={{ animationDelay: `${d}ms` }}
                      />
                    ))}
                  </span>
                </div>
              )}
              <div ref={bottomRef} />
            </div>
          </ScrollArea>

          <div className="border-t border-border p-4">
            <div className="mb-3 flex flex-wrap gap-2">
              {QUICK_REPLIES.map((q) => (
                <button
                  key={q}
                  onClick={() => submit(q)}
                  disabled={mutation.isPending}
                  className="rounded-full border border-border px-3 py-1.5 text-xs font-medium transition-colors hover:border-primary hover:text-primary disabled:opacity-50"
                >
                  {q}
                </button>
              ))}
            </div>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                submit(input);
              }}
            >
              <Input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                aria-label="Message the MedWise assistant"
                placeholder="Ask about a medicine…"
                className="h-11 rounded-xl"
              />
              <Button
                type="submit"
                size="icon"
                aria-label="Send message"
                disabled={mutation.isPending}
                className="size-11 shrink-0 rounded-xl bg-brand-gradient"
              >
                <Send className="size-4" />
              </Button>
            </form>
            <p className="mt-2 flex items-center gap-1.5 text-[11px] text-muted-foreground">
              <Info className="size-3.5" /> Not a substitute for professional medical advice.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
}
