"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { Languages } from "lucide-react";
import { cn } from "@/components/ui/cn";

export type Lang = "en" | "ar";
const KEY = "p4f-lang";
const Ctx = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({ lang: "en", setLang: () => {} });

export function useLang() {
  return useContext(Ctx);
}

/**
 * Wraps bilingual content. Both languages are server-rendered (each block with its own
 * lang/dir), and CSS shows the active one, so English is the default with no JS and
 * Arabic stays native RTL. The choice is remembered on this device.
 */
export function LangScope({ children, className }: { children: React.ReactNode; className?: string }) {
  const [lang, setLangState] = useState<Lang>("en");
  useEffect(() => {
    const saved = localStorage.getItem(KEY);
    if (saved === "ar" || saved === "en") {
      const t = setTimeout(() => setLangState(saved), 0);
      return () => clearTimeout(t);
    }
  }, []);
  const setLang = (l: Lang) => {
    setLangState(l);
    try {
      localStorage.setItem(KEY, l);
    } catch {}
  };
  return (
    <Ctx.Provider value={{ lang, setLang }}>
      <div data-lang={lang} className={className}>
        {children}
      </div>
    </Ctx.Provider>
  );
}

export function LangToggle({ className, compact = false }: { className?: string; compact?: boolean }) {
  const { lang, setLang } = useContext(Ctx);
  return (
    <div role="group" aria-label="Language" className={cn("inline-flex items-center gap-1 rounded-lg bg-bg/70 p-1 ring-1 ring-inset ring-metal", className)}>
      {!compact && <Languages className="mx-1.5 size-4 text-dim" aria-hidden />}
      {(
        [
          ["en", compact ? "EN" : "English", "en", "ltr"],
          ["ar", compact ? "عربي" : "العربية", "ar", "rtl"],
        ] as const
      ).map(([id, label, l, dir]) => (
        <button
          key={id}
          type="button"
          lang={l}
          dir={dir}
          aria-pressed={lang === id}
          onClick={() => setLang(id)}
          className={cn("rounded-md px-3 py-1.5 text-sm font-semibold transition-colors", compact && "min-h-9 min-w-11", lang === id ? "bg-accent text-[#001314]" : "text-muted hover:text-text")}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

/** Renders English and (if present) Arabic variants; the scope decides which is visible. */
export function Bi({ en, ar, as: Tag = "div", className }: { en: React.ReactNode; ar?: React.ReactNode | null; as?: "div" | "span" | "p" | "h1" | "h2" | "h3"; className?: string }) {
  if (ar == null || ar === "") return <Tag className={className}>{en}</Tag>;
  return (
    <>
      <Tag lang="en" dir="ltr" className={cn("lang-en", className)}>
        {en}
      </Tag>
      <Tag lang="ar" dir="rtl" className={cn("lang-ar text-right", className)}>
        {ar}
      </Tag>
    </>
  );
}
