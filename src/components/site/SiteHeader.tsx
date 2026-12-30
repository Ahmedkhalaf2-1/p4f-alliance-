"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Check, ChevronDown, Globe, Menu, X } from "lucide-react";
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
  const [menu, setMenu] = useState(false);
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
    setMenu(false);
    setMore(false);
  }
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  // Lock page scroll and close on Escape while the drawer is open.
  useEffect(() => {
    if (!menu) return;
    document.documentElement.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(false);
    document.addEventListener("keydown", onKey);
    return () => {
      document.documentElement.style.overflow = "";
      document.removeEventListener("keydown", onKey);
    };
  }, [menu]);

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
        <div className="mx-auto flex h-16 max-w-[1560px] items-center gap-3 px-4 sm:px-6 lg:h-[72px] lg:px-9">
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

          <div className="ms-auto flex items-center gap-1.5 lg:ms-0 lg:gap-2">
            <div ref={langRef} className="relative hidden sm:block">
              <button
                type="button"
                aria-expanded={langOpen}
                aria-haspopup="menu"
                aria-label={`Language: ${current.label}`}
                onClick={() => setLangOpen((v) => !v)}
                className={cn(
                  "press flex h-10 items-center gap-1.5 rounded-lg px-2.5 font-display text-sm font-bold ring-1 ring-inset transition-colors",
                  langOpen
                    ? "bg-accent/10 text-accent ring-accent/40"
                    : "text-text ring-metal hover:text-accent hover:ring-accent/40",
                )}
              >
                <Globe className="size-[18px]" strokeWidth={1.75} />{" "}
                {current.short}{" "}
                <ChevronDown
                  className={cn(
                    "size-3.5 transition-transform duration-200",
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

            <button
              type="button"
              onClick={() => setMenu(true)}
              aria-expanded={menu}
              aria-controls="mobile-menu"
              aria-label="Open menu"
              className="press grid size-11 place-items-center rounded-lg border border-metal text-text transition-colors hover:border-accent/50 hover:text-accent lg:hidden"
            >
              <Menu className="size-5" />
            </button>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menu && (
          <div
            className="fixed inset-0 z-[70] lg:hidden"
            dir={rtl ? "rtl" : "ltr"}
          >
            <motion.button
              type="button"
              aria-label="Close menu"
              tabIndex={-1}
              onClick={() => setMenu(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-[2px]"
            />
            <motion.nav
              id="mobile-menu"
              aria-label="Mobile"
              initial={reduce ? { opacity: 0 } : { x: rtl ? "-100%" : "100%" }}
              animate={reduce ? { opacity: 1 } : { x: 0 }}
              exit={reduce ? { opacity: 0 } : { x: rtl ? "-100%" : "100%" }}
              transition={{ duration: 0.28, ease: [0.2, 0.7, 0.2, 1] }}
              className="absolute inset-y-0 end-0 flex w-[min(88vw,380px)] flex-col border-s border-metal bg-[radial-gradient(120%_50%_at_100%_0%,rgb(0_229_212/0.12),transparent_60%),linear-gradient(180deg,var(--color-bg-2),var(--color-bg))] shadow-[-30px_0_60px_-30px_rgba(0,0,0,0.9)]"
            >
              <div className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-metal/70 px-4">
                <Link
                  href="/"
                  onClick={() => setMenu(false)}
                  className="flex items-center gap-2"
                >
                  <span className="block size-9">{logo}</span>
                  <span className="esports text-[1.7rem] text-text">{tag}</span>
                </Link>
                <button
                  type="button"
                  autoFocus
                  onClick={() => setMenu(false)}
                  aria-label="Close menu"
                  className="press grid size-11 place-items-center rounded-lg border border-metal text-text hover:border-accent/50 hover:text-accent"
                >
                  <X className="size-5" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto overscroll-contain px-3 py-4">
                <ul className="grid gap-1">
                  {[...MAIN_NAV, ...MORE_NAV].map((item, i) => {
                    const active = isActive(pathname, item.href);
                    const Icon = item.icon;
                    return (
                      <motion.li
                        key={item.href}
                        initial={
                          reduce ? false : { opacity: 0, x: rtl ? -12 : 12 }
                        }
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.04 + i * 0.025, duration: 0.22 }}
                      >
                        {i === MAIN_NAV.length && (
                          <p className="mx-2 mt-3 mb-1.5 text-[0.7rem] font-bold tracking-[0.14em] text-dim uppercase">
                            {rtl ? "المزيد" : "More"}
                          </p>
                        )}
                        <Link
                          href={item.href}
                          aria-current={active ? "page" : undefined}
                          className={cn(
                            "flex min-h-12 items-center gap-3 rounded-xl px-2.5 font-display text-[1.02rem] font-bold transition-colors",
                            active
                              ? "bg-accent/10 text-accent"
                              : "text-text hover:bg-white/[0.04]",
                          )}
                        >
                          <span
                            className={cn(
                              "grid size-9 shrink-0 place-items-center rounded-lg ring-1 ring-inset",
                              active
                                ? "bg-accent/15 ring-accent/30"
                                : "bg-bg/70 text-muted ring-metal",
                            )}
                          >
                            <Icon className="size-[18px]" strokeWidth={1.8} />
                          </span>
                          <Label item={item} lang={lang} />
                          {active && (
                            <span
                              aria-hidden
                              className="ms-auto me-1 size-1.5 rounded-full bg-accent shadow-[0_0_10px_var(--color-accent)]"
                            />
                          )}
                        </Link>
                      </motion.li>
                    );
                  })}
                </ul>
              </div>

              <div className="shrink-0 space-y-3 border-t border-metal/70 p-4">
                <div
                  role="group"
                  aria-label="Language"
                  className="grid grid-cols-2 gap-1 rounded-xl bg-bg/70 p-1 ring-1 ring-metal ring-inset"
                >
                  {LANGS.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      lang={l.id}
                      aria-pressed={lang === l.id}
                      onClick={() => setLang(l.id)}
                      className={cn(
                        "press flex h-11 items-center justify-center gap-2 rounded-lg font-semibold",
                        lang === l.id
                          ? "bg-accent text-[#001314]"
                          : "text-muted hover:text-text",
                      )}
                    >
                      <Globe className="size-4" /> {l.label}
                    </button>
                  ))}
                </div>
                {socials.length > 0 && (
                  <div
                    className={cn(
                      "grid gap-2",
                      socials.length > 1 && "grid-cols-2",
                    )}
                  >
                    {socials.map((s) => (
                      <a
                        key={s.label}
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="press inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-surface font-display font-bold text-text ring-1 ring-metal ring-inset hover:text-accent hover:ring-accent/40"
                      >
                        <s.icon className="size-5" /> {s.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </motion.nav>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
