"use client";

import { createContext, useContext, useEffect, useId, useRef, useState } from "react";
import { AlertTriangle, ArrowDown, Check, Copy, ExternalLink, Info, RotateCcw, Save } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { useLang } from "@/components/site/LangScope";
import { fmt, parseNum } from "@/lib/calc/util";
import { itemLabel } from "@/lib/calc/data";
import { sourceUrl } from "@/lib/calc/registry";
import { ItemIcon } from "./icons";

export function useT() {
  const { lang } = useLang();
  const ar = lang === "ar";
  return { ar, t: (en: string, arText: string) => (ar ? arText : en) };
}

// ---------- Drafts: kept per tool while you browse; saved to this device only on request ----------
type DraftStore = {
  drafts: Record<string, unknown>;
  saved: Record<string, boolean>;
  set: (key: string, v: unknown) => void;
  save: (key: string) => void;
  reset: (key: string) => void;
};
export const DraftCtx = createContext<DraftStore | null>(null);
const STORE_PREFIX = "p4f-calc:";

export function readSaved(key: string): unknown {
  try {
    const s = localStorage.getItem(STORE_PREFIX + key);
    return s ? JSON.parse(s) : undefined;
  } catch {
    return undefined;
  }
}
export function writeSaved(key: string, v: unknown | undefined) {
  try {
    if (v === undefined) localStorage.removeItem(STORE_PREFIX + key);
    else localStorage.setItem(STORE_PREFIX + key, JSON.stringify(v));
  } catch {}
}

export function useDraft<T extends object>(key: string, init: T) {
  const store = useContext(DraftCtx)!;
  const value = { ...init, ...((store.drafts[key] as Partial<T> | undefined) ?? {}) } as T;
  const update = (patch: Partial<T> | ((v: T) => Partial<T>)) => {
    const p = typeof patch === "function" ? patch(value) : patch;
    store.set(key, { ...value, ...p });
  };
  return {
    value,
    update,
    saved: !!store.saved[key],
    save: () => store.save(key),
    reset: () => store.reset(key),
  };
}

// ---------- Season filter ----------
export const SeasonCtx = createContext<{ season: number | null; showAll: boolean }>({ season: null, showAll: true });
export const useSeason = () => useContext(SeasonCtx);

// ---------- Inputs ----------
const inputCls =
  "h-11 w-full min-w-0 rounded-lg border border-metal bg-bg/70 px-3 font-display text-[0.95rem] font-bold text-white tabular-nums outline-none transition-colors placeholder:font-sans placeholder:font-normal placeholder:text-dim focus-visible:border-accent focus-visible:ring-2 focus-visible:ring-accent/30";

export function Field({ label, hint, children, className }: { label: string; hint?: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={cn("block min-w-0", className)}>
      <span className="mb-1.5 block text-[0.78rem] font-semibold text-muted">{label}</span>
      {children}
      {hint && <span className="mt-1 block text-[0.74rem] text-dim">{hint}</span>}
    </label>
  );
}

/** Whole-number input. Accepts Arabic-Indic digits. `null` means not entered. */
export function NumField({
  label,
  value,
  onChange,
  min = 0,
  max,
  hint,
  placeholder,
  className,
  required,
}: {
  label: string;
  value: number | null | undefined;
  onChange: (v: number | null) => void;
  min?: number;
  max?: number;
  hint?: string;
  placeholder?: string;
  className?: string;
  required?: boolean;
}) {
  const { t } = useT();
  const [text, setText] = useState<string | null>(null);
  const shown = text ?? (value == null ? "" : fmt(value));
  const bad = value != null && (value < min || (max != null && value > max));
  return (
    <Field
      label={label}
      hint={bad ? t(`Allowed: ${fmt(min)}–${max != null ? fmt(max) : "∞"}`, `المسموح: ${fmt(min)}–${max != null ? fmt(max) : "∞"}`) : hint}
      className={className}
    >
      <input
        type="text"
        inputMode="numeric"
        autoComplete="off"
        dir="ltr"
        value={shown}
        placeholder={placeholder ?? (required ? t("Required", "مطلوب") : "0")}
        aria-invalid={bad || undefined}
        onFocus={() => setText(value == null ? "" : String(value))}
        onBlur={() => setText(null)}
        onChange={(e) => {
          setText(e.target.value);
          onChange(parseNum(e.target.value));
        }}
        className={cn(inputCls, bad && "border-red-400/70", required && value == null && "border-gold/50")}
      />
    </Field>
  );
}

export function SelectField<V extends string | number>({
  label,
  value,
  onChange,
  options,
  hint,
  className,
}: {
  label: string;
  value: V;
  onChange: (v: V) => void;
  options: { value: V; label: string; disabled?: boolean }[];
  hint?: string;
  className?: string;
}) {
  return (
    <Field label={label} hint={hint} className={className}>
      <select
        value={String(value)}
        onChange={(e) => {
          const o = options.find((x) => String(x.value) === e.target.value);
          if (o) onChange(o.value);
        }}
        className={cn(inputCls, "cursor-pointer appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 width=%2212%22 height=%2212%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23a4bac5%22 stroke-width=%222.5%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:12px] bg-[position:right_12px_center] bg-no-repeat pe-8 font-sans font-semibold rtl:bg-[position:left_12px_center]")}
      >
        {options.map((o) => (
          <option key={String(o.value)} value={String(o.value)} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
      </select>
    </Field>
  );
}

export function Seg<V extends string>({ value, onChange, options, label, size = "md" }: { value: V; onChange: (v: V) => void; options: { value: V; label: string; badge?: string }[]; label: string; size?: "md" | "sm" }) {
  return (
    <div role="tablist" aria-label={label} className="flex w-full gap-1 overflow-x-auto rounded-xl bg-bg/70 p-1 ring-1 ring-inset ring-metal [scrollbar-width:none]">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          role="tab"
          aria-selected={value === o.value}
          onClick={() => onChange(o.value)}
          className={cn(
            "inline-flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-lg px-3 font-display font-bold whitespace-nowrap transition-colors",
            size === "sm" ? "text-[0.82rem]" : "text-sm",
            value === o.value ? "bg-accent text-[#001314]" : "text-muted hover:bg-white/[0.04] hover:text-text",
          )}
        >
          {o.label}
          {o.badge && <span className={cn("rounded px-1 text-[0.68rem]", value === o.value ? "bg-[#001314]/15" : "bg-gold/15 text-gold")}>{o.badge}</span>}
        </button>
      ))}
    </div>
  );
}

export function Toggle({ checked, onChange, label, hint, disabled }: { checked: boolean; onChange: (v: boolean) => void; label: string; hint?: string; disabled?: boolean }) {
  return (
    <label className={cn("flex min-h-11 cursor-pointer items-start gap-3 rounded-lg py-2", disabled && "cursor-not-allowed opacity-50")}>
      <input type="checkbox" checked={checked} disabled={disabled} onChange={(e) => onChange(e.target.checked)} className="mt-0.5 size-5 shrink-0 accent-[#00e5d4]" />
      <span className="min-w-0">
        <span className="block text-[0.88rem] font-semibold text-text">{label}</span>
        {hint && <span className="mt-0.5 block text-[0.76rem] text-dim">{hint}</span>}
      </span>
    </label>
  );
}

export function ModeSeg({ value, onChange }: { value: "target" | "inventory"; onChange: (v: "target" | "inventory") => void }) {
  const { t } = useT();
  return (
    <Seg
      label={t("Mode", "الوضع")}
      size="sm"
      value={value}
      onChange={onChange}
      options={[
        { value: "target", label: t("Reach a target", "الوصول لهدف") },
        { value: "inventory", label: t("Use my inventory", "استخدم اللي عندي") },
      ]}
    />
  );
}

// ---------- Layout ----------
export function ToolLayout({ inputs, summary }: { inputs: React.ReactNode; summary: React.ReactNode }) {
  const { t } = useT();
  const ref = useRef<HTMLDivElement>(null);
  const [inView, setInView] = useState(false);
  // The floating shortcut only shows while the answer is off screen.
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "0px 0px -35% 0px" });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,400px)_minmax(0,1fr)] xl:grid-cols-[minmax(0,440px)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-4">{inputs}</div>
      <div ref={ref} id="tool-summary" className="min-w-0 scroll-mt-[72px] space-y-4 lg:sticky lg:top-[150px] lg:self-start">{summary}</div>
      {/* Phones/tablets: one tap from the inputs to the answer, floating just above the bottom navigation. */}
      <a
        href="#tool-summary"
        aria-hidden={inView || undefined}
        tabIndex={inView ? -1 : undefined}
        className={cn(
          "press fixed bottom-[calc(var(--nav-h)+12px)] z-30 inline-flex min-h-11 items-center gap-2 rounded-full bg-accent px-4 font-display text-sm font-extrabold text-[#001314] shadow-[0_8px_24px_rgba(0,229,212,0.25)] transition-[opacity,transform] duration-200 ltr:right-4 rtl:left-4 lg:hidden",
          inView && "pointer-events-none translate-y-2 opacity-0",
        )}
      >
        <ArrowDown className="size-4" />
        {t("See result", "شوف النتيجة")}
      </a>
    </div>
  );
}

export function Card({ title, children, className, aside, id }: { title?: string; children: React.ReactNode; className?: string; aside?: React.ReactNode; id?: string }) {
  return (
    <section id={id} className={cn("min-w-0 scroll-mt-[160px] rounded-2xl border border-metal/80 bg-surface/70 p-4 sm:p-5", className)}>
      {(title || aside) && (
        <div className="mb-3 flex items-center justify-between gap-3">
          {title && <h3 className="font-display text-[0.98rem] font-extrabold text-white">{title}</h3>}
          {aside}
        </div>
      )}
      {children}
    </section>
  );
}

export function Grid2({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3">{children}</div>;
}

/** The short answer, shown first. */
export function Answer({ tone = "ok", children, sub }: { tone?: "ok" | "short" | "info" | "blocked"; children: React.ReactNode; sub?: React.ReactNode }) {
  const c = {
    ok: "border-accent/40 bg-accent/[0.07] text-accent",
    short: "border-gold/45 bg-gold/[0.07] text-gold",
    info: "border-metal bg-bg/60 text-text",
    blocked: "border-red-400/45 bg-red-500/[0.07] text-red-300",
  }[tone];
  return (
    <div className={cn("rounded-2xl border p-4 sm:p-5", c)} role="status" aria-live="polite">
      <div className="font-display text-[1.15rem] leading-snug font-extrabold sm:text-[1.3rem]">{children}</div>
      {sub && <div className="mt-1.5 text-[0.86rem] text-muted">{sub}</div>}
    </div>
  );
}

export function Note({ kind = "info", children }: { kind?: "info" | "warn" | "data"; children: React.ReactNode }) {
  const Icon = kind === "info" ? Info : AlertTriangle;
  return (
    <p className={cn("flex gap-2.5 rounded-xl px-3.5 py-3 text-[0.82rem] leading-relaxed", kind === "warn" ? "bg-gold/[0.08] text-gold/95" : kind === "data" ? "bg-red-500/[0.08] text-red-200" : "bg-white/[0.03] text-muted")}>
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <span className="min-w-0">{children}</span>
    </p>
  );
}

export type ResRow = { key: string; required: number; owned?: number | null; label?: string };

/** Required / Owned / Missing per material. Different materials are never summed together. */
export function ResTable({ rows, onOwned, showOwned = true, emptyText }: { rows: ResRow[]; onOwned?: (key: string, v: number | null) => void; showOwned?: boolean; emptyText?: string }) {
  const { t, ar } = useT();
  const visible = rows.filter((r) => r.required > 0);
  if (!visible.length) return <p className="py-2 text-sm text-muted">{emptyText ?? t("Nothing required for this range.", "مفيش حاجة مطلوبة للمدى ده.")}</p>;
  return (
    <div className="-mx-1 overflow-x-auto">
      <table className="w-full min-w-[300px] border-separate border-spacing-y-1.5 text-start">
        <thead>
          <tr className="text-[0.72rem] font-semibold tracking-wide text-dim uppercase">
            <th className="px-1 text-start font-semibold">{t("Material", "المادة")}</th>
            <th className="px-1 text-end font-semibold">{t("Required", "المطلوب")}</th>
            {showOwned && <th className="w-[112px] px-1 text-end font-semibold">{t("Owned", "عندك")}</th>}
            {showOwned && <th className="px-1 text-end font-semibold">{t("Missing", "الناقص")}</th>}
          </tr>
        </thead>
        <tbody>
          {visible.map((r) => {
            const own = r.owned ?? 0;
            const miss = Math.max(0, r.required - own);
            const surplus = Math.max(0, own - r.required);
            return (
              <tr key={r.key} className="bg-bg/50">
                <td className="rounded-s-lg px-2 py-1.5">
                  <span className="flex min-w-0 items-center gap-2">
                    <ItemIcon k={r.key} />
                    <span className="min-w-0 text-[0.86rem] leading-tight font-semibold text-text">{r.label ?? itemLabel(r.key, ar)}</span>
                  </span>
                </td>
                <td className={cn("px-2 py-1.5 text-end font-display font-bold text-white tabular-nums", !showOwned && "rounded-e-lg")}>{fmt(r.required)}</td>
                {showOwned && (
                  <td className="px-1 py-1">
                    {onOwned ? (
                      <OwnedInput value={r.owned ?? null} onChange={(v) => onOwned(r.key, v)} label={`${t("Owned", "عندك")}: ${r.label ?? itemLabel(r.key, ar)}`} />
                    ) : (
                      <span className="block text-end font-display font-bold text-muted tabular-nums">{fmt(own)}</span>
                    )}
                  </td>
                )}
                {showOwned && (
                  <td className="rounded-e-lg px-2 py-1.5 text-end">
                    {miss > 0 ? (
                      <span className="font-display font-extrabold text-gold tabular-nums">{fmt(miss)}</span>
                    ) : (
                      <span className="inline-flex items-center gap-1 font-display text-[0.8rem] font-bold text-accent">
                        <Check className="size-3.5" />
                        {surplus > 0 ? `+${fmt(surplus)}` : t("Enough", "كفاية")}
                      </span>
                    )}
                  </td>
                )}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function OwnedInput({ value, onChange, label }: { value: number | null; onChange: (v: number | null) => void; label: string }) {
  const [text, setText] = useState<string | null>(null);
  return (
    <input
      type="text"
      inputMode="numeric"
      dir="ltr"
      aria-label={label}
      value={text ?? (value == null ? "" : fmt(value))}
      placeholder="0"
      onFocus={() => setText(value == null ? "" : String(value))}
      onBlur={() => setText(null)}
      onChange={(e) => {
        setText(e.target.value);
        onChange(parseNum(e.target.value));
      }}
      className="h-11 w-full rounded-md border border-metal bg-bg/80 px-2 text-end font-display text-[0.88rem] font-bold text-white tabular-nums outline-none focus-visible:border-accent"
    />
  );
}

export function CopyPlan({ text }: { text: () => string }) {
  const { t } = useT();
  const [done, setDone] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(text());
        } catch {}
        setDone(true);
        setTimeout(() => setDone(false), 1600);
      }}
      className="press inline-flex min-h-11 items-center gap-2 rounded-lg border border-accent/45 bg-accent/[0.07] px-4 font-display text-sm font-bold text-accent hover:bg-accent/15"
    >
      {done ? <Check className="size-4" /> : <Copy className="size-4" />}
      {done ? t("Copied!", "اتنسخ!") : t("Copy plan", "انسخ الخطة")}
    </button>
  );
}

export function DraftBar({ saved, onSave, onReset }: { saved: boolean; onSave: () => void; onReset: () => void }) {
  const { t } = useT();
  return (
    <div className="flex flex-wrap items-center gap-2">
      <button type="button" onClick={onSave} className="press inline-flex min-h-11 items-center gap-2 rounded-lg border border-metal px-3.5 text-sm font-semibold text-muted hover:border-accent/50 hover:text-accent">
        <Save className="size-4" />
        {saved ? t("Saved on this device", "محفوظ على الجهاز ده") : t("Save on this device", "احفظ على الجهاز ده")}
      </button>
      <button type="button" onClick={onReset} className="press inline-flex min-h-11 items-center gap-2 rounded-lg px-3 text-sm font-semibold text-dim hover:text-text">
        <RotateCcw className="size-4" />
        {t("Reset", "إعادة ضبط")}
      </button>
    </div>
  );
}

export function SourceLink({ slug, extra }: { slug: string; extra?: string }) {
  const { t } = useT();
  return (
    <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[0.76rem] text-dim">
      <span>{t("Data: community snapshot, not an official game API.", "البيانات: نسخة من المجتمع، مش API رسمي من اللعبة.")}</span>
      <a href={sourceUrl(slug)} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-muted underline-offset-2 hover:text-accent hover:underline">
        LOJ Wiki · {slug}
        <ExternalLink className="size-3" />
      </a>
      {extra && <span>{extra}</span>}
    </p>
  );
}

export function Stat({ label, value, tone }: { label: string; value: React.ReactNode; tone?: "gold" | "accent" }) {
  return (
    <div className="min-w-0 rounded-xl bg-bg/55 px-3.5 py-3">
      <div className="text-[0.72rem] font-semibold text-dim">{label}</div>
      <div className={cn("mt-0.5 font-display text-[1.1rem] font-extrabold tabular-nums", tone === "gold" ? "text-gold" : tone === "accent" ? "text-accent" : "text-white")}>{value}</div>
    </div>
  );
}

export function useFieldId() {
  return useId();
}
