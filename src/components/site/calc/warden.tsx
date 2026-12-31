"use client";

import { CalcError, armor, satellite, totals, type ArmorData, type SatData } from "@/lib/calc/core";
import { itemLabel, useCalcData } from "@/lib/calc/data";
import { fmt } from "@/lib/calc/util";
import { Answer, Card, CopyPlan, DraftBar, Grid2, Note, NumField, ResTable, SelectField, SourceLink, Stat, Toggle, ToolLayout, useDraft, useT } from "./ui";

type A = { id: number; a: number | null; b: number | null; broken: boolean; buyAtTarget: boolean; owned: Record<string, number | null> };

export function ArmorTool() {
  const { t, ar } = useT();
  const data = useCalcData<ArmorData>("prisoner-armor");
  const d = useDraft<A>("prisoner-armor", { id: data.armors[0].id, a: 0, b: null, broken: false, buyAtTarget: false, owned: {} });
  const v = d.value;
  const p = data.armors.find((x) => x.id === v.id)!;
  const curve = data.curves[String(p.cap)];
  const isThreshold = (lv: number | null) => lv != null && curve.break[String(lv)] != null;
  let req: Record<string, number> | null = null;
  let err = "";
  if (v.a != null && v.b != null) {
    if (v.b < Math.max(1, v.a)) err = t("Target must be above current (and at least 1).", "الهدف لازم يكون أعلى من الحالي (وأقل حاجة 1).");
    else if (v.b > p.cap) err = t(`This armor is capped at ${p.cap}.`, `الدرع ده أقصاه ${p.cap}.`);
    else
      try {
        const base = armor(data, v.id, v.a, v.b, v.broken && isThreshold(v.a));
        req = v.buyAtTarget && isThreshold(v.b) ? totals([base, curve.break[String(v.b)]]) : base;
      } catch (e) {
        if (!(e instanceof CalcError)) throw e;
        err = t("Check the levels.", "راجع الليفلات.");
      }
  }
  const rows = ["m27", "i90064", "i90065"].map((key) => ({ key, required: req?.[key] ?? 0, owned: v.owned[key] ?? null }));
  const short = rows.filter((r) => r.required > (r.owned ?? 0));
  const opts = (min: number, max: number) => Array.from({ length: max - min + 1 }, (_, i) => min + i).map((lv) => ({ value: lv, label: lv === 0 ? t("Locked", "مقفول") : `Lv.${lv}${isThreshold(lv) ? " ◆" : ""}` }));
  const copy = () => [`${p.label}: ${v.a === 0 ? t("Locked", "مقفول") : `Lv.${v.a}`} → Lv.${v.b}`, ...rows.filter((r) => r.required).map((r) => `• ${itemLabel(r.key, ar)}: ${fmt(r.required)}`)].join("\n");

  return (
    <ToolLayout
      inputs={
        <>
          <Card title={t("Armor", "الدرع")}>
            <div className="space-y-3">
              <SelectField label={t("Armor", "الدرع")} value={v.id} onChange={(id) => d.update({ id, a: 0, b: null })} options={data.armors.map((x) => ({ value: x.id, label: `${x.label} · ${t("cap", "أقصى")} ${x.cap}` }))} />
              <Grid2>
                <SelectField label={t("Current", "الحالي")} value={v.a ?? 0} onChange={(a) => d.update({ a, b: v.b != null && v.b <= a ? null : v.b })} options={opts(0, p.cap)} />
                <SelectField label={t("Target", "الهدف")} value={v.b ?? -1} onChange={(b) => d.update({ b: b < 0 ? null : b })} options={[{ value: -1, label: "—" }, ...opts(Math.max(1, (v.a ?? 0) + 1), p.cap)]} />
              </Grid2>
              {isThreshold(v.a) && v.a! > 0 && <Toggle checked={v.broken} onChange={(broken) => d.update({ broken })} label={t(`Breakthrough at Lv.${v.a} already done`, `اختراق ليفل ${v.a} خلصته خلاص`)} />}
              {isThreshold(v.b) && <Toggle checked={v.buyAtTarget} onChange={(buyAtTarget) => d.update({ buyAtTarget })} label={t(`Also buy the breakthrough at Lv.${v.b}`, `اشتري كمان اختراق ليفل ${v.b}`)} hint={t("Without gaining a level.", "من غير ما تزود ليفل.")} />}
              <p className="text-[0.74rem] text-dim">◆ {t("breakthrough level", "ليفل اختراق")}</p>
            </div>
          </Card>
          <DraftBar saved={d.saved} onSave={d.save} onReset={d.reset} />
        </>
      }
      summary={
        <>
          {err ? (
            <Answer tone="blocked">{err}</Answer>
          ) : !req ? (
            <Answer tone="info">{t("Choose a target level.", "اختار ليفل الهدف.")}</Answer>
          ) : (
            <Answer tone={short.length ? "short" : "ok"}>{short.length ? t(`${short.length} material${short.length > 1 ? "s" : ""} short`, `ناقصك ${short.length} مادة`) : t("You have everything for this upgrade.", "عندك كل حاجة للترقية دي.")}</Answer>
          )}
          {req && (
            <Card title={t("Materials", "المواد")} aside={<CopyPlan text={copy} />}>
              <ResTable rows={rows} onOwned={(k, n) => d.update({ owned: { ...v.owned, [k]: n } })} />
              {v.a === 0 && <p className="mt-2 text-[0.78rem] text-dim">{t("Includes the unlock.", "شامل الفتح.")}</p>}
            </Card>
          )}
          <SourceLink slug="prisoner-armor" />
        </>
      }
    />
  );
}

type S = { id: number; a: number | null; b: number | null; broken: boolean; terminal: boolean; disks: number | null; chips: number | null; coins: number | null };

export function SatelliteTool() {
  const { t } = useT();
  const data = useCalcData<SatData>("satellite");
  const d = useDraft<S>("satellite", { id: data.sats[0].id, a: 0, b: null, broken: false, terminal: false, disks: null, chips: null, coins: null });
  const v = d.value;
  const s = data.sats.find((x) => x.id === v.id)!;
  const g = data.groups[s.group];
  const threshold = (lv: number | null) => lv != null && g.break[String(lv)] != null;
  const terminalChips = g.break[String(s.max)] ?? null;
  let r: ReturnType<typeof satellite> | null = null;
  let err = "";
  if (v.a != null && v.b != null) {
    if (v.b < v.a || v.b < 1) err = t("Target must be at or above current.", "الهدف لازم يكون أعلى من الحالي أو زيه.");
    else
      try {
        r = satellite(data, v.id, v.a, v.b, v.broken && threshold(v.a));
      } catch (e) {
        if (!(e instanceof CalcError)) throw e;
        err = t(`This satellite is capped at ${s.max}.`, `القمر ده أقصاه ${s.max}.`);
      }
  }
  const chipsNeed = r ? r.chips + (v.terminal && v.b === s.max && terminalChips ? terminalChips : 0) : 0;
  const chipShort = Math.max(0, chipsNeed - (v.chips ?? 0));
  const diskShort = r ? Math.max(0, r.disks - (v.disks ?? 0)) : 0;
  const coinsCover = Math.min(chipShort, v.coins ?? 0);
  const opts = (min: number) => Array.from({ length: s.max - min + 1 }, (_, i) => min + i).map((lv) => ({ value: lv, label: lv === 0 ? t("Not launched", "مش متطلق") : `Lv.${lv}${threshold(lv) ? " ◆" : ""}` }));
  const copy = () => [`${s.name} (${s.rarity}): ${v.a === 0 ? t("not launched", "مش متطلق") : `Lv.${v.a}`} → Lv.${v.b}`, `• Data Disks: ${fmt(r?.disks ?? 0)}`, `• ${s.chip}: ${fmt(chipsNeed)}`].join("\n");

  return (
    <ToolLayout
      inputs={
        <>
          <Card title={t("Satellite", "القمر الصناعي")}>
            <div className="space-y-3">
              <SelectField label={t("Satellite", "القمر")} value={v.id} onChange={(id) => d.update({ id, a: 0, b: null })} options={data.sats.map((x) => ({ value: x.id, label: `${x.name} · ${x.rarity} · max ${x.max}` }))} />
              <Grid2>
                <SelectField label={t("Current", "الحالي")} value={v.a ?? 0} onChange={(a) => d.update({ a, b: v.b != null && v.b < a ? null : v.b })} options={opts(0)} />
                <SelectField label={t("Target", "الهدف")} value={v.b ?? -1} onChange={(b) => d.update({ b: b < 0 ? null : b })} options={[{ value: -1, label: "—" }, ...opts(Math.max(1, v.a ?? 0))]} />
              </Grid2>
              {threshold(v.a) && v.a! > 0 && <Toggle checked={v.broken} onChange={(broken) => d.update({ broken })} label={t(`Breakthrough at Lv.${v.a} already done`, `اختراق ليفل ${v.a} خلصته خلاص`)} />}
              {v.b === s.max && terminalChips != null && <Toggle checked={v.terminal} onChange={(terminal) => d.update({ terminal })} label={t(`Include the final breakthrough at Lv.${s.max} (${fmt(terminalChips)} chips)`, `ضم الاختراق الأخير عند ليفل ${s.max} (${fmt(terminalChips)} شريحة)`)} hint={t("Checked separately from the level path.", "بيتحسب لوحده بعيد عن مسار الليفلات.")} />}
            </div>
          </Card>
          <Card title={t("You own", "عندك")}>
            <div className="grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-[repeat(3,minmax(0,1fr))]">
              <NumField label="Data Disks" value={v.disks} onChange={(disks) => d.update({ disks })} />
              <NumField label={s.chip} value={v.chips} onChange={(chips) => d.update({ chips })} />
              <NumField label="Planet Coins" value={v.coins} onChange={(coins) => d.update({ coins })} />
            </div>
          </Card>
          <DraftBar saved={d.saved} onSave={d.save} onReset={d.reset} />
        </>
      }
      summary={
        <>
          {err ? (
            <Answer tone="blocked">{err}</Answer>
          ) : !r ? (
            <Answer tone="info">{t("Choose a target level.", "اختار ليفل الهدف.")}</Answer>
          ) : (
            <Answer tone={diskShort || chipShort ? "short" : "ok"} sub={chipShort ? t(`Planet Coins can replace missing chips one for one: ${fmt(coinsCover)} of ${fmt(chipShort)} covered.`, `Planet Coins ممكن تعوض الشرايح الناقصة واحدة بواحدة: ${fmt(coinsCover)} من ${fmt(chipShort)}.`) : undefined}>
              {diskShort || chipShort ? t(`${[diskShort && `${fmt(diskShort)} Data Disks`, chipShort && `${fmt(chipShort)} chips`].filter(Boolean).join(" and ")} missing`, `ناقصك ${[diskShort && `${fmt(diskShort)} قرص`, chipShort && `${fmt(chipShort)} شريحة`].filter(Boolean).join(" و ")}`) : t("You have everything.", "عندك كل حاجة.")}
            </Answer>
          )}
          {r && (
            <Card title={t("Materials", "المواد")} aside={<CopyPlan text={copy} />}>
              <ResTable
                rows={[
                  { key: "m100", required: r.disks, owned: v.disks },
                  { key: "chips", required: chipsNeed, owned: v.chips, label: s.chip },
                ]}
              />
              {chipShort > 0 && (
                <div className="mt-3 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2">
                  <Stat label={t("Alternative: Planet Coins", "البديل: Planet Coins")} value={fmt(chipShort)} />
                  <Stat label={t("Still missing after coins", "الناقص بعد الكوينز")} value={fmt(chipShort - coinsCover)} tone={chipShort - coinsCover ? "gold" : "accent"} />
                </div>
              )}
              <p className="mt-2 text-[0.76rem] text-dim">{t("Chips are specific to this satellite.", "الشرايح خاصة بالقمر ده.")}</p>
            </Card>
          )}
          <Note>{t("Planet Coins are shown as an option only; nothing is spent automatically.", "Planet Coins معروضة كاختيار بس؛ مفيش حاجة بتتصرف لوحدها.")}</Note>
          <SourceLink slug="satellite" />
        </>
      }
    />
  );
}
