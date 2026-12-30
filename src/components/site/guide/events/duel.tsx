import { Swords, Trophy, Users } from "lucide-react";
import { calloutsOf, itemsOf, paragraphsOf, sentences, tablesOf } from "@/lib/guide-doc";
import { Block, Note, Steps, T, TipsMistakes, zip } from "../kit";
import { NAV, type EventLayout, type GuideCtx } from "../ctx";
import { DayPlanner, type Day } from "./days";

const WORD: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };

function days(c: GuideCtx): Day[] {
  const p = c.one("PREPARATION");
  const en = tablesOf(p?.en)[0];
  const ar = tablesOf(p?.ar)[0];
  const sc = c.one("SCORING");
  const exs = calloutsOf(sc?.en, "example");
  const exsAr = calloutsOf(sc?.ar, "example");
  return (en?.rows ?? []).map((r, i) => {
    const [n, ...name] = r[0].split("·").map((x) => x.trim());
    const a = ar?.rows[i];
    const [, ...nameAr] = (a?.[0] ?? "").split("·").map((x) => x.trim());
    const rules: Day["rules"] = [];
    exs.forEach((x, j) => {
      const d = x.text.match(/day-(\w+)/i)?.[1];
      if (d && (WORD[d.toLowerCase()] ?? Number(d)) === Number(n)) rules.push({ tone: "example", v: { en: x.text, ar: exsAr[j]?.text ?? null } });
    });
    return {
      n,
      title: { en: name.join(" · "), ar: nameAr.join(" · ") || null },
      save: { en: r[1] ?? "", ar: a?.[1] ?? null },
      spend: zip(sentences(r[2] ?? ""), sentences(a?.[2] ?? "")),
      rules,
      mistakes: [],
    };
  });
}

function View({ c }: { c: GuideCtx }) {
  const ov = c.one("DESCRIPTION");
  const ovRule = calloutsOf(ov?.en, "rule")[0];
  const ovRuleAr = calloutsOf(ov?.ar, "rule")[0];
  const prep = c.one("PREPARATION");
  const note = zip(paragraphsOf(prep?.en), paragraphsOf(prep?.ar));
  const tip = calloutsOf(c.one("SCORING")?.en, "tip")[0];
  const tipAr = calloutsOf(c.one("SCORING")?.ar, "tip")[0];
  const st = c.one("STRATEGY");
  const final = zip(sentences(paragraphsOf(st?.en).join(" ")), sentences(paragraphsOf(st?.ar).join(" ")));
  const finalRule = calloutsOf(st?.en, "rule")[0];
  const finalRuleAr = calloutsOf(st?.ar, "rule")[0];
  const coord = zip(itemsOf(c.one("COORDINATION")?.en), itemsOf(c.one("COORDINATION")?.ar));
  const top = ovRule?.text.match(/top (\d+) alliances/i)?.[1];

  return (
    <>
      {ovRule && (
        <section id="overview" className="scroll-mt-[140px]" aria-label="Overview">
          <div className="grid grid-cols-[minmax(0,1fr)] items-center gap-4 rounded-2xl bg-[linear-gradient(120deg,color-mix(in_oklab,var(--ev)_14%,transparent),transparent_70%)] p-5 md:grid-cols-[auto_minmax(0,1fr)]">
            {top && (
              <div className="text-center">
                <Trophy className="mx-auto size-8 text-(--ev)" />
                <p className="esports mt-1 text-[2.6rem] leading-none text-white">TOP {top}</p>
                <T v={{ en: "alliances at matchmaking", ar: "تحالف وقت المطابقة" }} as="p" className="text-xs text-dim" />
              </div>
            )}
            <Note tone="rule" v={{ en: ovRule.text, ar: ovRuleAr?.text ?? null }} />
          </div>
        </section>
      )}

      <Block id="formation" icon={Trophy} title={{ en: "Daily themes", ar: "مواضيع الأيام" }} lead={note[0] ?? null}>
        <DayPlanner c={c} days={days(c)} storagePrefix="duel" label="Alliance Duel theme day" />
        {tip && <Note tone="tip" v={{ en: tip.text, ar: tipAr?.text ?? null }} className="mt-4 max-w-[80ch]" />}
      </Block>

      <Block id="strategy" icon={Swords} title={{ en: "Final clash", ar: "المواجهة النهائية" }}>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)]">
          <Steps items={final} />
          <div className="space-y-3">
            {finalRule && <Note tone="rule" v={{ en: finalRule.text, ar: finalRuleAr?.text ?? null }} />}
            {coord.map((x, i) => (
              <div key={i} className="flex gap-3 rounded-xl bg-surface p-3.5">
                <Users className="mt-0.5 size-4 shrink-0 text-(--ev)" />
                <T v={x} as="p" className="text-[0.95rem] leading-relaxed text-text/90" />
              </div>
            ))}
          </div>
        </div>
      </Block>

      <TipsMistakes tips={[]} mistakes={zip(itemsOf(c.one("MISTAKES")?.en), itemsOf(c.one("MISTAKES")?.ar))} />
    </>
  );
}

export const duelLayout: EventLayout = {
  stats: (c) => {
    const n = days(c).length;
    return n ? [{ en: `${n} theme days + final clash`, ar: `${n} أيام مواضيع + مواجهة نهائية` }] : [];
  },
  nav: (c) => [c.one("DESCRIPTION") && NAV.overview, { ...NAV.formation, en: "Daily themes", ar: "المواضيع" }, { ...NAV.strategy, en: "Final clash", ar: "المواجهة" }].filter((x): x is (typeof NAV)[keyof typeof NAV] => !!x),
  View,
};
