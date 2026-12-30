import { CalendarDays, Clock, HeartPulse, Landmark, Swords, Timer } from "lucide-react";
import { calloutsOf, h3Blocks, itemsOf, paragraphsOf, sentences, splitLabel, tablesOf } from "@/lib/guide-doc";
import { Block, Kicker, Note, Steps, T, TipsMistakes, zip, type L } from "../kit";
import { NAV, type EventLayout, type GuideCtx } from "../ctx";
import { DayPlanner, type Day } from "./days";

function dayNums(s: string): number[] {
  const m = s.match(/days?\s+([\d,\sand]+)/i);
  return m ? (m[1].match(/\d+/g) ?? []).map(Number) : [];
}

function days(c: GuideCtx): Day[] {
  const p = c.one("PREPARATION");
  const en = tablesOf(p?.en).find((t) => t.timeline) ?? tablesOf(p?.en)[0];
  const ar = tablesOf(p?.ar).find((t) => t.timeline) ?? tablesOf(p?.ar)[0];
  const sc = c.one("SCORING");
  const cEn = calloutsOf(sc?.en);
  const cAr = calloutsOf(sc?.ar);
  const mist = zip(itemsOf(c.one("MISTAKES")?.en), itemsOf(c.one("MISTAKES")?.ar));
  return (en?.rows ?? []).map((r, i) => {
    const n = r[0];
    const a = ar?.rows[i];
    const reserve = r[1] ?? "";
    const rules: Day["rules"] = [];
    cEn.forEach((cl, j) => {
      const ex = cl.tone === "example";
      const sEn = sentences(splitLabel(cl.text).rest);
      const sAr = sentences(splitLabel(cAr[j]?.text ?? "").rest);
      if (ex) {
        if (/training|promotion/i.test(reserve)) rules.push({ tone: "example", v: { en: splitLabel(cl.text).rest, ar: cAr[j] ? splitLabel(cAr[j].text).rest : null } });
        return;
      }
      sEn.forEach((s, k) => {
        if (dayNums(s).includes(Number(n))) rules.push({ tone: "rule", v: { en: s, ar: sAr[k] ?? null } });
      });
    });
    return {
      n,
      title: { en: reserve.split(/,| and /)[0], ar: a?.[1]?.split(/،| و/)[0] ?? null },
      save: { en: reserve, ar: a?.[1] ?? null },
      spend: zip(sentences(r[2] ?? ""), sentences(a?.[2] ?? "")),
      rules,
      mistakes: /training/i.test(reserve) ? mist.filter((m) => /training day/i.test(m.en)) : [],
    };
  });
}

function View({ c }: { c: GuideCtx }) {
  const p = c.one("PREPARATION");
  const pre = zip(paragraphsOf(p?.en), paragraphsOf(p?.ar));
  const d = days(c);
  const st = c.one("STRATEGY");
  const steps = zip(itemsOf(st?.en, "ol"), itemsOf(st?.ar, "ol"));
  const battle = steps.slice(0, -1);
  const recovery = steps.at(-1);
  const revival = recovery?.en.match(/(\w+) days?, with a base (\d+)% revival and a ceiling of (\d+)%/i);
  const sc = c.one("SCORING");
  const eligEn = calloutsOf(sc?.en, "rule").find((x) => /Warden's Office/i.test(x.text));
  const eligAr = calloutsOf(sc?.ar, "rule")[calloutsOf(sc?.en, "rule").findIndex((x) => /Warden's Office/i.test(x.text))];
  const office = eligEn?.text.match(/level-(\d+) office has a (\d+)–(\d+)/i);

  const adv = c.one("ADVANCED");
  const advTitle: L = { en: h3Blocks(adv?.en)[0]?.title ?? "", ar: h3Blocks(adv?.ar)[0]?.title ?? null };
  const advLead = zip(paragraphsOf(adv?.en), paragraphsOf(adv?.ar));
  const advRule = calloutsOf(adv?.en, "rule")[0];
  const advRuleAr = calloutsOf(adv?.ar, "rule")[0];
  const advItems = zip(itemsOf(adv?.en), itemsOf(adv?.ar));
  const advEx = calloutsOf(adv?.en, "example")[0];
  const advExAr = calloutsOf(adv?.ar, "example")[0];
  const advTip = calloutsOf(adv?.en, "tip")[0];
  const advTipAr = calloutsOf(adv?.ar, "tip")[0];
  const hold = advEx?.text.match(/(\d+)h(\d+)/);
  const mins = hold ? Number(hold[1]) * 60 + Number(hold[2]) : null;
  const goal = Number(advRule?.text.match(/(\w+) continuous hours/i)?.[1] === "two" ? 120 : NaN);
  const mistakes = zip(itemsOf(c.one("MISTAKES")?.en), itemsOf(c.one("MISTAKES")?.ar)).filter((m) => !/training day/i.test(m.en));

  return (
    <>
      <Block id="overview" icon={CalendarDays} title={{ en: "Preparation days", ar: "أيام التحضير" }} lead={pre[0] ?? null}>
        <DayPlanner c={c} days={d} storagePrefix="svs" label="SVS preparation day" />
      </Block>

      <Block id="strategy" icon={Swords} title={{ en: "Battle", ar: "الحرب" }}>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <Steps items={battle} />
          {eligEn && (
            <div className="rounded-2xl bg-surface p-4">
              <Kicker v={{ en: "War point eligibility", ar: "أهلية نقاط الحرب" }} />
              {office && (
                <div className="mt-3 flex items-center justify-center gap-3" dir="ltr">
                  <span className="text-center">
                    <span className="esports block text-[1.9rem] leading-none text-white">{office[1]}</span>
                    <span className="text-xs text-dim">Warden&apos;s Office</span>
                  </span>
                  <span className="h-px w-8 bg-metal-2" />
                  <span className="rounded-xl bg-(--ev2)/15 px-3 py-2 text-center">
                    <span className="esports block text-[1.6rem] leading-none text-(--ev2)">
                      {office[2]}–{office[3]}
                    </span>
                    <span className="text-xs text-dim">±3</span>
                  </span>
                </div>
              )}
              <T v={{ en: eligEn.text, ar: eligAr?.text ?? null }} as="p" className="mt-3 text-[0.9rem] leading-relaxed text-text/85" />
            </div>
          )}
        </div>
      </Block>

      {recovery && (
        <Block id="scoring" icon={HeartPulse} title={{ en: "Recovery", ar: "التعافي" }}>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            {revival && (
              <div className="rounded-2xl bg-surface p-4" dir="ltr">
                <p className="flex items-center gap-2 font-display font-extrabold text-white">
                  <Clock className="size-4 text-(--ev)" />
                  <T v={{ en: `${revival[1]} days to recover`, ar: `${revival[1] === "three" ? 3 : revival[1]} أيام للتعافي` }} />
                </p>
                <div className="relative mt-4 h-4 overflow-hidden rounded-full bg-bg">
                  <span className="absolute inset-y-0 start-0 bg-(--ev)" style={{ width: `${revival[2]}%` }} />
                  <span className="absolute inset-y-0 bg-(--ev)/30" style={{ left: `${revival[2]}%`, width: `${Number(revival[3]) - Number(revival[2])}%` }} />
                </div>
                <div className="relative mt-1.5 h-5 text-xs font-bold text-muted">
                  <span className="absolute -translate-x-1/2" style={{ left: `${revival[2]}%` }}>
                    {revival[2]}%
                  </span>
                  <span className="absolute -translate-x-1/2" style={{ left: `${revival[3]}%` }}>
                    {revival[3]}%
                  </span>
                </div>
                <p className="mt-1 flex flex-wrap gap-x-4 text-xs text-dim">
                  <T v={{ en: "Base revival", ar: "الإحياء الأساسي" }} />
                  <T v={{ en: "With ally assistance, up to the ceiling", ar: "بمساعدة الحلفاء، لحد الحد الأقصى" }} />
                </p>
              </div>
            )}
            <Note tone="rule" v={recovery} />
          </div>
        </Block>
      )}

      {adv && (
        <Block id="advanced" icon={Landmark} title={advTitle} lead={advLead[0] ?? null}>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
            <div className="space-y-3">
              {advRule && <Note tone="rule" v={{ en: advRule.text, ar: advRuleAr?.text ?? null }} />}
              {mins != null && Number.isFinite(goal) && (
                <div className="rounded-2xl bg-surface p-4" dir="ltr">
                  <p className="flex items-center justify-between font-display font-extrabold text-white">
                    <span className="flex items-center gap-2">
                      <Timer className="size-4 text-(--ev)" />
                      <T v={{ en: "Uninterrupted hold", ar: "السيطرة المتواصلة" }} />
                    </span>
                    <span className="tabular-nums">
                      {hold![1]}h{hold![2]} / 2h00
                    </span>
                  </p>
                  <span className="mt-3 block h-3 overflow-hidden rounded-full bg-bg">
                    <span className="block h-full rounded-full bg-[linear-gradient(90deg,var(--ev2),var(--ev))]" style={{ width: `${(mins / goal) * 100}%` }} />
                  </span>
                  <T v={{ en: splitLabel(advEx!.text).rest, ar: advExAr ? splitLabel(advExAr.text).rest : null }} as="p" className="mt-3 text-[0.9rem] leading-relaxed text-text/85" />
                </div>
              )}
              {advTip && <Note tone="tip" v={{ en: advTip.text, ar: advTipAr?.text ?? null }} />}
            </div>
            <Steps items={advItems} />
          </div>
        </Block>
      )}

      <TipsMistakes tips={[]} mistakes={mistakes} />
    </>
  );
}

export const svsLayout: EventLayout = {
  stats: (c) => {
    const n = days(c).length;
    return n ? [{ en: `${n} preparation days`, ar: `${n} أيام تحضير` }, { en: "Prep · Battle · Recovery", ar: "تحضير · حرب · تعافي" }] : [];
  },
  nav: (c) =>
    [{ ...NAV.overview, en: "Prep days", ar: "أيام التحضير" }, { ...NAV.strategy, en: "Battle", ar: "الحرب" }, { ...NAV.scoring, en: "Recovery", ar: "التعافي" }, c.one("ADVANCED") && { ...NAV.advanced, en: "Clash plan", ar: "خطة الـClash" }, c.one("MISTAKES") && NAV.tips].filter(
      (x): x is (typeof NAV)[keyof typeof NAV] => !!x,
    ),
  View,
};
