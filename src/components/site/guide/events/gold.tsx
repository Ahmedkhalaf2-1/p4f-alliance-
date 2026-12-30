import Image from "next/image";
import { ArrowRight, Box, Coins, Footprints, Gem, Hourglass, MapPin, Package, Pickaxe, Timer, Wrench } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { calloutsOf, h3Blocks, itemsOf, paragraphsOf, sentences, tablesOf } from "@/lib/guide-doc";
import { AssetTile, Block, Kicker, Note, T, TipsMistakes, zip } from "../kit";
import { NAV, mentioning, type EventLayout, type GuideCtx } from "../ctx";

const GEAR: { key: string; name: string; icon: typeof Box }[] = [
  { key: "supply-cart", name: "Supply Cart", icon: Package },
  { key: "lava-waders", name: "Lava Waders", icon: Footprints },
  { key: "miners-toolkit", name: "Miner's Toolkit", icon: Wrench },
  { key: "time-shifter", name: "Time Shifter", icon: Hourglass },
  { key: "radiant-minecart", name: "Radiant Minecart", icon: Gem },
  { key: "infinity-chest", name: "Infinity Chest", icon: Box },
];

/** "Minutes 10, 11, 12" → "10–12 MIN", "Preparation, first 3 minutes" → "00–03 MIN", "Last 7 minutes" → "FINAL 7 MIN". */
function marker(label: string, lang: "en" | "ar"): string | null {
  const min = lang === "ar" ? "د" : "MIN";
  const pad = (n: string) => n.padStart(2, "0");
  let m = label.match(/minutes?\s+(\d+)(?:,\s*\d+)*,\s*(\d+)/i);
  if (m) return `${pad(m[1])}–${pad(m[2])} ${min}`;
  m = label.match(/first\s+(\d+)\s+minutes?/i);
  if (m) return `00–${pad(m[1])} ${min}`;
  m = label.match(/last\s+(\d+)\s+minutes?/i);
  if (m) return lang === "ar" ? `آخر ${m[1]} ${min}` : `FINAL ${m[1]} ${min}`;
  return null;
}

function View({ c }: { c: GuideCtx }) {
  const strat = c.one("STRATEGY");
  const tl = tablesOf(strat?.en).find((t) => t.timeline) ?? tablesOf(strat?.en)[0];
  const tlAr = tablesOf(strat?.ar).find((t) => t.timeline) ?? tablesOf(strat?.ar)[0];
  const route = (tl?.rows ?? []).map((r, i) => ({ label: r[0], labelAr: tlAr?.rows[i]?.[0] ?? null, action: { en: r[1] ?? "", ar: tlAr?.rows[i]?.[1] ?? null } }));
  const routeNote = zip(paragraphsOf(strat?.en), paragraphsOf(strat?.ar));
  const tip = calloutsOf(strat?.en, "tip")[0];
  const tipAr = calloutsOf(strat?.ar, "tip")[0];

  const prep = c.one("PREPARATION");
  const gearP = paragraphsOf(prep?.en).join(" ");
  const gearPAr = paragraphsOf(prep?.ar).join(" ");
  const gearS = zip(sentences(gearP), sentences(gearPAr));
  const gearNotes = gearS.slice(1).filter((s) => !GEAR.some((g) => s.en.includes(g.name)) || /^Buy/i.test(s.en));
  const order = gearS[0];

  const sc = c.one("SCORING");
  const rule = calloutsOf(sc?.en, "rule")[0];
  const ruleAr = calloutsOf(sc?.ar, "rule")[0];
  const ex = calloutsOf(sc?.en, "example")[0];
  const exAr = calloutsOf(sc?.ar, "example")[0];
  const rate = Number(rule?.text.match(/(\d[\d,]*)\s*gold\/sec/i)?.[1]?.replace(/,/g, "") ?? NaN);
  const mineMax = Number(rule?.text.match(/–\s*(\d[\d,]*)/)?.[1]?.replace(/,/g, "") ?? NaN);
  const adv = zip(itemsOf(c.one("ADVANCED")?.en), itemsOf(c.one("ADVANCED")?.ar));
  const mistakes = zip(itemsOf(c.one("MISTAKES")?.en), itemsOf(c.one("MISTAKES")?.ar));

  const pool = (rows: string[], extra: string[]) => [...rows, ...extra].flatMap((t) => sentences(t));
  const relocEn = pool(route.map((r) => r.action.en), [tip?.text ?? "", gearP]).filter((x) => /relocat/i.test(x));
  const relocAr = pool(route.map((r) => r.action.ar ?? ""), [tipAr?.text ?? "", gearPAr]).filter((x) => /انقل|النقل|نقلة|بتنقل/.test(x));
  const map = c.assets.maps["volcano-island"];

  return (
    <>
      <Block id="overview" icon={Timer} title={{ en: h3Blocks(strat?.en)[0]?.title ?? "Volcano Island route", ar: h3Blocks(strat?.ar)[0]?.title ?? null }}>
        {map && (
          <div className="relative mb-5 aspect-video overflow-hidden rounded-2xl">
            <Image src={map} alt="Volcano Island map" fill sizes="(min-width:1400px) 1320px, 100vw" className="object-cover" />
          </div>
        )}
        <ol className="relative grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2 xl:grid-cols-3">
          {route.map((r, i) => {
            const wave = /minutes?\s+\d+,/i.test(r.label);
            const mEn = marker(r.label, "en");
            const mAr = marker(r.label, "ar");
            return (
              <li key={i} className={cn("rounded-2xl p-4", wave ? "bg-[linear-gradient(160deg,color-mix(in_oklab,var(--ev)_18%,transparent),transparent)] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--ev)_45%,transparent)]" : "bg-surface")}>
                <p className={cn("font-display text-[1.25rem] font-extrabold tracking-wide tabular-nums", wave ? "text-(--ev)" : "text-white")} dir="ltr">
                  {mEn ? <T v={{ en: mEn, ar: mAr }} /> : <T v={{ en: r.label.toUpperCase(), ar: r.labelAr }} />}
                </p>
                {wave && (
                  <p className="mt-0.5 flex items-center gap-1.5 text-xs font-bold tracking-wide text-(--ev)/80 uppercase">
                    <Coins className="size-3.5" />
                    Underground Troves
                  </p>
                )}
                <T v={r.action} as="p" className="mt-2 text-[0.93rem] leading-relaxed text-text/90" />
              </li>
            );
          })}
        </ol>
        <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-2">
          {routeNote.map((p, i) => (
            <Note key={i} tone="rule" v={p} />
          ))}
          {tip && <Note tone="tip" v={{ en: tip.text, ar: tipAr?.text ?? null }} />}
        </div>
      </Block>

      <Block id="formation" icon={Package} title={{ en: h3Blocks(prep?.en)[0]?.title ?? "Gear path", ar: h3Blocks(prep?.ar)[0]?.title ?? null }} lead={gearNotes.find((s) => /^Buy/i.test(s.en)) ?? null}>
        <ol className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6" aria-label={order?.en}>
          {GEAR.map((g, i) => {
            const note = zip(mentioning(gearP, g.name).filter((s) => !s.includes("→")), mentioning(gearPAr, g.name).filter((s) => !s.includes("←")))[0];
            return (
              <li key={g.key} className="relative rounded-2xl bg-surface p-3 text-center transition-transform duration-200 hover:-translate-y-1">
                <span className="absolute start-2.5 top-2 font-display text-xs font-extrabold text-(--ev)/70">{i + 1}</span>
                <AssetTile src={c.assets.equipment[g.key]} alt={g.name} icon={g.icon} className="mx-auto size-16 sm:size-20" sizes="80px" />
                <p className="mt-2 font-display text-[0.92rem] leading-tight font-extrabold text-white">{g.name}</p>
                {note && <T v={note} as="p" className="mt-1 text-[0.8rem] leading-snug text-muted" />}
                {i < GEAR.length - 1 && <ArrowRight aria-hidden className="absolute top-1/2 -end-2.5 z-10 hidden size-4 -translate-y-1/2 text-(--ev) lg:block rtl:rotate-180" />}
              </li>
            );
          })}
        </ol>
      </Block>

      <Block id="strategy" icon={Pickaxe} title={{ en: "Strategy", ar: "الخطة" }}>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-5 lg:grid-cols-2">
          <div>
            <Kicker v={{ en: "Treasure priorities", ar: "أولويات الكنوز" }} className="mb-2.5" />
            <div className="grid gap-2.5">
              {rule && <Note tone="rule" v={{ en: rule.text, ar: ruleAr?.text ?? null }} />}
              {Number.isFinite(rate) && Number.isFinite(mineMax) && (
                <div className="rounded-2xl bg-surface p-4" dir="ltr">
                  {[
                    { l: { en: "Underground Trove", ar: "Underground Trove" }, v: rate, cls: "bg-(--ev)" },
                    { l: { en: "Best mine", ar: "أحسن منجم" }, v: mineMax, cls: "bg-(--ev)/35" },
                  ].map((b) => (
                    <div key={b.v} className="mb-2 last:mb-0">
                      <p className="flex justify-between text-sm">
                        <T v={b.l} className="font-semibold text-text" />
                        <span className="font-bold text-white tabular-nums">{b.v.toLocaleString("en-US")} /s</span>
                      </p>
                      <span className="mt-1 block h-2.5 overflow-hidden rounded-full bg-bg">
                        <span className={cn("block h-full rounded-full", b.cls)} style={{ width: `${(b.v / rate) * 100}%` }} />
                      </span>
                    </div>
                  ))}
                </div>
              )}
              {ex && <Note tone="example" v={{ en: ex.text, ar: exAr?.text ?? null }} />}
              {adv.map((a, i) => (
                <Note key={i} tone="tip" v={a} />
              ))}
            </div>
          </div>
          {relocEn.length > 0 && (
            <div>
              <Kicker v={{ en: "Relocation", ar: "النقل" }} className="mb-2.5" />
              {([["en", relocEn], ["ar", relocAr]] as const).map(([lg, list]) => (
                <ol key={lg} className={cn("grid gap-2.5", relocAr.length ? `lang-${lg}` : "")} lang={lg} dir={lg === "ar" ? "rtl" : "ltr"}>
                  {list.map((x, i) => (
                    <li key={i} className="flex gap-3 rounded-xl bg-surface p-3.5">
                      <MapPin className="mt-0.5 size-4 shrink-0 text-(--ev)" />
                      <p className="text-[0.95rem] leading-relaxed text-text/90">{x}</p>
                    </li>
                  ))}
                </ol>
              ))}
            </div>
          )}
        </div>
      </Block>

      <TipsMistakes tips={[]} mistakes={mistakes} />
    </>
  );
}

export const goldLayout: EventLayout = {
  stats: (c) => {
    const n = tablesOf(c.one("STRATEGY")?.en)[0]?.rows.filter((r) => /minutes?\s+\d+,/i.test(r[0])).length ?? 0;
    return n ? [{ en: `${n} Underground Trove waves`, ar: `${n} موجات Underground Troves` }] : [];
  },
  nav: (c) =>
    [{ ...NAV.overview, en: "Timeline", ar: "الخط الزمني" }, c.one("PREPARATION") && { ...NAV.formation, en: "Gear", ar: "المعدات" }, NAV.strategy, c.one("MISTAKES") && NAV.tips].filter(
      (x): x is (typeof NAV)[keyof typeof NAV] => !!x,
    ),
  View,
};
