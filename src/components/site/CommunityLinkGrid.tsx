import { ExternalLink } from "lucide-react";
import { Panel } from "@/components/ui/Panel";
import { EmptyState } from "@/components/ui/EmptyState";
import type { CommunityLinkDTO, Settings } from "@/lib/content";
import { PlatformIcon } from "./PlatformIcon";

/**
 * Community link cards. Discord/Telegram from settings come first, followed by
 * any extra links managed in admin (duplicates of those URLs are skipped).
 */
export function communityLinks(settings: Settings, links: CommunityLinkDTO[]): CommunityLinkDTO[] {
  const primary: CommunityLinkDTO[] = [];
  if (settings.discordUrl)
    primary.push({ id: "settings-discord", label: "Discord", url: settings.discordUrl, platform: "DISCORD", description: "Main alliance server: rallies, alerts and voice comms." });
  if (settings.telegramUrl)
    primary.push({ id: "settings-telegram", label: "Telegram", url: settings.telegramUrl, platform: "TELEGRAM", description: "Fast announcements and mobile notifications." });
  const seen = new Set(primary.map((l) => l.url));
  return [...primary, ...links.filter((l) => !seen.has(l.url))];
}

export function CommunityLinkGrid({ settings, links }: { settings: Settings; links: CommunityLinkDTO[] }) {
  const all = communityLinks(settings, links);
  if (!all.length) {
    // Phones show only configured channels, so the placeholder is desktop-only.
    return (
      <div className="max-lg:hidden">
        <EmptyState title="Channels coming soon" message="Discord, Telegram and other community links will appear here once configured." />
      </div>
    );
  }

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
      {all.map((l) => (
        <a key={l.id} href={l.url} target="_blank" rel="noopener noreferrer" className="group block">
          <Panel interactive className="flex h-full items-start gap-3 p-4 lg:gap-4 lg:p-5">
            <span className="grid size-12 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent transition-colors group-hover:bg-accent group-hover:text-[#001314]">
              <PlatformIcon platform={l.platform} />
            </span>
            <span className="min-w-0 flex-1">
              <span className="flex items-center gap-2 font-display text-lg font-bold text-text">
                {l.label}
                <ExternalLink className="size-3.5 text-dim transition-colors group-hover:text-accent" />
              </span>
              {l.description && <span className="mt-1 block text-sm leading-relaxed text-muted">{l.description}</span>}
            </span>
          </Panel>
        </a>
      ))}
    </div>
  );
}
