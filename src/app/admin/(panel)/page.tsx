import type { Metadata } from "next";
import Link from "next/link";
import { AdminTitle } from "@/components/admin/fields";
import { Panel } from "@/components/ui/Panel";
import { Badge } from "@/components/ui/Badge";
import { requireAdmin } from "@/lib/admin-auth";
import { db } from "@/lib/db";

export const metadata: Metadata = { title: "Dashboard" };

type Module = { label: string; count: number | null; href?: string };

async function counts(): Promise<Module[] | null> {
  if (!db) return null;
  try {
    const [members, announcements, events, guides, codes, rankings, nap, pow, achievements, gallery, links] = await Promise.all([
      db.member.count(),
      db.announcement.count(),
      db.event.count(),
      db.eventGuide.count(),
      db.giftCode.count(),
      db.allianceRanking.count(),
      db.napAlliance.count(),
      db.playerOfWeek.count(),
      db.achievement.count(),
      db.galleryImage.count(),
      db.communityLink.count(),
    ]);
    return [
      { label: "Announcements", count: announcements, href: "/admin/announcements" },
      { label: "Members", count: members, href: "/admin/members" },
      { label: "Events", count: events },
      { label: "Event guides", count: guides },
      { label: "Gift codes", count: codes },
      { label: "Rankings", count: rankings, href: "/admin/rankings" },
      { label: "NAP 7 alliances", count: nap, href: "/admin/nap" },
      { label: "Player of the week", count: pow },
      { label: "Achievements", count: achievements },
      { label: "Gallery images", count: gallery },
      { label: "Community links", count: links },
    ];
  } catch {
    return null;
  }
}

export default async function AdminDashboard() {
  await requireAdmin();
  const modules = await counts();
  return (
    <>
      <AdminTitle title="Dashboard" description="Overview of everything published on the alliance site." />
      {!modules && (
        <Panel className="mb-6 border-danger/40 p-5 text-sm text-danger">
          Database unavailable. Check DATABASE_URL and that Postgres is running.
        </Panel>
      )}
      <Link href="/admin/settings" className="group mb-6 block">
        <Panel bracketed interactive className="p-6">
          <p className="hud text-xs text-accent">Start here</p>
          <p className="mt-1 font-hud text-2xl font-bold text-text">Alliance settings →</p>
          <p className="mt-1 text-sm text-muted">Name, server number, slogan, Discord/Telegram links and headline stats.</p>
        </Panel>
      </Link>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {(modules ?? []).map((m) => {
          const body = (
            <Panel interactive={!!m.href} className="flex items-center justify-between p-5">
              <div>
                <p className="hud text-xs text-muted">{m.label}</p>
                <p className="font-hud text-3xl font-bold text-text">{m.count ?? "—"}</p>
              </div>
              {m.href ? <Badge tone="accent">Manage</Badge> : <Badge>Editor next stage</Badge>}
            </Panel>
          );
          return m.href ? (
            <Link key={m.label} href={m.href}>
              {body}
            </Link>
          ) : (
            <div key={m.label}>{body}</div>
          );
        })}
      </div>
    </>
  );
}
