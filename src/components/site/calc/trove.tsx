"use client";

import { Plus, Trash2 } from "lucide-react";
import { CalcError, cost, totals, troveRows, type Cost, type TroveData } from "@/lib/calc/core";
import { itemLabel, useCalcData } from "@/lib/calc/data";
import { fmt, seasonLocked, seasonOf } from "@/lib/calc/util";
import { Answer, Card, CopyPlan, DraftBar, Grid2, Note, NumField, ResTable, SelectField, SourceLink, ToolLayout, useDraft, useSeason, useT } from "./ui";

type Sel = { i: number; a: number; b: number };
type T = { sel: Sel[]; owned: Record<string, number | null>; trades: Record<string, number | null> };
const COIN = ["i90011", "i90012", "i90013", "i90014"];

function TroveTool({ slug, keys }: { slug: "tomes" | "collection"; keys: string[] }) {
  const { t, ar } = useT();
  const data = useCalcData<TroveData>(slug);
  const { season, showAll } = useSeason();
  const d = useDraft<T>(slug, { sel: [{ i: 0, a: 0, b: 1 }], owned: {}, trades: {} });
  const v = d.value;
  const rows = troveRows(data);
  const label = (k: number) => data.labels[k] ?? String(k);
  const opts = (min: number, keep: number) => data.labels.map((_, k) => ({ value: k, label: label(k) })).filter((o) => o.value >= min && (o.value <= keep || !seasonLocked(label(o.value), season, showAll)));
  const per = v.sel.map((s) => {
    try {
      return cost(rows, s.a, s.b);
    } catch (e) {
      if (!(e instanceof CalcError)) throw e;
      return null;
    }
  });
  const total = totals(per.filter(Boolean) as Cost[]);
  // Explicit Season 3 exchanges (collection only): applied to a copy of the inventory, never silently.
  const trades = slug === "collection" ? (data.tradeSeason3 ?? []) : [];
  const tradesVisible = trades.length > 0 && !seasonLocked("Season 3", season, showAll);
  const adjusted: Record<string, number> = Object.fromEntries(keys.map((k) => [k, v.owned[k] ?? 0]));
  if (tradesVisible)
    trades.forEach(([src, paid, dst, recv], i) => {
      const n = v.trades[i] ?? 0;
      adjusted[COIN[src]] -= n * paid;
      adjusted[COIN[dst]] += n * recv;
    });
  const negative = keys.some((k) => adjusted[k] < 0);
  const anyTrade = tradesVisible && trades.some((_, i) => (v.trades[i] ?? 0) > 0);
  const resRows = keys.map((key) => ({ key, required: total[key] ?? 0, owned: anyTrade ? adjusted[key] : (v.owned[key] ?? null) }));
  const short = resRows.filter((r) => r.required > (r.owned ?? 0));
  const setSel = (i: number, p: Partial<Sel>) => d.update({ sel: v.sel.map((s, j) => (j === i ? { ...s, ...p } : s)) });
  const late = Math.max(0, ...v.sel.map((s) => seasonOf(label(s.b)) ?? 0));
  const copy = () => [...v.sel.map((s, i) => `• ${data.names[s.i]}: ${label(s.a)} → ${label(s.b)}${per[i] ? ` (${Object.entries(per[i]!).map(([k, n]) => `${fmt(n)} ${itemLabel(k, ar)}`).join(", ")})` : ""}`), `${t("Total", "الإجمالي")}: ${keys.filter((k) => total[k]).map((k) => `${fmt(total[k])} ${itemLabel(k, ar)}`).join(", ")}`].join("\n");

  return (
    <ToolLayout
      inputs={
        <>
          {v.sel.map((s, i) => (
            <Card
              key={i}
              title={data.names[s.i]}
              aside={
                v.sel.length > 1 && (
                  <button type="button" onClick={() => d.update({ sel: v.sel.filter((_, j) => j !== i) })} className="grid size-11 place-items-center rounded-lg text-dim hover:text-red-300" aria-label={t("Remove", "شيل")}>
                    <Trash2 className="size-4" />
                  </button>
                )
              }
            >
              <div className="space-y-3">
                <SelectField label={slug === "tomes" ? t("Tome", "المجلد") : t("Piece", "القطعة")} value={s.i} onChange={(x) => setSel(i, { i: x })} options={data.names.map((n, k) => ({ value: k, label: n }))} />
                <Grid2>
                  <SelectField label={t("Current", "الحالي")} value={s.a} onChange={(a) => setSel(i, { a, b: Math.max(a, s.b) })} options={opts(0, s.a)} />
                  <SelectField label={t("Target", "الهدف")} value={s.b} onChange={(b) => setSel(i, { b })} options={opts(s.a, s.b)} />
                </Grid2>
                {per[i] && <p className="text-[0.8rem] text-muted">{keys.filter((k) => per[i]![k]).map((k) => `${fmt(per[i]![k])} ${itemLabel(k, ar)}`).join(" · ") || t("Nothing required.", "مفيش حاجة مطلوبة.")}</p>}
              </div>
            </Card>
          ))}
          <button type="button" onClick={() => d.update({ sel: [...v.sel, { i: Math.min(data.names.length - 1, (v.sel.at(-1)?.i ?? -1) + 1), a: 0, b: 1 }] })} className="press inline-flex min-h-11 items-center gap-2 rounded-lg border border-dashed border-accent/50 px-4 font-display text-sm font-bold text-accent hover:bg-accent/[0.06]">
            <Plus className="size-4" />
            {slug === "tomes" ? t("Add a tome", "ضيف مجلد") : t("Add a piece", "ضيف قطعة")}
          </button>
          {tradesVisible && (
            <Card title={t("Season 3 exchanges (optional)", "تبديلات موسم 3 (اختياري)")}>
              <p className="mb-3 text-[0.78rem] text-dim">{t("Enter how many times you will make each exchange. Your typed inventory stays as it is; the summary uses the adjusted copy.", "اكتب هتعمل كل تبديل كام مرة. المخزون اللي كتبته بيفضل زي ما هو؛ الملخص بيستخدم نسخة معدلة.")}</p>
              <div className="space-y-2">
                {trades.map(([src, paid, dst, recv], i) => (
                  <div key={i} className="grid grid-cols-[minmax(0,1fr)_96px] items-end gap-3 rounded-lg bg-bg/50 p-2.5">
                    <span className="text-[0.84rem] text-text">
                      {fmt(paid)} {itemLabel(COIN[src], ar)} → {fmt(recv)} {itemLabel(COIN[dst], ar)}
                    </span>
                    <NumField label={t("Times", "مرات")} value={v.trades[i] ?? null} onChange={(n) => d.update({ trades: { ...v.trades, [i]: n } })} />
                  </div>
                ))}
              </div>
            </Card>
          )}
          <DraftBar saved={d.saved} onSave={d.save} onReset={d.reset} />
        </>
      }
      summary={
        <>
          {negative ? (
            <Answer tone="blocked">{t("Your exchanges spend more coins than you own.", "التبديلات بتصرف عملات أكتر من اللي عندك.")}</Answer>
          ) : (
            <Answer tone={short.length ? "short" : "ok"}>{short.length ? t(`${short.length} ${slug === "tomes" ? "seal" : "coin"} type${short.length > 1 ? "s" : ""} short`, `ناقصك ${short.length} نوع`) : t("You have enough for these targets.", "عندك كفاية للأهداف دي.")}</Answer>
          )}
          <Card title={t("Combined", "الإجمالي")} aside={<CopyPlan text={copy} />}>
            <ResTable rows={resRows} onOwned={anyTrade ? undefined : (k, n) => d.update({ owned: { ...v.owned, [k]: n } })} />
            {anyTrade && (
              <div className="mt-3">
                <p className="mb-2 text-[0.78rem] font-semibold text-dim">{t("Your inventory before exchanges", "مخزونك قبل التبديل")}</p>
                <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3">
                  {keys.map((k) => (
                    <NumField key={k} label={itemLabel(k, ar)} value={v.owned[k] ?? null} onChange={(n) => d.update({ owned: { ...v.owned, [k]: n } })} />
                  ))}
                </div>
              </div>
            )}
          </Card>
          {late > (season ?? 0) && season != null && <Note kind="warn">{t(`Some targets are labelled Season ${late} in the source.`, `بعض الأهداف مكتوب عليها موسم ${late} في المصدر.`)}</Note>}
          {slug === "collection" && trades.length > 0 && !tradesVisible && <Note>{t("Season 3 exchanges are hidden for your season. Turn on “Show all seasons” to see them.", "تبديلات موسم 3 مخفية لموسمك. فعّل «اعرض كل المواسم» علشان تشوفها.")}</Note>}
          <SourceLink slug={slug} />
        </>
      }
    />
  );
}

export function TomesTool() {
  return <TroveTool slug="tomes" keys={["i90015", "i90016", "i90017"]} />;
}
export function CollectionTool() {
  return <TroveTool slug="collection" keys={COIN} />;
}
