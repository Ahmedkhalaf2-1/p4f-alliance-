import { Drum, Heart, Map as MapIcon, ScrollText, Swords, Target, Users } from "lucide-react";
import { calloutsOf, h3Blocks, itemsOf, paragraphsOf, sentences, tablesOf } from "@/lib/guide-doc";
import { AssetTile, Block, Kicker, Note, T, TipsMistakes, zip } from "../kit";
import { NAV, type EventLayout, type GuideCtx } from "../ctx";
import { ZonePicker, type Zone } from "./ZonePicker";

const WORDS: Record<string, number> = { one: 1, two: 2, three: 3, four: 4, five: 5, once: 1, twice: 2 };
const num = (w?: string) => (w ? (WORDS[w.toLowerCase()] ?? Number(w)) : NaN);

function zones(c: GuideCtx): Zone[] {
  const s = c.one("STRATEGY");
  const en = tablesOf(s?.en)[0];
  const ar = tablesOf(s?.ar)[0];
  return (en?.rows ?? []).map((r, i) => ({ label: { en: r[0], ar: ar?.rows[i]?.[0] ?? null }, merits: Number(r[1]), call: { en: r[2] ?? "", ar: ar?.rows[i]?.[2] ?? null } }));
}

function Pips({ n, icon: I, cls }: { n: number; icon: typeof Heart; cls: string }) {
  return (
    <span className="flex gap-1" dir="ltr">
      {Array.from({ length: n }, (_, i) => (
        <I key={i} className={`size-6 ${cls}`} />
      ))}
    </span>
  );
}

function View({ c }: { c: GuideCtx }) {
  const z = zones(c);
  const strat = c.one("STRATEGY");
  const scout = zip(paragraphsOf(strat?.en), paragraphsOf(strat?.ar));
  const ex = calloutsOf(strat?.en, "example")[0];
  const exAr = calloutsOf(strat?.ar, "example")[0];
  const rule = calloutsOf(c.one("SCORING")?.en, "rule")[0];
  const ruleAr = calloutsOf(c.one("SCORING")?.ar, "rule")[0];
  const ruleS = zip(sentences(rule?.text ?? ""), sentences(ruleAr?.text ?? ""));
  const m = rule?.text.match(/(\w+) challenges and (\w+) lives/i);
  const challenges = num(m?.[1]);
  const lives = num(m?.[2]);
  const adv = c.one("ADVANCED");
  const advS = zip(sentences(paragraphsOf(adv?.en).join(" ")), sentences(paragraphsOf(adv?.ar).join(" ")));
  const stack = num(adv?.en.match(/stack (\w+)/i)?.[1]);
  const prep = c.one("PREPARATION");
  const prepP = zip(paragraphsOf(prep?.en), paragraphsOf(prep?.ar));
  const coord = zip(itemsOf(c.one("COORDINATION")?.en), itemsOf(c.one("COORDINATION")?.ar));
  const mistakes = zip(itemsOf(c.one("MISTAKES")?.en), itemsOf(c.one("MISTAKES")?.ar));

  return (
    <>
      <Block id="overview" icon={MapIcon} title={{ en: "The battlefield", ar: "ساحة المعركة" }} lead={{ en: "Select a zone to see what a win is worth and how to play it.", ar: "اختار منطقة عشان تشوف الفوز فيها بكام وتلعبها إزاي." }}>
        <ZonePicker zones={z} />
        {ex && <Note tone="example" v={{ en: ex.text.replace(/^Example:\s*/i, ""), ar: exAr ? exAr.text.replace(/^مثال:\s*/, "") : null }} className="mt-5 max-w-[80ch]" />}
      </Block>

      {(challenges > 0 || stack > 0) && (
        <Block id="scoring" icon={ScrollText} title={{ en: "Round rules", ar: "قواعد الجولة" }}>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {challenges > 0 && (
              <div className="rounded-2xl bg-surface p-4">
                <Pips n={challenges} icon={Swords} cls="text-(--ev)" />
                <T v={{ en: `${challenges} challenges per round`, ar: `${challenges} تحديات في الجولة` }} as="p" className="mt-2 font-display font-extrabold text-white" />
              </div>
            )}
            {lives > 0 && (
              <div className="rounded-2xl bg-surface p-4">
                <Pips n={lives} icon={Heart} cls="fill-danger/60 text-[#ff6b7a]" />
                <T v={{ en: `${lives} lives per player`, ar: `${lives} أرواح لكل لاعب` }} as="p" className="mt-2 font-display font-extrabold text-white" />
              </div>
            )}
            <div className="rounded-2xl bg-surface p-4">
              <AssetTile src={c.assets.resources["war-drum"]} alt="War Drum" icon={Drum} className="size-10" sizes="40px" />
              <T v={{ en: "Lost challenge → War Drum", ar: "تحدي خسرته ← War Drum" }} as="p" className="mt-2 font-display font-extrabold text-white" />
            </div>
            {stack > 0 && (
              <div className="rounded-2xl bg-surface p-4">
                <p className="esports text-[1.8rem] leading-none text-(--ev2)">×{stack}</p>
                <T v={{ en: "Motivation stacks", ar: "الـMotivation بتتجمع" }} as="p" className="mt-2 font-display font-extrabold text-white" />
              </div>
            )}
          </div>
          <p className="mt-2 text-xs text-dim">
            <T v={{ en: "Illustration of the referenced rules, not live tracking of your attempts.", ar: "توضيح للقواعد اللي في المصدر، مش متابعة مباشرة لمحاولاتك." }} />
          </p>
          <ul className="mt-4 grid max-w-[80ch] gap-2">
            {ruleS.map((s, i) => (
              <li key={i} className="flex gap-2 text-[0.95rem] leading-relaxed text-text/90">
                <ScrollText className="mt-1 size-3.5 shrink-0 text-ok" />
                <T v={s} />
              </li>
            ))}
          </ul>
        </Block>
      )}

      <Block id="strategy" icon={Users} title={{ en: "Strategy", ar: "الخطة" }}>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-3">
          {prepP.map((p, i) => (
            <div key={i} className="rounded-2xl bg-surface p-4">
              <Kicker v={{ en: h3Blocks(prep?.en)[0]?.title ?? "Set up", ar: h3Blocks(prep?.ar)[0]?.title ?? null }} />
              <T v={p} as="p" className="mt-1.5 text-[0.95rem] leading-relaxed text-text/90" />
            </div>
          ))}
          {scout.map((p, i) => (
            <div key={`s${i}`} className="rounded-2xl bg-surface p-4">
              <Target className="size-5 text-(--ev)" />
              <T v={p} as="p" className="mt-1.5 text-[0.95rem] leading-relaxed text-text/90" />
            </div>
          ))}
          {coord.map((p, i) => (
            <div key={`c${i}`} className="rounded-2xl bg-(--ev2)/[0.08] p-4">
              <Users className="size-5 text-(--ev2)" />
              <T v={p} as="p" className="mt-1.5 text-[0.95rem] leading-relaxed text-text/90" />
            </div>
          ))}
        </div>
      </Block>

      {advS.length > 0 && (
        <Block id="advanced" icon={Drum} title={{ en: h3Blocks(adv?.en)[0]?.title ?? "War Drum and Motivation", ar: h3Blocks(adv?.ar)[0]?.title ?? null }}>
          <ol className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-3">
            {advS.map((s, i) => (
              <li key={i} className="flex gap-3 rounded-2xl bg-surface p-4">
                <span className="esports w-7 shrink-0 text-[1.4rem] text-(--ev)">{i + 1}</span>
                <T v={s} as="p" className="text-[0.95rem] leading-relaxed text-text/90" />
              </li>
            ))}
          </ol>
        </Block>
      )}

      <TipsMistakes tips={[]} mistakes={mistakes} />
    </>
  );
}

export const brawlLayout: EventLayout = {
  stats: (c) => {
    const z = zones(c);
    return z.length ? [{ en: `${z.length} zones · ${z.map((x) => x.merits).join(" / ")} Merits`, ar: `${z.length} مناطق · ${z.map((x) => x.merits).join(" / ")} Merits` }] : [];
  },
  nav: (c) => [{ ...NAV.overview, en: "Battlefield", ar: "الساحة" }, NAV.scoring, NAV.strategy, c.one("ADVANCED") && NAV.advanced, c.one("MISTAKES") && NAV.tips].filter((x): x is (typeof NAV)[keyof typeof NAV] => !!x),
  View,
};
