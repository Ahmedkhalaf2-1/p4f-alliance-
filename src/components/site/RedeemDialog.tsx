"use client";

import { useRef } from "react";
import { CircleCheck, ClipboardPaste, ExternalLink, Info, Mail, Repeat, Settings, X } from "lucide-react";
import { useLang } from "./LangScope";

const DEFAULT_HELP = "Paste the code exactly as shown in the game's redeem screen. Codes are case-sensitive.";
const steps = (t: string) => (t.match(/[^.!?]+[.!?]+/g) ?? (t ? [t] : [])).map((x) => x.trim()).filter(Boolean);
function stepIcon(t: string) {
  if (/settings|redeem code|الإعدادات/i.test(t)) return Settings;
  if (/redemption page|رابط/i.test(t)) return ExternalLink;
  if (/paste|exact|case|الصق/i.test(t)) return ClipboardPaste;
  if (/mail|بريد/i.test(t)) return Mail;
  if (/twice|claimed|مرتين/i.test(t)) return Repeat;
  return CircleCheck;
}

/** "How to redeem" link that opens a compact modal with the admin's redeem instructions. */
export function RedeemDialog({ helpEn, helpAr, redeemUrl, verified }: { helpEn: string; helpAr: string; redeemUrl: string | null; verified: boolean }) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const ref = useRef<HTMLDialogElement>(null);
  const items = steps(ar && helpAr ? helpAr : helpEn || DEFAULT_HELP);
  return (
    <>
      <button type="button" onClick={() => ref.current?.showModal()} className="min-h-11 font-display text-[1.05rem] font-bold text-text underline decoration-text/60 decoration-2 underline-offset-[6px] transition-colors hover:text-accent hover:decoration-accent">
        {ar ? "طريقة الاسترداد" : "How to redeem"}
      </button>
      <dialog
        ref={ref}
        dir={ar ? "rtl" : "ltr"}
        lang={lang}
        onClick={(e) => e.target === ref.current && ref.current?.close()}
        className="m-auto w-[min(92vw,480px)] rounded-2xl border border-metal bg-surface p-0 text-text shadow-[0_30px_80px_-20px_rgba(0,0,0,0.9)] backdrop:bg-black/65 backdrop:backdrop-blur-[2px]"
      >
        <div className="flex items-center justify-between gap-3 border-b border-metal px-5 py-4">
          <h2 className="font-display text-lg font-extrabold text-white">{ar ? "طريقة الاسترداد" : "How to redeem"}</h2>
          <button type="button" onClick={() => ref.current?.close()} aria-label="Close" className="grid size-10 place-items-center rounded-lg text-muted hover:bg-white/5 hover:text-white">
            <X className="size-5" />
          </button>
        </div>
        <ol className="grid gap-3 px-5 py-5">
          {items.map((st, i) => {
            const Icon = stepIcon(st);
            return (
              <li key={i} className="flex gap-3">
                <span className="relative grid size-9 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent ring-1 ring-accent/25 ring-inset">
                  <Icon className="size-[18px]" />
                  <span className="absolute -end-1.5 -top-1.5 grid size-[18px] place-items-center rounded-full bg-accent font-display text-[0.62rem] font-extrabold text-[#001314]">{i + 1}</span>
                </span>
                <p className="pt-1.5 text-[0.95rem] leading-relaxed text-text/90">{st}</p>
              </li>
            );
          })}
        </ol>
        {redeemUrl && (
          <div className="border-t border-metal px-5 py-4">
            <a href={redeemUrl} target="_blank" rel="noopener noreferrer" className="press inline-flex h-11 items-center gap-2 rounded-lg bg-accent px-4 font-display text-sm font-bold text-[#001314] hover:bg-accent-2">
              {ar ? "صفحة الاسترداد" : "Open redeem page"} <ExternalLink className="size-4" />
            </a>
            {!verified && (
              <p className="mt-3 flex gap-2 text-sm text-dim">
                <Info className="mt-0.5 size-4 shrink-0 text-gold" />
                {ar ? "اكتب الـ Character ID بس، وعمرك ما تكتب باسورد." : "Only ever enter your Character ID there, never a password."}
              </p>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}
