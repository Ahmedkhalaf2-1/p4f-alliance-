"use client";

import { CalcError, cost, gear, gearIndex, reach, totals, type GearData } from "@/lib/calc/core";
import { useCalcData } from "@/lib/calc/data";
import { fmt } from "@/lib/calc/util";
import { Answer, Card, CopyPlan, DraftBar, Grid2, ModeSeg, Note, NumField, ResTable, SelectField, SourceLink, ToolLayout, useDraft, useSeason, useT } from "./ui";

type G = { piece: string; q: number; l: number | null; Q: number; L: number | null; r: number; R: number; owned: Record<string, number | null>; parts: Record<string, number | null>; mode: "target" | "inventory" };
const INIT: G = { piece: "", q: 1, l: 0, Q: 1, L: 20, r: 0, R: 0, owned: {}, parts: {}, mode: "target" };

export function GearTool() {
  const { t } = useT();
  const d = useDraft<G>("gear", INIT);
  const v = d.value;
  const g = useCalcData<GearData>("gear");
  const { season, showAll } = useSeason();
  // Post-100 progression (Legendary T1 and above) is not exposed automatically to Season 1.
  const hidePost100 = !showAll && season != null && season <= 1;
  const quals = g.qualities.filter((q) => !hidePost100 || q.quality <= 5);
  const qOpts = quals.map((q) => ({ value: q.quality, label: q.label }));
  const levelsOf = (q: number) => g.path.filter((x) => x[0] === q).map((x) => x[1]);
  const rangeHint = (q: number) => {
    const ls = levelsOf(q);
    return ls.length ? `${ls[0]}–${ls[ls.length - 1]}` : "";
  };
  const a = v.l != null ? gearIndex(g, v.q, v.l) : -1;
  const b = v.L != null ? gearIndex(g, v.Q, v.L) : -1;

  let path: { exp?: number; magnets?: number; coils?: number } | null = null;
  let refine: { gears?: number; magnets?: number } = {};
  let err = "";
  if (a < 0) err = t(`Current level must be ${rangeHint(v.q)} for this quality.`, `الليفل الحالي لازم يكون ${rangeHint(v.q)} للجودة دي.`);
  else if (b < 0) err = t(`Target level must be ${rangeHint(v.Q)} for this quality.`, `ليفل الهدف لازم يكون ${rangeHint(v.Q)} للجودة دي.`);
  else if (b < a) err = t("Target must be at or above current.", "الهدف لازم يكون أعلى من الحالي أو زيه.");
  else {
    try {
      path = gear(g, v.q, v.l!, v.Q, v.L!);
      refine = cost(g.refine, v.r, v.R);
    } catch (e) {
      if (!(e instanceof CalcError)) throw e;
      err = t("Reform target must be at or above current (0–20).", "هدف الإصلاح لازم يكون أعلى من الحالي أو زيه (0–20).");
    }
  }
  const blockers: string[] = [];
  if (!err) {
    if (v.R > v.r && Math.max(v.l ?? 0, v.L ?? 0) < g.refineFromLv) blockers.push(t(`Reform opens at equipment level ${g.refineFromLv}.`, `الإصلاح بيفتح عند ليفل ${g.refineFromLv} للمعدة.`));
    for (let q = v.q; q < v.Q; q++) {
      const need = g.promoteRefine[String(q)];
      if (need != null && v.R < need) {
        const lab = g.qualities.find((x) => x.quality === q)?.label;
        blockers.push(t(`Promoting out of ${lab} needs reform ${need}; your reform target is ${v.R}.`, `الترقية من ${lab} محتاجة إصلاح ${need}؛ هدفك ${v.R}.`));
      }
    }
  }
  const req = path ? totals([{ exp: path.exp ?? 0, magnets: path.magnets ?? 0, coils: path.coils ?? 0 }, { gears: refine.gears ?? 0, magnets: refine.magnets ?? 0 }]) : {};
  const partsExp = g.expItems.reduce((s, it) => s + (v.parts[it.name] ?? 0) * it.exp, 0);
  const owned: Record<string, number> = Object.fromEntries(Object.entries(v.owned).map(([k, n]) => [k, n ?? 0]));
  owned.exp = (v.owned.exp ?? 0) + partsExp;
  const rows = Object.entries(req).map(([key, required]) => ({ key, required, owned: owned[key] ?? null }));
  const short = rows.filter((r) => r.required > (r.owned ?? 0));
  const expMissing = Math.max(0, (req.exp ?? 0) - (owned.exp ?? 0));

  // Inventory mode: furthest state along the quality path with the entered materials.
  let reached: number | null = null;
  if (a >= 0) {
    const pathRows = g.path.map(([, , e, m, c]) => ({ exp: e, magnets: m, coils: c }));
    reached = Math.min(g.path.length - 1, reach(pathRows, a, { exp: owned.exp ?? 0, magnets: owned.magnets ?? 0, coils: owned.coils ?? 0 }));
  }
  const qLabel = (q: number) => g.qualities.find((x) => x.quality === q)?.label ?? String(q);
  const reachedRow = reached != null ? g.path[reached] : null;

  const copy = () =>
    [
      `${t("Hero Equipment", "معدات الأبطال")}: ${qLabel(v.q)} ${v.l} → ${qLabel(v.Q)} ${v.L} · ${t("reform", "إصلاح")} ${v.r} → ${v.R}`,
      ...rows.filter((r) => r.required).map((r) => `• ${r.key}: ${fmt(r.required)}${r.required > (r.owned ?? 0) ? ` (${t("missing", "ناقص")} ${fmt(r.required - (r.owned ?? 0))})` : ""}`),
      ...blockers.map((b) => `! ${b}`),
    ].join("\n");

  return (
    <ToolLayout
      inputs={
        <>
          <ModeSeg value={v.mode} onChange={(mode) => d.update({ mode })} />
          <Card title={t("Equipment", "المعدة")}>
            <div className="space-y-3">
              <SelectField label={t("Piece (label only)", "القطعة (للاسم بس)")} value={v.piece} onChange={(piece) => d.update({ piece })} options={[{ value: "", label: t("Any piece", "أي قطعة") }, ...g.pieces.map((p) => ({ value: p.id, label: p.label }))]} hint={t("All pieces share the same cost path.", "كل القطع ليها نفس مسار التكلفة.")} />
              <Grid2>
                <SelectField label={t("Current quality", "الجودة الحالية")} value={v.q} onChange={(q) => d.update({ q, l: levelsOf(q)[0] ?? 0 })} options={qOpts} />
                <NumField label={t("Current level", "الليفل الحالي")} value={v.l} hint={rangeHint(v.q)} onChange={(l) => d.update({ l })} />
              </Grid2>
              {v.mode === "target" && (
                <Grid2>
                  <SelectField label={t("Target quality", "جودة الهدف")} value={v.Q} onChange={(Q) => d.update({ Q, L: levelsOf(Q).at(-1) ?? 0 })} options={qOpts.filter((o) => o.value >= v.q)} />
                  <NumField label={t("Target level", "ليفل الهدف")} value={v.L} hint={rangeHint(v.Q)} onChange={(L) => d.update({ L })} />
                </Grid2>
              )}
              {v.mode === "target" && (
                <Grid2>
                  <SelectField label={t("Current reform", "الإصلاح الحالي")} value={v.r} onChange={(r) => d.update({ r, R: Math.max(r, v.R) })} options={Array.from({ length: g.refine.length + 1 }, (_, i) => ({ value: i, label: String(i) }))} />
                  <SelectField label={t("Target reform", "هدف الإصلاح")} value={v.R} onChange={(R) => d.update({ R })} options={Array.from({ length: g.refine.length + 1 }, (_, i) => ({ value: i, label: String(i) })).filter((o) => o.value >= v.r)} />
                </Grid2>
              )}
            </div>
          </Card>
          <Card title={t("Equipment Parts you own", "قطع المعدات اللي عندك")}>
            <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-[repeat(3,minmax(0,1fr))]">
              {g.expItems.map((it) => (
                <NumField key={it.name} label={it.name} value={v.parts[it.name] ?? null} onChange={(n) => d.update({ parts: { ...v.parts, [it.name]: n } })} />
              ))}
            </div>
            {v.mode === "inventory" && (
              <div className="mt-3 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3">
                <NumField label={t("Loose Equipment EXP", "خبرة معدات سايبة")} value={v.owned.exp ?? null} onChange={(n) => d.update({ owned: { ...v.owned, exp: n } })} />
                <NumField label={t("Magnets", "مغناطيس")} value={v.owned.magnets ?? null} onChange={(n) => d.update({ owned: { ...v.owned, magnets: n } })} />
                <NumField label="Potential Coil" value={v.owned.coils ?? null} onChange={(n) => d.update({ owned: { ...v.owned, coils: n } })} />
              </div>
            )}
          </Card>
          <DraftBar saved={d.saved} onSave={d.save} onReset={d.reset} />
        </>
      }
      summary={
        <>
          {v.mode === "inventory" ? (
            reachedRow ? (
              <Answer tone="ok" sub={reached != null && reached < g.path.length - 1 ? t(`Next step needs ${fmt(g.path[reached][2])} EXP, ${fmt(g.path[reached][3])} Magnets, ${fmt(g.path[reached][4])} Potential Coils.`, `الخطوة الجاية محتاجة ${fmt(g.path[reached][2])} خبرة و ${fmt(g.path[reached][3])} مغناطيس و ${fmt(g.path[reached][4])} ملف.`) : undefined}>
                {t(`You can reach ${qLabel(reachedRow[0])} level ${reachedRow[1]}`, `تقدر توصل ${qLabel(reachedRow[0])} ليفل ${reachedRow[1]}`)}
              </Answer>
            ) : (
              <Answer tone="blocked">{err}</Answer>
            )
          ) : err ? (
            <Answer tone="blocked">{err}</Answer>
          ) : (
            <Answer tone={blockers.length ? "blocked" : short.length ? "short" : "ok"}>
              {blockers[0] ?? (short.length ? t(`${short.length} material${short.length > 1 ? "s" : ""} short`, `ناقصك ${short.length} مادة`) : t("You have everything for this upgrade.", "عندك كل حاجة للترقية دي."))}
            </Answer>
          )}
          {v.mode === "target" && !err && (
            <Card title={t("Materials", "المواد")} aside={<CopyPlan text={copy} />}>
              <ResTable rows={rows} onOwned={(k, n) => d.update({ owned: { ...v.owned, [k]: k === "exp" ? n : n } })} />
              {expMissing > 0 && (
                <p className="mt-2 text-[0.8rem] text-muted">
                  {t("Missing EXP equals any one of: ", "الخبرة الناقصة تساوي واحدة من: ")}
                  {g.expItems.map((it) => `${fmt(Math.ceil(expMissing / it.exp))} × ${it.name}`).join(" · ")}
                </p>
              )}
              {blockers.slice(1).map((b) => (
                <Note key={b} kind="warn">
                  {b}
                </Note>
              ))}
            </Card>
          )}
          <Note kind="warn">
            {t(
              "Reform costs are disputed: LOJ Wiki and loj.dookee.ru give 4,200 Precision Gears and 11,000 Magnets for reform 0→20; lojxlab.com quotes 4,260 and 11,220. This uses the Wiki series and needs confirmation in game.",
              "تكلفة الإصلاح عليها خلاف: LOJ Wiki و loj.dookee.ru بيقولوا 4,200 ترس و 11,000 مغناطيس من 0 لـ 20؛ و lojxlab.com بيقول 4,260 و 11,220. هنا بنستخدم أرقام الويكي ومحتاجة تأكيد من اللعبة.",
            )}
          </Note>
          {hidePost100 && <Note>{t("Legendary T1 and above are hidden for Season 1. Turn on “Show all seasons” to plan them.", "Legendary T1 وأعلى مخفية لموسم 1. فعّل «اعرض كل المواسم» علشان تخطط ليها.")}</Note>}
          <SourceLink slug="gear" />
        </>
      }
    />
  );
}
