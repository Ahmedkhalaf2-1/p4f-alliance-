"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Calculator, Check, ChevronDown, Globe } from "lucide-react";
import { MAIN_NAV, MORE_NAV, type NavItem } from "@/lib/site";
import { cn } from "@/components/ui/cn";
import { DiscordIcon, TelegramIcon } from "./icons";
import { useLang, type Lang } from "./LangScope";

type Props = {
  tag: string;
  discordUrl: string | null;
  telegramUrl: string | null;
  logo: React.ReactNode;
};

const LANGS: { id: Lang; short: string; label: string; sub: string }[] = [
  { id: "en", short: "EN", label: "English", sub: "Left to right" },
  { id: "ar", short: "AR", label: "العربية", sub: "من اليمين لليسار" },
];

function isActive(pathname: string, href: string) {
  return href === "/"
    ? pathname === "/"
    : pathname === href || pathname.startsWith(`${href}/`);
}

/** Closes a dropdown on outside click or Escape (focus returns to the trigger). */
function useDismiss(open: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) =>
      !ref.current?.contains(e.target as Node) && close();
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      close();
      ref.current?.querySelector<HTMLButtonElement>("button")?.focus();
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, close]);
  return ref;
}

/** Arrow-key movement between menu items. */
function menuKeys(e: React.KeyboardEvent<HTMLElement>) {
  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(e.key)) return;
  e.preventDefault();
  const items = [
    ...e.currentTarget.querySelectorAll<HTMLElement>("[role^=menuitem]"),
  ];
  const i = items.indexOf(document.activeElement as HTMLElement);
  const n =
    e.key === "Home"
      ? 0
      : e.key === "End"
        ? items.length - 1
        : (i + (e.key === "ArrowDown" ? 1 : -1) + items.length) % items.length;
  items[n]?.focus();
}

const Label = ({ item, lang }: { item: NavItem; lang: Lang }) => (
  <>{lang === "ar" ? item.ar : item.label}</>
);

const DROP = {
  initial: { opacity: 0, y: -6, scale: 0.98 },
  animate: { opacity: 1, y: 0, scale: 1 },
  exit: { opacity: 0, y: -4, scale: 0.98 },
  transition: { duration: 0.18, ease: [0.2, 0.7, 0.2, 1] as const },
};

export function SiteHeader({ tag, discordUrl, telegramUrl, logo }: Props) {
  const pathname = usePathname();
  const { lang, setLang } = useLang();
  const reduce = useReducedMotion();
  const [more, setMore] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const moreRef = useDismiss(more, () => setMore(false));
  const langRef = useDismiss(langOpen, () => setLangOpen(false));
  const moreActive = MORE_NAV.some((i) => isActive(pathname, i.href));
  const rtl = lang === "ar";

  // Close menus on navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setMore(false);
  }
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const current = LANGS.find((l) => l.id === lang)!;
  const socials = [
    discordUrl && { href: discordUrl, label: "Discord", icon: DiscordIcon },
    telegramUrl && { href: telegramUrl, label: "Telegram", icon: TelegramIcon },
  ].filter(Boolean) as {
    href: string;
    label: string;
    icon: typeof DiscordIcon;
  }[];

  const link =
    "relative flex h-[72px] items-center gap-1.5 px-3 font-display text-[1rem] font-bold transition-colors duration-200 xl:px-4";

  return (
    <>
      <header
        className={cn(
          "sticky top-0 z-50 border-b transition-[background-color,border-color,backdrop-filter] duration-300",
          scrolled
            ? "border-metal/80 bg-nav/80 backdrop-blur-xl backdrop-saturate-150"
            : "border-metal/50 bg-nav",
        )}
      >
        <div className="mx-auto flex h-14 max-w-[1560px] items-center gap-3 ps-4 pe-2.5 sm:ps-6 sm:pe-4 lg:h-[72px] lg:px-9">
          <Link
            href="/"
            className="group flex shrink-0 items-center gap-2 rounded-lg"
            aria-label={`${tag} home`}
          >
            <span className="block size-10 transition-transform duration-300 group-hover:-rotate-3 group-hover:scale-105 lg:size-11">
              {logo}
            </span>
            <span className="esports text-[1.9rem] text-text lg:text-[2.15rem]">
              {tag}
            </span>
          </Link>

          <nav aria-label="Main" className="mx-auto hidden lg:block">
            <ul className="flex items-center xl:gap-1">
              {MAIN_NAV.map((item) => {
                const active = isActive(pathname, item.href);
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        link,
                        "group rounded-md",
                        active
                          ? "text-accent"
                          : "text-text/90 hover:text-accent",
                      )}
                    >
                      <Label item={item} lang={lang} />
                      <span
                        aria-hidden
                        className={cn(
                          "absolute inset-x-3 bottom-3.5 h-[3px] rounded-full bg-accent shadow-[0_0_12px_rgb(0_229_212/0.6)] transition-transform duration-300 xl:inset-x-4",
                          active
                            ? "scale-x-100"
                            : "scale-x-0 group-hover:scale-x-50",
                        )}
                      />
                    </Link>
                  </li>
                );
              })}
              <li>
                <div ref={moreRef} className="relative">
                  <button
                    type="button"
                    aria-expanded={more}
                    aria-haspopup="menu"
                    onClick={() => setMore((v) => !v)}
                    onKeyDown={(e) => {
                      if (e.key === "ArrowDown") {
                        e.preventDefault();
                        setMore(true);
                        setTimeout(
                          () =>
                            moreRef.current
                              ?.querySelector<HTMLElement>("[role=menuitem]")
                              ?.focus(),
                          30,
                        );
                      }
                    }}
                    className={cn(
                      link,
                      "rounded-md",
                      moreActive || more
                        ? "text-accent"
                        : "text-text/90 hover:text-accent",
                    )}
                  >
                    {rtl ? "المزيد" : "More"}{" "}
                    <ChevronDown
                      className={cn(
                        "size-4 transition-transform duration-200",
                        more && "rotate-180",
                      )}
                    />
                    {moreActive && (
                      <span
                        aria-hidden
                        className="absolute inset-x-3 bottom-3.5 h-[3px] rounded-full bg-accent xl:inset-x-4"
                      />
                    )}
                  </button>
                  <AnimatePresence>
                    {more && (
                      <motion.div
                        {...(reduce ? {} : DROP)}
                        dir={rtl ? "rtl" : "ltr"}
                        className="absolute top-[62px] left-1/2 w-[340px] -translate-x-1/2 origin-top rounded-xl border border-metal bg-surface/95 p-2 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl"
                      >
                        <ul
                          role="menu"
                          aria-label="More"
                          onKeyDown={menuKeys}
                          className="grid gap-0.5"
                        >
                          {MORE_NAV.map((item) => {
                            const Icon = item.icon;
                            const on = isActive(pathname, item.href);
                            return (
                              <li key={item.href} role="none">
                                <Link
                                  role="menuitem"
                                  href={item.href}
                                  className={cn(
                                    "group flex items-center gap-3 rounded-lg px-2.5 py-2 transition-colors duration-150 focus-visible:outline-offset-0",
                                    on
                                      ? "bg-accent/10"
                                      : "hover:bg-white/[0.04] focus-visible:bg-white/[0.04]",
                                  )}
                                >
                                  <span
                                    className={cn(
                                      "grid size-9 shrink-0 place-items-center rounded-lg ring-1 ring-inset transition-colors",
                                      on
                                        ? "bg-accent/15 text-accent ring-accent/30"
                                        : "bg-bg/70 text-muted ring-metal group-hover:text-accent",
                                    )}
                                  >
                                    <Icon
                                      className="size-[18px]"
                                      strokeWidth={1.8}
                                    />
                                  </span>
                                  <span className="min-w-0">
                                    <span
                                      className={cn(
                                        "block font-display text-[0.95rem] font-bold",
                                        on ? "text-accent" : "text-text",
                                      )}
                                    >
                                      <Label item={item} lang={lang} />
                                    </span>
                                    {item.hint && (
                                      <span className="block truncate text-xs text-dim">
                                        {rtl ? item.hintAr : item.hint}
                                      </span>
                                    )}
                                  </span>
                                </Link>
                              </li>
                            );
                          })}
                        </ul>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </li>
            </ul>
          </nav>

          <div className="ms-auto flex items-center gap-0.5 lg:ms-0 lg:gap-2">
            {/* Mobile: direct Tools shortcut (the rest of the site lives in the bottom nav and More sheet). */}
            <Link
              href="/tools"
              aria-current={isActive(pathname, "/tools") ? "page" : undefined}
              className={cn("press flex h-11 items-center gap-1.5 rounded-lg px-2.5 text-[0.8rem] font-bold lg:hidden", isActive(pathname, "/tools") ? "text-accent" : "text-text")}
            >
              <Calculator className="size-[19px] text-accent" strokeWidth={1.9} aria-hidden />
              {rtl ? "الأدوات" : "Tools"}
            </Link>
            <div ref={langRef} className="relative">
              <button
                type="button"
                aria-expanded={langOpen}
                aria-haspopup="menu"
                aria-label={`Language: ${current.label}`}
                onClick={() => setLangOpen((v) => !v)}
                className={cn(
                  "press flex h-11 items-center gap-1 rounded-lg px-2 font-display text-[0.8rem] font-bold ring-inset transition-colors lg:h-10 lg:gap-1.5 lg:px-2.5 lg:text-sm lg:ring-1",
                  langOpen
                    ? "bg-accent/10 text-accent ring-accent/40"
                    : "text-text ring-metal hover:text-accent hover:ring-accent/40",
                )}
              >
                <Globe className="size-[18px] max-lg:text-accent" strokeWidth={1.75} />{" "}
                {current.short}{" "}
                <ChevronDown
                  className={cn(
                    "size-3.5 transition-transform duration-200 max-lg:hidden",
                    langOpen && "rotate-180",
                  )}
                />
              </button>
              <AnimatePresence>
                {langOpen && (
                  <motion.ul
                    {...(reduce ? {} : DROP)}
                    role="menu"
                    aria-label="Language"
                    onKeyDown={menuKeys}
                    className="absolute end-0 top-12 w-52 origin-top rounded-xl border border-metal bg-surface/95 p-1.5 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.9)] backdrop-blur-xl"
                  >
                    {LANGS.map((l) => (
                      <li key={l.id} role="none">
                        <button
                          role="menuitemradio"
                          aria-checked={lang === l.id}
                          lang={l.id}
                          dir={l.id === "ar" ? "rtl" : "ltr"}
                          onClick={() => {
                            setLang(l.id);
                            setLangOpen(false);
                          }}
                          className={cn(
                            "flex w-full items-center gap-3 rounded-lg px-3 py-2 text-start transition-colors",
                            lang === l.id
                              ? "bg-accent/10"
                              : "hover:bg-white/[0.04]",
                          )}
                        >
                          <span
                            className={cn(
                              "grid size-8 place-items-center rounded-md font-display text-xs font-extrabold",
                              lang === l.id
                                ? "bg-accent text-[#001314]"
                                : "bg-bg text-muted",
                            )}
                          >
                            {l.short}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span
                              className={cn(
                                "block font-semibold",
                                lang === l.id ? "text-accent" : "text-text",
                              )}
                            >
                              {l.label}
                            </span>
                            <span className="block text-xs text-dim">
                              {l.sub}
                            </span>
                          </span>
                          {lang === l.id && (
                            <Check className="size-4 text-accent" />
                          )}
                        </button>
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>

            {socials.length > 0 && (
              <div className="hidden items-center gap-1 lg:flex">
                <span aria-hidden className="mx-1.5 h-7 w-px bg-metal-2" />
                {socials.map((s) => (
                  <a
                    key={s.label}
                    href={s.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={s.label}
                    title={s.label}
                    className="press grid size-10 place-items-center rounded-lg text-muted transition-colors hover:bg-accent/10 hover:text-accent"
                  >
                    <s.icon className="size-5" />
                  </a>
                ))}
              </div>
            )}

          </div>
        </div>
      </header>

    </>
  );
}
