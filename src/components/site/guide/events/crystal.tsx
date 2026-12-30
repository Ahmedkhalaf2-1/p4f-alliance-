import Image from "next/image";
import { Building2, Castle, Crown, Gem, Hammer, Pickaxe, Shield, Swords, Trophy, Zap } from "lucide-react";
import { calloutsOf, itemsOf, sentences, splitLabel } from "@/lib/guide-doc";
import { AssetTile, Block, Note, T, TipsMistakes, zip, type L } from "../kit";
import { Tabs } from "../Tabs";
import { NAV, mentioning, type EventLayout, type GuideCtx } from "../ctx";

const BUILDINGS: { key: string; name: string; icon: typeof Castle }[] = [
  { key: "ironhold", name: "Ironholds", icon: Castle },
  { key: "crystal-prison", name: "Crystal Prisons", icon: Gem },
  { key: "refinement-center", name: "Refinement Center", icon: Building2 },
  { key: "energy-hub", name: "Energy Hub", icon: Zap },
  { key: "crystal-ironprison", name: "Crystal Ironprison", icon: Crown },
  { key: "pillbox", name: "Pillbox", icon: Shield },
  { key: "bomber-command-center", name: "Bomber Command Center", icon: Swords },
];
const ROLE_ICON = [Crown, Swords, Pickaxe];

/** "Opening: text" → { label, rest } */
const phase = (s: string) => {
  const m = s.match(/^([^:：]{2,30})[:：]\s*([\s\S]*)$/);
  return m ? { label: m[1], rest: m[2] } : { label: "", rest: s };
};

function View({ c }: { c: GuideCtx }) {
  const prep = c.one("PREPARATION");
  const roles = zip(itemsOf(prep?.en), itemsOf(prep?.ar));
  const strat = c.one("STRATEGY");
  const steps = zip(itemsOf(strat?.en, "ol"), itemsOf(strat?.ar, "ol"));
  const textEn = steps.map((s) => s.en).join(" ");
  const textAr = steps.map((s) => s.ar ?? "").join(" ");
  const sc = c.one("SCORING");
  const rule = calloutsOf(sc?.en, "rule")[0];
  const ruleAr = calloutsOf(sc?.ar, "rule")[0];
  const ex = calloutsOf(sc?.en, "example")[0];
  const exAr = calloutsOf(sc?.ar, "example")[0];
  const nums = (ex?.text.match(/\d[\d,]*/g) ?? []).map((n) => Number(n.replace(/,/g, "")));
  const mistakes = zip(itemsOf(c.one("MISTAKES")?.en), itemsOf(c.one("MISTAKES")?.ar));
  const coord = zip(itemsOf(c.one("COORDINATION")?.en), itemsOf(c.one("COORDINATION")?.ar));
  const map = c.assets.maps["crystal-clash"];

  const roleName = (s: string) => s.split(/\s+/).slice(0, 2).join(" ");

  return (
    <>
      <Block id="overview" icon={Crown} title={{ en: "Pick your role", ar: "اختار دورك" }}>
        {roles.length > 0 && (
          <Tabs
            label="Crystal Clash role"
            tabs={roles.map((r, i) => {
              const I = ROLE_ICON[i] ?? Hammer;
              return { id: `r${i}`, en: roleName(r.en), ar: r.ar ? roleName(r.ar.replace(/^الـ/, "")) : null, icon: <I className="size-5" /> };
            })}
            panels={roles.map((r, i) => (
              <div key={i} className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
                <ul className="grid content-start gap-2">
                  {zip(sentences(r.en), sentences(r.ar ?? "")).map((s, j) => (
                    <li key={j} className="flex gap-3 rounded-xl bg-surface p-3.5 text-[0.97rem] leading-relaxed text-text/90">
                      <span className="esports w-6 shrink-0 text-[1.15rem] text-(--ev)">{j + 1}</span>
                      <T v={s} />
                    </li>
                  ))}
                </ul>
                <div className="grid content-start gap-2">
                  {coord.map((x, j) => (
                    <Note key={j} tone="tip" v={x} />
                  ))}
                </div>
              </div>
            ))}
          />
        )}
      </Block>

      <Block id="strategy" icon={Swords} title={{ en: "Phase by phase", ar: "مرحلة بمرحلة" }}>
        <ol className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2 xl:grid-cols-4">
          {steps.map((s, i) => {
            const a = phase(s.en);
            const b = phase(s.ar ?? "");
            return (
              <li key={i} className="relative rounded-2xl bg-surface p-4">
                <span className="esports text-[2.2rem] leading-none text-(--ev)/35">{String(i + 1).padStart(2, "0")}</span>
                <T v={{ en: a.label, ar: b.label || null }} as="p" className="mt-1 font-display text-[1.05rem] font-extrabold text-white" />
                <T v={{ en: a.rest, ar: b.rest || null }} as="p" className="mt-1.5 text-[0.93rem] leading-relaxed text-text/85" />
              </li>
            );
          })}
        </ol>

        <h4 className="mt-8 mb-3 font-display text-[1.05rem] font-extrabold text-white">
          <T v={{ en: "Objectives on the battlefield", ar: "أهداف ساحة المعركة" }} />
        </h4>
        {map && (
          <div className="relative mb-4 aspect-video overflow-hidden rounded-2xl">
            <Image src={map} alt="Crystal Clash battlefield map" fill sizes="(min-width:1400px) 1320px, 100vw" className="object-cover" />
          </div>
        )}
        <ul className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {BUILDINGS.map((b) => {
            const en = mentioning(textEn, b.name.replace(/s$/, ""));
            const ar = mentioning(textAr, b.name.replace(/s$/, ""));
            if (!en.length) return null;
            return (
              <li key={b.key} className="flex gap-3 rounded-2xl bg-surface p-3.5 transition-transform duration-200 hover:-translate-y-1">
                <AssetTile src={c.assets.buildings[b.key]} alt={b.name} icon={b.icon} className="size-14 shrink-0" sizes="56px" />
                <div className="min-w-0">
                  <p className="font-display font-extrabold text-white">{b.name}</p>
                  <T v={{ en: en[0], ar: ar[0] ?? null }} as="p" className="mt-0.5 text-[0.86rem] leading-snug text-muted" />
                </div>
              </li>
            );
          })}
        </ul>
      </Block>

      {(rule || ex) && (
        <Block id="scoring" icon={Trophy} title={{ en: "Crystal collection", ar: "جمع الكريستال" }}>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 lg:grid-cols-2">
            {rule && <Note tone="rule" v={{ en: rule.text, ar: ruleAr?.text ?? null }} />}
            {ex && (
              <div className="rounded-2xl bg-surface p-4">
                <T v={{ en: splitLabel(ex.text).rest, ar: exAr ? splitLabel(exAr.text).rest : null }} as="p" className="text-[0.95rem] text-text/90" />
                {nums.length >= 2 && nums[0] > nums[1] && (
                  <div className="mt-3" dir="ltr">
                    <div className="flex h-9 overflow-hidden rounded-lg font-display text-sm font-extrabold">
                      <span className="grid place-items-center bg-(--ev)/70 text-[#00170d]" style={{ width: `${((nums[0] - nums[1]) / nums[0]) * 100}%` }}>
                        {(nums[0] - nums[1]).toLocaleString("en-US")}
                      </span>
                      <span className="grid place-items-center bg-(--ev)/20 text-white" style={{ width: `${(nums[1] / nums[0]) * 100}%` }}>
                        {nums[1].toLocaleString("en-US")}
                      </span>
                    </div>
                    <p className="mt-1.5 flex justify-between text-xs text-dim">
                      <T v={{ en: "Permanent", ar: "دائم" }} />
                      <T v={{ en: "Temporary", ar: "مؤقت" }} />
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </Block>
      )}

      <TipsMistakes tips={[]} mistakes={mistakes} />
    </>
  );
}

export const crystalLayout: EventLayout = {
  stats: (c) => {
    const n = itemsOf(c.one("PREPARATION")?.en).length;
    const p = itemsOf(c.one("STRATEGY")?.en, "ol").length;
    const out: L[] = [];
    if (n > 0) out.push({ en: `${n} roles`, ar: `${n} أدوار` });
    if (p > 0) out.push({ en: `${p} phases`, ar: `${p} مراحل` });
    return out;
  },
  nav: (c) => [{ ...NAV.overview, en: "Roles", ar: "الأدوار" }, NAV.strategy, c.one("SCORING") && NAV.scoring, c.one("MISTAKES") && NAV.tips].filter((x): x is (typeof NAV)[keyof typeof NAV] => !!x),
  View,
};
