import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Send, Plus, Trash2, Bot, User as UserIcon, Info } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CHAT_HISTORY, QUICK_REPLIES } from "@/lib/mock-data";

export const Route = createFileRoute("/_app/assistant")({
  head: () => ({
    meta: [
      { title: "AI Health Assistant — MedWise AI" },
      { name: "description", content: "Ask the MedWise AI assistant about medicine uses, side effects, interactions and cheaper alternatives." },
      { property: "og:title", content: "AI Health Assistant — MedWise AI" },
      { property: "og:description", content: "Conversational medicine guidance, available 24/7." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AssistantPage,
});

type Msg = { id: number; role: "user" | "bot"; text: string };

const WELCOME: Msg = {
  id: 0,
  role: "bot",
  text: "Hi! I'm your MedWise assistant. Ask me about a medicine's uses, side effects, dosage or cheaper generic options.",
};

function AssistantPage() {
  const [messages, setMessages] = useState<Msg[]>([WELCOME]);
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [activeChat, setActiveChat] = useState(CHAT_HISTORY[0]!.id);

  const send = (text: string) => {
    if (!text.trim()) return;
    const id = Date.now();
    setMessages((m) => [...m, { id, role: "user", text }]);
    setInput("");
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMessages((m) => [
        ...m,
        {
          id: id + 1,
          role: "bot",
          text: `Here's what I found about “${text.trim()}”: this medicine is generally well tolerated. Common side effects include mild nausea and headache. A verified generic with the same salt composition is usually 40-60% cheaper — check the Generic Alternatives page for exact pricing. Always confirm dosage with your doctor.`,
        },
      ]);
    }, 1200);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6">
      <PageHeader title="AI Assistant" description="Medicine questions answered instantly — not a replacement for your doctor." />

      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        {/* History */}
        <aside className="card-surface hidden flex-col p-4 lg:flex">
          <Button
            className="w-full rounded-xl bg-brand-gradient"
            onClick={() => {
              setMessages([WELCOME]);
              toast.info("Started a new chat.");
            }}
          >
            <Plus className="size-4" /> New Chat
          </Button>
          <ScrollArea className="mt-4 h-[480px] pr-2">
            <ul className="space-y-1">
              {CHAT_HISTORY.map((c) => (
                <li key={c.id}>
                  <button
                    onClick={() => setActiveChat(c.id)}
                    className={`w-full rounded-xl px-3 py-2.5 text-left transition-colors ${
                      activeChat === c.id ? "bg-accent text-primary" : "hover:bg-secondary"
                    }`}
                  >
                    <span className="block truncate text-sm font-medium">{c.title}</span>
                    <span className="block text-[11px] text-muted-foreground">{c.time}</span>
                  </button>
                </li>
              ))}
            </ul>
          </ScrollArea>
        </aside>

        {/* Thread */}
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
              onClick={() => {
                setMessages([WELCOME]);
                toast.success("Chat cleared.");
              }}
            >
              <Trash2 className="size-4" /> Clear Chat
            </Button>
          </div>

          <ScrollArea className="flex-1 p-4">
            <div className="space-y-4">
              {messages.map((m) => (
                <div key={m.id} className={`flex gap-3 ${m.role === "user" ? "justify-end" : ""}`}>
                  {m.role === "bot" && (
                    <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-accent text-primary">
                      <Bot className="size-4" />
                    </span>
                  )}
                  <p
                    className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      m.role === "user"
                        ? "bg-primary text-primary-foreground"
                        : "bg-secondary text-secondary-foreground"
                    }`}
                  >
                    {m.text}
                  </p>
                  {m.role === "user" && (
                    <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-secondary">
                      <UserIcon className="size-4" />
                    </span>
                  )}
                </div>
              ))}

              {typing && (
                <div className="flex gap-3">
                  <span className="grid size-8 shrink-0 place-items-center rounded-xl bg-accent text-primary">
                    <Bot className="size-4" />
                  </span>
                  <span className="flex items-center gap-1 rounded-2xl bg-secondary px-4 py-3">
                    {[0, 150, 300].map((d) => (
                      <span key={d} className="size-1.5 animate-bounce rounded-full bg-muted-foreground" style={{ animationDelay: `${d}ms` }} />
                    ))}
                  </span>
                </div>
              )}
            </div>
          </ScrollArea>

          <div className="border-t border-border p-4">
            <div className="mb-3 flex flex-wrap gap-2">
              {QUICK_REPLIES.map((q) => (
                <button
                  key={q}
                  onClick={() => send(q)}
                  className="rounded-full border border-border px-3 py-1.5 text-xs font-medium transition-colors hover:border-primary hover:text-primary"
                >
                  {q}
                </button>
              ))}
            </div>
            <form
              className="flex gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                send(input);
              }}
            >
              <Input value={input} onChange={(e) => setInput(e.target.value)} placeholder="Ask about a medicine…" className="h-11 rounded-xl" />
              <Button type="submit" size="icon" className="size-11 shrink-0 rounded-xl bg-brand-gradient">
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
