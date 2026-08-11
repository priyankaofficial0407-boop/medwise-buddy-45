import { Link, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  Search,
  User,
  Settings,
  LogOut,
  TrendingDown,
  BellRing,
  Sparkles,
} from "lucide-react";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

import { SidebarTrigger } from "@/components/ui/sidebar";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/lib/auth";
import { ThemeToggle } from "@/components/theme-toggle";
import { notificationsQuery, profileQuery } from "@/lib/api";
import { supabase } from "@/lib/supabase";
import { EmptyState } from "@/components/empty-state";
import { notifyError } from "@/lib/notify";

const TYPE_ICON: Record<string, { icon: typeof TrendingDown; tone: string }> = {
  price_drop: { icon: TrendingDown, tone: "text-success" },
  reminder: { icon: BellRing, tone: "text-warning" },
  ai_suggestion: { icon: Sparkles, tone: "text-primary" },
};

function initialsOf(name: string) {
  return name
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function TopBar({ onLogout }: { onLogout: () => void }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const { data: profile } = useQuery(profileQuery(user?.id));
  const { data: notifications = [] } = useQuery(notificationsQuery(user?.id));
  const unread = notifications.filter((n) => !n.is_read).length;
  const displayName = profile?.full_name ?? user?.email?.split("@")[0] ?? "MedWise user";

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-card/85 px-4 backdrop-blur">
      <SidebarTrigger className="shrink-0" />

      <form
        className="relative min-w-0 flex-1 max-w-xl"
        onSubmit={(e) => {
          e.preventDefault();
          navigate({ to: "/search", search: { q: query || undefined } });
        }}
      >
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search medicines, salts or pharmacies"
          placeholder="Search medicines, salts or pharmacies…"
          className="h-10 rounded-xl border-border bg-secondary/60 pl-9"
        />
      </form>

      <div className="ml-auto flex shrink-0 items-center gap-1.5">
        <ThemeToggle />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Notifications"
              className="relative rounded-xl"
            >
              <Bell className="size-5" />
              {unread > 0 && (
                <span className="absolute right-1.5 top-1.5 size-2 rounded-full bg-destructive" />
              )}
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-80 rounded-2xl p-2">
            <DropdownMenuLabel className="flex items-center justify-between">
              Notifications
              <Badge variant="secondary" className="rounded-full">
                {unread} new
              </Badge>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            {notifications.length === 0 ? (
              <EmptyState icon={Bell} title="You're all caught up!" className="border-0 p-6" />
            ) : (
              notifications.map((n) => {
                const meta = TYPE_ICON[n.type] ?? TYPE_ICON["ai_suggestion"]!;
                const Icon = meta.icon;
                return (
                  <DropdownMenuItem
                    key={n.id}
                    className="items-start gap-3 rounded-xl py-2.5"
                    onSelect={async () => {
                      if (n.is_read) return;
                      const { error } = await supabase
                        .from("notifications")
                        .update({ is_read: true })
                        .eq("id", n.id);
                      if (error) {
                        notifyError(error);
                        return;
                      }
                      queryClient.invalidateQueries({ queryKey: ["notifications"] });
                    }}
                  >
                    <Icon className={`mt-0.5 size-4 shrink-0 ${meta.tone}`} />
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold">{n.message}</span>
                      <span className="mt-0.5 block text-[11px] text-muted-foreground">
                        {new Date(n.created_at).toLocaleString("en-IN", {
                          dateStyle: "medium",
                          timeStyle: "short",
                        })}
                      </span>
                    </span>
                  </DropdownMenuItem>
                );
              })
            )}
          </DropdownMenuContent>
        </DropdownMenu>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-2 rounded-xl p-1 transition-colors hover:bg-accent">
              <Avatar className="size-8">
                <AvatarFallback className="bg-brand-gradient text-xs font-bold text-primary-foreground">
                  {initialsOf(displayName)}
                </AvatarFallback>
              </Avatar>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-56 rounded-2xl">
            <DropdownMenuLabel className="min-w-0">
              <span className="block truncate text-sm font-semibold">{displayName}</span>

              <span className="block truncate text-xs font-normal text-muted-foreground">
                {user?.email}
              </span>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem asChild>
              <Link to="/profile">
                <User className="size-4" /> Profile
              </Link>
            </DropdownMenuItem>
            <DropdownMenuItem asChild>
              <Link to="/settings">
                <Settings className="size-4" /> Settings
              </Link>
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem
              onSelect={onLogout}
              className="text-destructive focus:text-destructive"
            >
              <LogOut className="size-4" /> Logout
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </header>
  );
}
