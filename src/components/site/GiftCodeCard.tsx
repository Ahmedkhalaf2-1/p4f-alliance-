"use client";

import { useState } from "react";
import Image from "next/image";
import { Check, Copy } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { formatDate } from "@/lib/format";
import { effectiveStatus, STATUS_META } from "@/lib/giftcodes";
import { formatRemaining } from "@/lib/time";
import type { GiftCodeDTO } from "@/lib/content";
import { useLang } from "./LangScope";

const EMBLEM = "/images/logo/p4f-emblem.webp";
export type CardTone = "reported" | "unverified" | "expired";

async function copyText(text: string) {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const el = document.createElement("textarea");
    el.value = text;
    document.body.appendChild(el);
    el.select();
    document.execCommand("copy");
    el.remove();
  }
}

/**
 * Compact horizontal reward card: reward artwork, the exact code, the reported reward, Copy and a
 * round "mark as used" check. Used state belongs to this device only and never changes the code's status.
 */
export function GiftCodeCard({ code, now, art, tone = "reported", used = false, onToggleUsed, className }: { code: GiftCodeDTO; now: number; art: string | null; tone?: CardTone; used?: boolean; onToggleUsed?: () => void; className?: string }) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [copied, setCopied] = useState(false);
  const status = effectiveStatus(code, now);
  const expired = status === "EXPIRED";
  const exp = code.expiresAt ? new Date(code.expiresAt).getTime() : null;
  const diamonds = code.reportedDiamonds;
  const accent = tone === "unverified" ? "#F5C65B" : tone === "expired" ? "#ff6b7a" : "#00E5D4";
  const showArt = diamonds != null && art;

  async function copy() {
    await copyText(code.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  }

  return (
    <article
      style={{ ["--a" as string]: accent }}
      className={cn(
        "group relative flex min-h-[72px] items-stretch overflow-hidden rounded-xl border bg-[linear-gradient(90deg,#0c2530,#0a1e28)] transition-[transform,border-color,box-shadow] duration-200 lg:min-h-[104px]",
        tone === "reported" ? "border-[#1d4652]" : tone === "unverified" ? "border-gold/20" : "border-metal",
        !expired && "hover:-translate-y-[3px] hover:border-(--a)/55 hover:shadow-[0_14px_30px_-18px_var(--a)]",
        (used || expired) && "opacity-60",
        className,
      )}
    >
      {/* Reward artwork */}
      <div className="relative w-[60px] shrink-0 sm:w-[84px] lg:w-[148px]">
        <span aria-hidden className="absolute inset-0 bg-[radial-gradient(60%_70%_at_50%_55%,color-mix(in_oklab,var(--a)_22%,transparent),transparent_75%)]" />
        {showArt ? (
          <Image src={art} alt={`${diamonds} diamonds`} fill sizes="(min-width:1024px) 148px, 84px" className="object-contain p-1.5 lg:p-3" />
        ) : (
          <Image src={EMBLEM} alt="" width={64} height={64} unoptimized className="absolute top-1/2 left-1/2 w-9 -translate-x-1/2 -translate-y-1/2 opacity-45 lg:w-14" />
        )}
        <span aria-hidden className="absolute inset-y-4 end-0 w-px bg-white/10 lg:inset-y-5" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col justify-center px-2.5 py-2.5 lg:px-6 lg:py-3">
        <p dir="ltr" className={cn("font-display text-[1.05rem] leading-tight font-extrabold tracking-wide break-all text-white rtl:text-right sm:text-[1.2rem] lg:text-[1.75rem]", (used || expired) && "line-through decoration-white/30")}>{code.code}</p>
        {diamonds != null ? (
          <p className="mt-0.5 text-[0.8rem] text-text/80 lg:mt-1 lg:text-[1.15rem]">
            <b className="font-display font-extrabold text-gold tabular-nums">{diamonds.toLocaleString("en-US")}</b> {ar ? "ألماس" : "Diamonds"}
          </p>
        ) : code.rewards ? null : (
          <p className="mt-1 text-sm text-dim">{ar ? "المكافأة مش منشورة" : "Reward not listed"}</p>
        )}
        {code.rewards && <p className="mt-0.5 line-clamp-2 text-xs text-muted lg:text-sm">{code.rewards}</p>}
        <p className="mt-0.5 flex flex-wrap gap-x-3 text-[0.7rem] text-dim empty:hidden lg:mt-1 lg:text-xs">
          {used && !expired && (
            <span className="inline-flex items-center gap-1 font-bold text-ok">
              <Check className="size-3" strokeWidth={3} aria-hidden /> {ar ? "استخدمته" : "Used"}
            </span>
          )}
          {tone !== "reported" && <span style={{ color: accent }}>{STATUS_META[status].label}</span>}
          {exp != null && <span title={formatDate(code.expiresAt!, true)}>{expired ? `Expired ${formatDate(code.expiresAt!)}` : `${formatRemaining(exp - now)} left`}</span>}
        </p>
      </div>

      <div className="flex shrink-0 items-center justify-center gap-1.5 pe-2.5 sm:gap-2 lg:gap-4 lg:pe-6">
        {!expired && (
          <button
            type="button"
            onClick={copy}
            aria-label={copied ? `Copied ${code.code}` : `Copy code ${code.code}`}
            className={cn("press inline-flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-lg px-2.5 font-display text-[0.9rem] font-bold transition-colors min-[360px]:min-w-[80px] min-[360px]:px-3 lg:min-w-[118px] lg:gap-2 lg:px-3.5 lg:text-[1.05rem]", copied ? "bg-ok text-[#032016]" : "bg-accent text-[#001314] hover:bg-accent-2")}
          >
            {copied ? <Check className="size-[18px]" strokeWidth={2.6} /> : <Copy className="size-[18px]" />}
            <span className="max-[359px]:sr-only">{copied ? (ar ? "اتنسخ!" : "Copied!") : ar ? "نسخ" : "Copy"}</span>
          </button>
        )}
        {onToggleUsed && !expired && (
          <button
            type="button"
            onClick={onToggleUsed}
            aria-pressed={used}
            aria-label={used ? `Unmark ${code.code} as used` : `Mark ${code.code} as used`}
            title={used ? (ar ? "إلغاء" : "Undo used") : ar ? "علّمه مستخدم" : "Mark as used"}
            className={cn("press grid size-11 place-items-center rounded-full border-2 transition-colors", used ? "border-ok bg-ok text-[#032016]" : "border-text/70 text-text hover:border-accent hover:text-accent")}
          >
            <Check className="size-5" strokeWidth={2.4} />
          </button>
        )}
      </div>
    </article>
  );
}
