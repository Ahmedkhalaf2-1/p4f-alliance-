"use client";

import { useEffect, useMemo, useState } from "react";
import { ArrowDown, Clock, Globe2, Info } from "lucide-react";
import { useLang } from "@/components/site/LangScope";
import { useNow } from "@/hooks/useNow";

const OFFSETS = Array.from({ length: 27 * 4 }, (_, i) => -12 * 60 + i * 15).filter((m) => m <= 14 * 60 && (m % 60 === 0 || [30, 45].includes(Math.abs(m % 60))));
const label = (m: number) => `UTC${m >= 0 ? "+" : "−"}${String(Math.floor(Math.abs(m) / 60)).padStart(2, "0")}:${String(Math.abs(m) % 60).padStart(2, "0")}`;
const pad = (n: number) => String(n).padStart(2, "0");

/** Server wall-clock text "YYYY-MM-DDTHH:mm" for an instant, at a fixed UTC offset. */
function serverInput(ms: number, offset: number) {
  const d = new Date(ms + offset * 60_000);
  return `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}T${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}`;
}

/** Converts a server date/time to the visitor's timezone. The server offset comes from site settings, never assumed. */
export function TimeConverter({ configured }: { configured: number | null }) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const now = useNow(30_000);
  const [offset, setOffset] = useState<number | null>(configured);
  const [value, setValue] = useState("");
  const [tz, setTz] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setTz(Intl.DateTimeFormat().resolvedOptions().timeZone), 0);
    return () => clearTimeout(t);
  }, []);
  useEffect(() => {
    if (!value && now != null && offset != null) {
      const t = setTimeout(() => setValue(serverInput(now, offset)), 0);
      return () => clearTimeout(t);
    }
  }, [now, offset, value]);

  const instant = useMemo(() => {
    const m = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/.exec(value);
    if (!m || offset == null) return null;
    return Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) - offset * 60_000;
  }, [value, offset]);

  const loc = ar ? "ar-EG" : "en-GB";
  const fmtLocal = (ms: number) => new Intl.DateTimeFormat(loc, { weekday: "long", day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }).format(ms);
  const fmtServer = (ms: number) => new Intl.DateTimeFormat(loc, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }).format(ms + (offset ?? 0) * 60_000);

  return (
    <div dir={ar ? "rtl" : "ltr"} lang={lang} className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
      <div className="rounded-2xl bg-surface p-4 sm:p-5">
        <label className="block text-[0.75rem] font-bold tracking-[0.12em] text-dim uppercase">
          {ar ? "توقيت السيرفر" : "Server timezone"}
          <select
            value={offset == null ? "" : String(offset)}
            onChange={(e) => setOffset(e.target.value === "" ? null : Number(e.target.value))}
            className="mt-1.5 h-12 w-full rounded-xl bg-bg px-3 font-display font-bold text-white ring-1 ring-metal-2 outline-none ring-inset focus:ring-2 focus:ring-accent"
            dir="ltr"
          >
            {configured == null && <option value="">{ar ? "اختار التوقيت…" : "Choose offset…"}</option>}
            {OFFSETS.map((m) => (
              <option key={m} value={m}>
                {label(m)}
                {m === configured ? (ar ? " (إعداد الموقع)" : " (site setting)") : ""}
              </option>
            ))}
          </select>
        </label>
        {configured == null ? (
          <p className="mt-2 flex gap-2 text-sm text-muted">
            <Info className="mt-0.5 size-4 shrink-0 text-gold" />
            {ar ? "القيادة لسه ما حددتش توقيت السيرفر. اختار التوقيت اللي بيظهر في اللعبة." : "Leadership hasn't set the server timezone yet. Pick the offset your game clock shows."}
          </p>
        ) : (
          <p className="mt-2 text-sm text-dim">{ar ? "من إعدادات الموقع. تقدر تغيّره لو سيرفرك مختلف." : "From the site settings. Change it if your server differs."}</p>
        )}
        <label className="mt-4 block text-[0.75rem] font-bold tracking-[0.12em] text-dim uppercase">
          {ar ? "التاريخ والوقت على السيرفر" : "Server date & time"}
          <input type="datetime-local" value={value} onChange={(e) => setValue(e.target.value)} disabled={offset == null} className="mt-1.5 h-12 w-full rounded-xl bg-bg px-3 font-display text-lg font-bold text-white ring-1 ring-metal-2 outline-none ring-inset [color-scheme:dark] focus:ring-2 focus:ring-accent disabled:opacity-40" dir="ltr" />
        </label>
        {now != null && offset != null && (
          <p className="mt-3 flex items-center gap-2 text-sm text-muted">
            <Clock className="size-4 text-accent" />
            {ar ? "وقت السيرفر دلوقتي:" : "Server time now:"} <b className="text-white" dir="ltr">{fmtServer(now)}</b>
            <button type="button" onClick={() => setValue(serverInput(now, offset))} className="ms-auto rounded-md px-2 py-1 text-xs font-bold text-accent hover:bg-accent/10">
              {ar ? "استخدمه" : "Use"}
            </button>
          </p>
        )}
      </div>

      <div className="flex flex-col justify-center rounded-2xl bg-[linear-gradient(150deg,rgb(0_229_212/0.10),transparent_65%)] p-4 ring-1 ring-accent/20 ring-inset sm:p-5" aria-live="polite">
        <ArrowDown className="mb-2 size-5 text-accent lg:hidden" />
        <p className="flex items-center gap-2 text-[0.75rem] font-bold tracking-[0.12em] text-accent uppercase">
          <Globe2 className="size-4" />
          {ar ? "بتوقيتك المحلي" : "In your local time"}
          {tz && <span className="normal-case text-dim" dir="ltr">· {tz}</span>}
        </p>
        <p className="mt-2 font-display text-[1.5rem] leading-snug font-extrabold text-white sm:text-[1.9rem]">{instant != null ? fmtLocal(instant) : "—"}</p>
        {instant != null && now != null && (
          <p className="mt-2 text-sm text-muted">
            {(() => {
              const h = Math.round((instant - now) / 60_000);
              if (Math.abs(h) < 1) return ar ? "دلوقتي" : "Right now";
              const abs = Math.abs(h);
              const t = abs >= 1440 ? `${Math.round(abs / 1440)}d` : abs >= 60 ? `${Math.floor(abs / 60)}h ${abs % 60}m` : `${abs}m`;
              return h > 0 ? (ar ? `بعد ${t}` : `In ${t}`) : ar ? `من ${t}` : `${t} ago`;
            })()}
          </p>
        )}
      </div>
    </div>
  );
}
