import Link from "next/link";
import { Calculator, Crosshair, HeartPulse, Shield, ShieldCheck, Swords } from "lucide-react";
import { calloutsOf, h3Blocks, itemsOf, paragraphsOf, sentences, splitLabel, tablesOf } from "@/lib/guide-doc";
import { Block, Note, T, TipsMistakes, zip } from "../kit";
import { NAV, type EventLayout, type GuideCtx } from "../ctx";
import { TROOP_ORDER } from "../troops";
import { TROOP_STYLE } from "../troop-data";
import { KillCalc, type Tier } from "./KillCalc";
import { tierColor } from "../troop-data";

function tiers(c: GuideCtx): Tier[] {
  const t = tablesOf(c.one("SCORING")?.en)[0];
  return (t?.rows ?? []).map((r) => ({ label: r[0], points: Number(r[1]) })).filter((x) => x.points > 0);
}

function Bar({ pct }: { pct: number[] }) {
  return (
    <span className="flex h-3 overflow-hidden rounded-full bg-bg" dir="ltr">
      {TROOP_ORDER.map((k, i) => (
        <span key={k} className={TROOP_STYLE[k].bar} style={{ width: `${pct[i]}%` }} />
      ))}
    </span>
  );
}

function View({ c }: { c: GuideCtx }) {
  const tl = tiers(c);
  const sc = c.one("SCORING");
  const intro = zip(paragraphsOf(sc?.en), paragraphsOf(sc?.ar));
  const ex = calloutsOf(sc?.en, "example")[0];
  const exAr = calloutsOf(sc?.ar, "example")[0];
  const st = c.one("STRATEGY");
  const routes = zip(itemsOf(st?.en), itemsOf(st?.ar)).map((r) => {
    const a = splitLabel(r.en);
    const b = r.ar ? splitLabel(r.ar) : null;
    return { label: { en: a.label ?? "", ar: b?.label ?? null }, rest: { en: a.rest, ar: b?.rest ?? null } };
  });
  const hospital = zip(
    [...routes.flatMap((r) => sentences(r.rest.en)), ...sentences(splitLabel(ex?.text ?? "").rest)].filter((s) => /hospital|costs much more/i.test(s)),
    [...routes.flatMap((r) => sentences(r.rest.ar ?? "")), ...sentences(splitLabel(exAr?.text ?? "").rest)].filter((s) => /المستشفى|بيكلفك/.test(s)),
  );
  const f = calloutsOf(c.one("FORMATIONS")?.en, "community")[0];
  const fAr = calloutsOf(c.one("FORMATIONS")?.ar, "community")[0];
  const ratios = [...(f?.text.matchAll(/(\d+)\/(\d+)\/(\d+)/g) ?? [])].map((m) => [Number(m[1]), Number(m[2]), Number(m[3])]);
  const coord = zip(itemsOf(c.one("COORDINATION")?.en), itemsOf(c.one("COORDINATION")?.ar));
  const mistakes = zip(itemsOf(c.one("MISTAKES")?.en), itemsOf(c.one("MISTAKES")?.ar));
  const icons = [Swords, Shield];

  return (
    <>
      <Block id="overview" icon={Calculator} title={{ en: "Kill points calculator", ar: "حاسبة نقاط القتل" }} lead={intro[0] ?? null}>
        {tl.length > 0 && (
          <>
            <KillCalc tiers={tl} />
            <ul className="mt-4 flex flex-wrap gap-1.5" dir="ltr" aria-label="Points per defeated soldier">
              {tl.map((t, i) => (
                <li key={t.label} className="inline-flex items-center gap-1.5 rounded-lg bg-surface py-1 pe-2.5 ps-1 text-sm">
                  <span className="rounded-md px-1.5 py-0.5 font-display text-xs font-extrabold text-white" style={{ background: tierColor(i, tl.length) }}>
                    {t.label.replace(/\s*or\s*/i, "–")}
                  </span>
                  <span className="font-bold text-white tabular-nums">{t.points}</span>
                </li>
              ))}
            </ul>
          </>
        )}
        {ex && <Note tone="example" v={{ en: splitLabel(ex.text).rest, ar: exAr ? splitLabel(exAr.text).rest : null }} className="mt-4 max-w-[80ch]" />}
      </Block>

      <Block id="strategy" icon={Crosshair} title={{ en: h3Blocks(st?.en)[0]?.title ?? "Choose a route", ar: h3Blocks(st?.ar)[0]?.title ?? null }}>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">
          {routes.map((r, i) => {
            const I = icons[i] ?? Swords;
            return (
              <div key={i} className="rounded-2xl bg-surface p-4">
                <p className="mb-2 flex items-center gap-2 font-display text-[1.05rem] font-extrabold text-white">
                  <I className="size-5 text-(--ev)" />
                  <T v={r.label} />
                </p>
                <ul className="grid gap-1.5">
                  {zip(sentences(r.rest.en), sentences(r.rest.ar ?? "")).map((s, j) => (
                    <li key={j} className="flex gap-2 text-[0.93rem] leading-relaxed text-text/90">
                      <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-(--ev)" />
                      <T v={s} />
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
        <div className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">
          {hospital.length > 0 && (
            <div className="rounded-2xl bg-surface p-4">
              <p className="mb-2 flex items-center gap-2 font-display font-extrabold text-white">
                <HeartPulse className="size-5 text-[#ff6b7a]" />
                <T v={{ en: "Hospital management", ar: "إدارة المستشفى" }} />
              </p>
              <ul className="grid gap-1.5">
                {hospital.map((s, i) => (
                  <li key={i} className="text-[0.93rem] leading-relaxed text-text/90">
                    <T v={s} />
                  </li>
                ))}
              </ul>
            </div>
          )}
          {coord.length > 0 && (
            <div className="rounded-2xl bg-ok/[0.07] p-4 ring-1 ring-ok/20 ring-inset">
              <p className="mb-2 flex items-center gap-2 font-display font-extrabold text-white">
                <ShieldCheck className="size-5 text-ok" />
                <T v={{ en: "NAP 7 reminder", ar: "تذكير NAP 7" }} />
              </p>
              <ul className="grid gap-1.5">
                {coord.map((s, i) => (
                  <li key={i} className="text-[0.93rem] leading-relaxed text-text/90">
                    <T v={s} />
                  </li>
                ))}
              </ul>
              <Link href="/nap-7" className="mt-3 inline-flex min-h-11 items-center rounded-lg bg-ok/15 px-4 font-display text-sm font-bold text-ok hover:bg-ok/25">
                <T v={{ en: "Open the NAP 7 rules", ar: "افتح قواعد NAP 7" }} />
              </Link>
            </div>
          )}
        </div>
      </Block>

      {f && (
        <Block id="formation" icon={Shield} title={{ en: "Formation tests", ar: "تجارب التشكيلة" }}>
          <div className="grid grid-cols-[minmax(0,1fr)] gap-4 md:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
            <div className="grid content-start gap-3">
              {ratios.map((r, i) => (
                <div key={i} className="rounded-2xl bg-surface p-4">
                  <p className="mb-2 flex justify-between font-display font-extrabold text-white" dir="ltr">
                    <span>{r.join("/")}</span>
                    <span className="text-xs text-dim">{TROOP_ORDER.map((k) => TROOP_STYLE[k].en[0]).join("/")}</span>
                  </p>
                  <Bar pct={r} />
                </div>
              ))}
            </div>
            <Note tone="community" v={{ en: splitLabel(f.text).rest, ar: fAr ? splitLabel(fAr.text).rest : null }} />
          </div>
        </Block>
      )}

      <TipsMistakes tips={[]} mistakes={mistakes} />
    </>
  );
}

export const keLayout: EventLayout = {
  stats: (c) => {
    const n = tiers(c).length;
    return n ? [{ en: `${n} scoring tiers`, ar: `${n} مستويات نقاط` }] : [];
  },
  nav: (c) =>
    [{ ...NAV.overview, en: "Calculator", ar: "الحاسبة" }, NAV.strategy, c.one("FORMATIONS") && NAV.formation, c.one("MISTAKES") && NAV.tips].filter((x): x is (typeof NAV)[keyof typeof NAV] => !!x),
  View,
};
