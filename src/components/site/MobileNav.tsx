"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronRight, Ellipsis, Globe } from "lucide-react";
import { BOTTOM_NAV, MOBILE_MORE, isActivePath } from "@/lib/site";
import { cn } from "@/components/ui/cn";
import { Sheet } from "@/components/ui/Sheet";
import { DiscordIcon, TelegramIcon } from "./icons";
import { useLang } from "./LangScope";

/**
 * Fixed bottom navigation for phones and tablets (hidden from 1024px, where the desktop header
 * nav takes over). Four destinations plus More, which opens a sheet with the rest of the site.
 */
export function MobileNav({ hidden = [], discordUrl, telegramUrl }: { hidden?: string[]; discordUrl: string | null; telegramUrl: string | null }) {
  const pathname = usePathname();
  const { lang, setLang } = useLang();
  const ar = lang === "ar";
  const [more, setMore] = useState(false);
  const items = MOBILE_MORE.filter((i) => !hidden.includes(i.href));
  const moreActive = more || MOBILE_MORE.some((i) => isActivePath(pathname, i.href));

  // Close the sheet on navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMore(false);
  }

  const socials = [discordUrl && { href: discordUrl, label: "Discord", Icon: DiscordIcon }, telegramUrl && { href: telegramUrl, label: "Telegram", Icon: TelegramIcon }].filter(Boolean) as { href: string; label: string; Icon: typeof DiscordIcon }[];

  const tab = (on: boolean) =>
    cn(
      "press relative flex h-[66px] min-w-0 flex-1 flex-col items-center justify-center gap-[5px] text-[11px] font-bold transition-colors duration-200",
      on ? "bg-[linear-gradient(rgb(24_237_218/0.08),transparent)] text-accent" : "text-[#9bb0bc] active:text-text",
    );
  const bar = <span aria-hidden className="absolute top-0 h-[3px] w-[35px] rounded-b-[5px] bg-accent shadow-[0_0_14px_var(--color-accent)]" />;

  return (
    <>
      <nav aria-label={ar ? "التنقل الرئيسي" : "Primary"} dir={ar ? "rtl" : "ltr"} className="fixed inset-x-0 bottom-0 z-40 border-t border-[#25404b] bg-[#06141e]/[0.94] pb-[env(safe-area-inset-bottom)] backdrop-blur-lg backdrop-saturate-150 lg:hidden">
        <ul className="mx-auto flex max-w-[640px] px-1.5">
          {BOTTOM_NAV.map((item) => {
            const on = !more && isActivePath(pathname, item.href);
            const Icon = item.icon;
            return (
              <li key={item.href} className="flex min-w-0 flex-1">
                <Link href={item.href} aria-current={on ? "page" : undefined} className={tab(on)}>
                  {on && bar}
                  <Icon className="size-[22px]" strokeWidth={1.9} aria-hidden />
                  <span className="max-w-full truncate px-0.5">{ar ? item.ar : item.label}</span>
                </Link>
              </li>
            );
          })}
          <li className="flex min-w-0 flex-1">
            <button type="button" aria-haspopup="dialog" aria-expanded={more} onClick={() => setMore(true)} className={tab(moreActive)}>
              {moreActive && bar}
              <Ellipsis className="size-[22px]" strokeWidth={1.9} aria-hidden />
              <span>{ar ? "المزيد" : "More"}</span>
            </button>
          </li>
        </ul>
      </nav>

      <Sheet open={more} onClose={() => setMore(false)} title={ar ? "المزيد" : "More"} modalOnDesktop={false}>
        <ul className="grid gap-2">
          {items.map((item) => {
            const Icon = item.icon;
            const on = isActivePath(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={on ? "page" : undefined}
                  onClick={() => setMore(false)}
                  className={cn("press flex min-h-14 items-center gap-3 rounded-xl border px-3 py-2", on ? "border-accent/40 bg-accent/[0.08]" : "border-[#1a323f] bg-[#0d202b]")}
                >
                  <span className={cn("grid size-9 shrink-0 place-items-center rounded-lg", on ? "bg-accent/15 text-accent" : "bg-bg/70 text-accent")}>
                    <Icon className="size-[18px]" strokeWidth={1.9} aria-hidden />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={cn("block text-[0.95rem] font-bold", on ? "text-accent" : "text-white")}>{ar ? item.ar : item.label}</span>
                    {item.hint && <span className="block truncate text-xs text-[#a6b9c5]">{ar ? item.hintAr : item.hint}</span>}
                  </span>
                  <ChevronRight className="size-4 shrink-0 text-dim rtl:rotate-180" aria-hidden />
                </Link>
              </li>
            );
          })}
        </ul>

        {socials.length > 0 && (
          <div className={cn("mt-3 grid gap-2", socials.length > 1 && "grid-cols-2")}>
            {socials.map(({ href, label, Icon }) => (
              <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="press inline-flex h-12 items-center justify-center gap-2 rounded-xl border border-[#1a323f] bg-[#0d202b] font-bold text-text">
                <Icon className="size-5" /> {label}
              </a>
            ))}
          </div>
        )}

        <div className="mt-4">
          <p className="mb-2 flex items-center gap-2 text-xs font-bold text-[#a6b9c5]">
            <Globe className="size-4 text-accent" aria-hidden /> {ar ? "اللغة" : "Language"}
          </p>
          <div role="group" aria-label={ar ? "اللغة" : "Language"} className="grid grid-cols-2 gap-1 rounded-xl border border-[#1a323f] bg-bg/70 p-1">
            {(
              [
                ["en", "English", "ltr"],
                ["ar", "العربية", "rtl"],
              ] as const
            ).map(([id, label, dir]) => (
              <button key={id} type="button" lang={id} dir={dir} aria-pressed={lang === id} onClick={() => setLang(id)} className={cn("press h-11 rounded-lg font-bold", lang === id ? "bg-accent text-[#001314]" : "text-muted")}>
                {label}
              </button>
            ))}
          </div>
        </div>
      </Sheet>
    </>
  );
}
