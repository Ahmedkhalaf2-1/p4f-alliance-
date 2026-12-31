"use client";

import { useState } from "react";
import { Sheet } from "@/components/ui/Sheet";
import { CircleCheck, ClipboardPaste, ExternalLink, Info, Mail, Repeat, Settings } from "lucide-react";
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

/** "How to redeem" link: a bottom sheet on phones and tablets, a centred dialog on desktop. */
export function RedeemDialog({ helpEn, helpAr, redeemUrl, verified }: { helpEn: string; helpAr: string; redeemUrl: string | null; verified: boolean }) {
  const { lang } = useLang();
  const ar = lang === "ar";
  const [open, setOpen] = useState(false);
  const items = steps(ar && helpAr ? helpAr : helpEn || DEFAULT_HELP);
  return (
    <>
      <button type="button" aria-haspopup="dialog" onClick={() => setOpen(true)} className="min-h-11 font-display text-[0.95rem] font-bold text-text underline decoration-text/60 decoration-2 underline-offset-[6px] transition-colors hover:text-accent hover:decoration-accent lg:text-[1.05rem]">
        {ar ? "طريقة الاسترداد" : "How to redeem"}
      </button>
      <Sheet
        open={open}
        onClose={() => setOpen(false)}
        title={ar ? "طريقة الاسترداد" : "How to redeem"}
        footer={
          redeemUrl ? (
            <div>
              <a href={redeemUrl} target="_blank" rel="noopener noreferrer" className="press inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 font-display text-sm font-bold text-[#001314] hover:bg-accent-2 lg:w-auto">
                {ar ? "صفحة الاسترداد" : "Open redeem page"} <ExternalLink className="size-4" />
              </a>
              {!verified && (
                <p className="mt-3 flex gap-2 text-sm text-dim">
                  <Info className="mt-0.5 size-4 shrink-0 text-gold" />
                  {ar ? "اكتب الـ Character ID بس، وعمرك ما تكتب باسورد." : "Only ever enter your Character ID there, never a password."}
                </p>
              )}
            </div>
          ) : undefined
        }
      >
        <ol className="grid gap-3 py-2">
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
      </Sheet>
    </>
  );
}
