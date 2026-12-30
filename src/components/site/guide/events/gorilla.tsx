import { Crosshair, Lightbulb, ScrollText, Swords, Users } from "lucide-react";
import { calloutsOf, h3Blocks, itemsOf, paragraphsOf, sentences, splitLabel, tablesOf } from "@/lib/guide-doc";
import { heroesIn } from "@/lib/guide-assets";
import { Block, Kicker, Note, Steps, T, TipsMistakes, zip, type L } from "../kit";
import { HeroCard } from "../HeroCard";
import { NAV, mentioning, type EventLayout, type GuideCtx } from "../ctx";
import { GorillaHub, type HubBoss } from "./GorillaHub";

const keyOf = (name: string) => (/warlord/i.test(name) ? "warlord" : name.trim().split(/\s+/)[0].toLowerCase());

/** Props for the Gorilla calculator, also used by the Tools page. */
export function gorillaHubProps(c: GuideCtx) {
  const f = c.one("FORMATIONS");
  const adaEn = calloutsOf(f?.en, "later")[0];
  const adaAr = calloutsOf(f?.ar, "later")[0];
  return {
    bosses: bosses(c),
    art: c.assets.gorillas,
    troopArt: c.assets.troops,
    ada: adaEn ? { en: splitLabel(adaEn.text).rest, ar: adaAr ? splitLabel(adaAr.text).rest : null } : null,
    season: c.season,
  };
}

function bosses(c: GuideCtx): HubBoss[] {
  const f = c.one("FORMATIONS");
  const en = tablesOf(f?.en).find((t) => t.head.some((h) => /bomber/i.test(h)));
  const ar = tablesOf(f?.ar).find((t) => t.head.some((h) => /قاذف/.test(h)));
  if (!en) return [];
  const col = (re: RegExp) => en.head.findIndex((h) => re.test(h));
  const [si, bi, ti] = [col(/shield/i), col(/bomber/i), col(/shooter/i)];
  const textEn = [c.one("PREPARATION")?.en, c.one("STRATEGY")?.en, c.one("HEROES")?.en].join("\n");
  const textAr = [c.one("PREPARATION")?.ar, c.one("STRATEGY")?.ar, c.one("HEROES")?.ar].join("\n");
  return en.rows
    .map((r, i) => {
      const name = r[0];
      const match = /warlord/i.test(name) ? "Gorilla Warlord" : name;
      return {
        key: keyOf(name),
        name: { en: name, ar: ar?.rows[i]?.[0] ?? name },
        bonus: { en: r[1] ?? "", ar: ar?.rows[i]?.[1] ?? r[1] ?? "" },
        pct: [Number(r[si]), Number(r[bi]), Number(r[ti])] as [number, number, number],
        notes: { en: mentioning(textEn, match), ar: mentioning(textAr, match) },
      };
    })
    .filter((b) => b.pct.every((n) => Number.isFinite(n) && n >= 0) && b.pct[0] + b.pct[1] + b.pct[2] === 100);
}

function View({ c }: { c: GuideCtx }) {
  const f = c.one("FORMATIONS");
  const list = bosses(c);
  const adaEn = calloutsOf(f?.en, "later")[0];
  const adaAr = calloutsOf(f?.ar, "later")[0];
  // The calculator replaces the static 50k column, so its description sentence is left out here.
  const noColumn = (t?: string) => sentences(t ?? "").filter((x) => !/final column|العمود الأخير/i.test(x)).join(" ");
  const intro: L = { en: noColumn(paragraphsOf(f?.en)[0]), ar: noColumn(paragraphsOf(f?.ar)[0]) || null };

  const heroes = c.one("HEROES");
  const s1En = calloutsOf(heroes?.en, "s1")[0]?.text ?? "";
  const s1Ar = calloutsOf(heroes?.ar, "s1")[0]?.text ?? "";
  const s1 = splitLabel(s1En);
  const s1a = splitLabel(s1Ar);
  const sEn = sentences(s1.rest);
  const sAr = sentences(s1a.rest);
  const lineup = heroesIn(sEn[0] ?? "");
  const alts = heroesIn(sEn[1] ?? "").filter((h) => !lineup.includes(h));
  const family = zip(itemsOf(heroes?.en), itemsOf(heroes?.ar));

  const prep = c.one("PREPARATION");
  const strat = c.one("STRATEGY");
  const prepItems = zip(itemsOf(prep?.en), itemsOf(prep?.ar));
  const steps = zip(itemsOf(strat?.en, "ol"), itemsOf(strat?.ar, "ol"));
  const stepsTitle: L = { en: h3Blocks(strat?.en)[0]?.title ?? "Use the attempts well", ar: h3Blocks(strat?.ar)[0]?.title ?? null };
  const scoring = calloutsOf(c.one("SCORING")?.en)[0];
  const scoringAr = calloutsOf(c.one("SCORING")?.ar)[0];
  const mistakes = zip(itemsOf(c.one("MISTAKES")?.en), itemsOf(c.one("MISTAKES")?.ar));

  return (
    <>
      <Block id="formation" icon={Swords} title={{ en: "Formation calculator", ar: "حاسبة التشكيلة" }} lead={intro.en ? intro : null}>
        <GorillaHub
          bosses={list}
          art={c.assets.gorillas}
          troopArt={c.assets.troops}
          ada={adaEn ? { en: splitLabel(adaEn.text).rest, ar: adaAr ? splitLabel(adaAr.text).rest : null } : null}
          season={c.season}
        />
      </Block>

      {(lineup.length > 0 || family.length > 0) && (
        <Block id="heroes" icon={Users} title={{ en: "Recommended heroes", ar: "الأبطال المقترحين" }}>
          {family.map((f, i) => (
            <T key={i} v={f} as="p" className="mb-4 max-w-[72ch] text-[0.98rem] leading-relaxed text-text/90" />
          ))}
          {lineup.length > 0 && (
            <>
              <Kicker v={{ en: s1.label ?? "Season 1 trial", ar: s1a.label }} className="mb-2.5" />
              <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-3">
                {lineup.map((h) => (
                  <HeroCard key={h} k={h} src={c.assets.heroes[h]} role={{ en: "Trial lineup", ar: "تشكيلة التجربة" }} />
                ))}
              </div>
              {alts.length > 0 && (
                <div className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2">
                  {alts.map((h) => (
                    <HeroCard key={h} k={h} src={c.assets.heroes[h]} role={{ en: "If unavailable", ar: "لو مش متاحين" }} note={{ en: sEn[1] ?? "", ar: sAr[1] ?? null }} />
                  ))}
                </div>
              )}
              <T v={{ en: sEn.slice(2).join(" "), ar: sAr.slice(2).join(" ") || null }} as="p" className="mt-4 max-w-[72ch] text-[0.93rem] leading-relaxed text-muted" />
            </>
          )}
        </Block>
      )}

      <Block id="strategy" icon={Crosshair} title={{ en: "Strategy", ar: "الخطة" }}>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
          {prepItems.length > 0 && (
            <div>
              <Kicker v={{ en: h3Blocks(prep?.en)[0]?.title ?? "Before the first hit", ar: h3Blocks(prep?.ar)[0]?.title ?? null }} className="mb-2.5" />
              {prepItems.map((p, i) => (
                <div key={i} className="rounded-xl bg-(--ev)/[0.07] p-4">
                  <Lightbulb className="mb-2 size-5 text-(--ev)" />
                  <T v={p} as="p" className="text-[0.97rem] leading-relaxed text-text/90" />
                </div>
              ))}
            </div>
          )}
          {steps.length > 0 && (
            <div>
              <Kicker v={stepsTitle} className="mb-2.5" />
              <Steps items={steps} />
            </div>
          )}
        </div>
      </Block>

      {scoring && (
        <Block id="scoring" icon={ScrollText} title={{ en: "Scoring", ar: "النقاط" }}>
          <Note tone="rule" v={{ en: scoring.text, ar: scoringAr?.text ?? null }} className="max-w-[72ch]" />
        </Block>
      )}

      <TipsMistakes tips={[]} mistakes={mistakes} />
    </>
  );
}

export const gorillaLayout: EventLayout = {
  stats: (c) => {
    const n = bosses(c).length;
    return n ? [{ en: `${n} Gorilla types`, ar: `${n} أنواع غوريلا` }] : [];
  },
  nav: (c) =>
    [NAV.formation, c.one("HEROES") && NAV.heroes, NAV.strategy, c.one("SCORING") && NAV.scoring, c.one("MISTAKES") && NAV.tips].filter((x): x is (typeof NAV)[keyof typeof NAV] => !!x),
  View,
};
