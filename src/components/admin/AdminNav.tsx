"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BookOpen, CalendarDays, ChartColumn, Gift, Handshake, LayoutDashboard, Megaphone, Settings, Upload, Users } from "lucide-react";
import { cn } from "@/components/ui/cn";

const ITEMS = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/settings", label: "Alliance settings", icon: Settings },
  { href: "/admin/members", label: "Members", icon: Users },
  { href: "/admin/import", label: "Import", icon: Upload },
  { href: "/admin/rankings", label: "Rankings", icon: ChartColumn },
  { href: "/admin/nap", label: "NAP 7", icon: Handshake },
  { href: "/admin/gift-codes", label: "Gift codes", icon: Gift },
  { href: "/admin/guides", label: "Event guides", icon: BookOpen },
  { href: "/admin/events", label: "Calendar", icon: CalendarDays },
  { href: "/admin/announcements", label: "Announcements", icon: Megaphone },
];

export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Admin" className="flex gap-1 overflow-x-auto lg:flex-col">
      {ITEMS.map(({ href, label, icon: Icon }) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={cn(
              "hud flex shrink-0 items-center gap-3 px-3 py-2.5 text-xs transition-colors",
              active ? "bg-accent/10 text-accent" : "text-muted hover:bg-metal hover:text-text",
            )}
          >
            <Icon className="size-4" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
