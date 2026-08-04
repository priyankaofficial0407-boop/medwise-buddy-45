import { Link, useRouterState } from "@tanstack/react-router";
import { LayoutDashboard, Search, Scale, Bot, BellRing } from "lucide-react";

const ITEMS = [
  { title: "Home", url: "/dashboard", icon: LayoutDashboard },
  { title: "Search", url: "/search", icon: Search },
  { title: "Compare", url: "/compare", icon: Scale },
  { title: "Assistant", url: "/assistant", icon: Bot },
  { title: "Reminders", url: "/reminders", icon: BellRing },
] as const;

export function MobileNav() {
  const pathname = useRouterState({ select: (r) => r.location.pathname });

  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 backdrop-blur md:hidden">
      <ul className="grid grid-cols-5">
        {ITEMS.map((item) => {
          const active = pathname === item.url;
          return (
            <li key={item.url}>
              <Link
                to={item.url}
                className={`flex flex-col items-center gap-1 py-2.5 text-[11px] font-medium transition-colors ${
                  active ? "text-primary" : "text-muted-foreground"
                }`}
              >
                <item.icon className="size-5" />
                {item.title}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
