"use client";

import { Plus, Trash2 } from "lucide-react";
import { CalcError, fc, fcTree, totals, type FcData, type FcLabData } from "@/lib/calc/core";
import { useCalcData } from "@/lib/calc/data";
import { fmt, seasonLocked, seasonOf } from "@/lib/calc/util";
import { Answer, Card, CopyPlan, DraftBar, Grid2, Note, NumField, ResTable, Seg, SelectField, SourceLink, Stat, ToolLayout, useDraft, useSeason, useT } from "./ui";

type Row = { type: number; a: number; b: number };
type F = { rows: Row[]; owned: Record<string, number | null> };

export function ForticladTool() {
  const { t } = useT();
  const data = useCalcData<FcData>("forticlad");
  const { season, showAll } = useSeason();
  const d = useDraft<F>("forticlad", { rows: [{ type: data.buildings[0].type, a: 0, b: 5 }], owned: {} });
  const v = d.value;
  const label = (i: number) => data.labels[i] ?? String(i);
  const opts = (min: number, keep: number) =>
    data.labels.map((_, i) => ({ value: i, label: label(i) })).filter((o) => o.value >= min && (o.value <= keep || !seasonLocked(label(o.value), season, showAll)));
  const results = v.rows.map((r) => {
    try {
      return fc(data, r.type, r.a, r.b);
    } catch (e) {
      if (!(e instanceof CalcError)) throw e;
      return null;
    }
  });
  const total = totals(results.filter(Boolean) as Record<string, number>[]);
  const resRows = ["cores", "advanced"].map((key) => ({ key, required: total[key] ?? 0, owned: v.owned[key] ?? null }));
  const short = resRows.filter((r) => r.required > (r.owned ?? 0));
  const setRow = (i: number, p: Partial<Row>) => d.update({ rows: v.rows.map((r, j) => (j === i ? { ...r, ...p } : r)) });
  const nameOf = (type: number) => data.buildings.find((b) => b.type === type)?.label ?? String(type);
  const latestSeason = Math.max(0, ...v.rows.map((r) => seasonOf(label(r.b)) ?? 0));
  const copy = () =>
    [
      t("Forticlad plan", "خطة فورتيكلاد"),
      ...v.rows.map((r, i) => `• ${nameOf(r.type)}: ${label(r.a)} → ${label(r.b)} = ${fmt(results[i]?.cores ?? 0)} Cores${results[i]?.advanced ? ` + ${fmt(results[i]!.advanced)} Advanced` : ""}`),
      `${t("Total", "الإجمالي")}: ${fmt(total.cores ?? 0)} Forticlad Cores, ${fmt(total.advanced ?? 0)} Advanced Forticlad Cores`,
    ].join("\n");

  return (
    <ToolLayout
      inputs={
        <>
          {v.rows.map((r, i) => (
            <Card
              key={i}
              title={nameOf(r.type)}
              aside={
                v.rows.length > 1 && (
                  <button type="button" onClick={() => d.update({ rows: v.rows.filter((_, j) => j !== i) })} className="grid size-11 place-items-center rounded-lg text-dim hover:text-red-300" aria-label={t("Remove building", "شيل المبنى")}>
                    <Trash2 className="size-4" />
                  </button>
                )
              }
            >
              <div className="space-y-3">
                <SelectField label={t("Building", "المبنى")} value={r.type} onChange={(type) => setRow(i, { type })} options={data.buildings.map((b) => ({ value: b.type, label: b.label }))} />
                <Grid2>
                  <SelectField label={t("Current", "الحالي")} value={r.a} onChange={(a) => setRow(i, { a, b: Math.max(a, r.b) })} options={opts(0, r.a)} />
                  <SelectField label={t("Target", "الهدف")} value={r.b} onChange={(b) => setRow(i, { b })} options={opts(r.a, r.b)} />
                </Grid2>
                <p className="text-[0.8rem] text-muted">
                  {results[i] ? `${fmt(results[i]!.cores ?? 0)} Forticlad Cores${results[i]!.advanced ? ` · ${fmt(results[i]!.advanced)} Advanced` : ""}` : t("Target must be at or above current.", "الهدف لازم يكون أعلى من الحالي أو زيه.")}
                </p>
              </div>
            </Card>
          ))}
          <button type="button" onClick={() => d.update({ rows: [...v.rows, { type: data.buildings[0].type, a: 0, b: 5 }] })} className="press inline-flex min-h-11 items-center gap-2 rounded-lg border border-dashed border-accent/50 px-4 font-display text-sm font-bold text-accent hover:bg-accent/[0.06]">
            <Plus className="size-4" />
            {t("Add a building", "ضيف مبنى")}
          </button>
          <DraftBar saved={d.saved} onSave={d.save} onReset={d.reset} />
        </>
      }
      summary={
        <>
          <Answer tone={short.length ? "short" : "ok"} sub={t("Five completed tiers make one Forticlad level; 0 is the base level 30.", "كل 5 مراحل بتعمل ليفل فورتيكلاد؛ 0 هو ليفل 30 الأساسي.")}>
            {short.length ? t(`${short.map((r) => fmt(r.required - (r.owned ?? 0))).join(" + ")} cores short`, `ناقصك ${short.map((r) => fmt(r.required - (r.owned ?? 0))).join(" + ")} نواة`) : t(`${fmt(total.cores ?? 0)} Forticlad Cores in total`, `${fmt(total.cores ?? 0)} نواة فورتيكلاد إجمالي`)}
          </Answer>
          <Card title={t("Combined inventory", "المخزون المجمع")} aside={<CopyPlan text={copy} />}>
            <ResTable rows={resRows} onOwned={(k, n) => d.update({ owned: { ...v.owned, [k]: n } })} />
          </Card>
          {latestSeason > 1 && <Note>{t(`Your targets reach content labelled Season ${latestSeason} in the source.`, `أهدافك بتوصل لمحتوى مكتوب عليه موسم ${latestSeason} في المصدر.`)}</Note>}
          <Note>{t("If you also plan the same levels in Build Time, their cores are already counted there.", "لو بتخطط لنفس الليفلات في وقت البناء، الأنوية محسوبة هناك أصلًا.")}</Note>
          <SourceLink slug="forticlad" extra={t("Office FC1 (250 × 5) cross-checked with one other source.", "المكتب FC1 (250 × 5) اتراجع مع مصدر تاني.")} />
        </>
      }
    />
  );
}

// ---------------- Forticlad Lab ----------------
type FL = { branch: number; levels: Record<string, Record<string, number | null>>; tech: number; to: number | null; lab: number | null; owned: number | null };

function missingTechs(data: FcLabData, current: Record<string, number>, id: number, to: number): string[] {
  const done = { ...current };
  const out = new Set<string>();
  const seen = new Set<string>();
  function add(x: string, level: number) {
    const t = data.techs.find((y) => y.j === +x);
    if (!t) return;
    if (done[x] === undefined) {
      out.add(x);
      return;
    }
    while (done[x] < level && done[x] < t.max) {
      const i = done[x];
      if (seen.has(`${x}/${i}`)) return;
      seen.add(`${x}/${i}`);
      for (const [k, need] of Object.entries(t.need[i] ?? {})) if (done[k] === undefined || done[k] < need) add(k, need);
      done[x]++;
    }
  }
  add(String(id), to);
  return [...out];
}

export function ForticladLabTool() {
  const { t } = useT();
  const data = useCalcData<FcLabData>("forticlad-lab");
  const { season, showAll } = useSeason();
  const d = useDraft<FL>("forticlad-lab", { branch: 0, levels: {}, tech: 0, to: null, lab: null, owned: null });
  const v = d.value;
  const branch = data.types[v.branch];
  const cur = v.levels[v.branch] ?? {};
  const techName = (j: number) => branch.techs[j]?.name ?? `#${j}`;
  const tech = data.techs.find((x) => x.j === v.tech)!;
  const known: Record<string, number> = {};
  for (const [k, n] of Object.entries(cur)) if (n != null) known[k] = n;
  const from = known[v.tech];
  const ask = from == null ? [String(v.tech)] : v.to != null ? missingTechs(data, known, v.tech, v.to) : [];
  let tree: ReturnType<typeof fcTree> | null = null;
  let err = "";
  if (!ask.length && from != null && v.to != null) {
    if (v.to < from) err = t("Target must be at or above current.", "الهدف لازم يكون أعلى من الحالي أو زيه.");
    else
      try {
        tree = fcTree(data, known, { [v.tech]: v.to });
      } catch (e) {
        if (!(e instanceof CalcError)) throw e;
        err = t("A level is out of range.", "ليفل برا المدى.");
      }
  }
  const gateOf = (techJ: number, lab: number) => data.techs.find((x) => x.j === techJ)?.gates[String(lab)]?.text ?? null;
  const seasonBlocked = tree?.rows.find((r) => seasonLocked(gateOf(r.id, r.lab), season, showAll));
  const labShort = tree && v.lab != null && tree.minLab > v.lab;
  const missing = tree ? Math.max(0, tree.total - (v.owned ?? 0)) : 0;
  const setLevel = (j: string, n: number | null) => d.update({ levels: { ...v.levels, [v.branch]: { ...cur, [j]: n } } });
  const toOpts = Array.from({ length: tech.max + 1 }, (_, i) => ({ value: i, label: `Lv.${i}` })).filter((o) => from == null || o.value >= from);
  const copy = () =>
    [
      `${branch.label} · ${techName(v.tech)}: Lv.${from ?? "?"} → Lv.${v.to ?? "?"}`,
      ...(tree?.rows.map((r) => `• ${techName(r.id)} Lv.${r.level}: ${fmt(r.hyperalloy)} Hyperalloy (Lab ${r.lab})`) ?? []),
      `${t("Total", "الإجمالي")}: ${fmt(tree?.total ?? 0)} Hyperalloy`,
    ].join("\n");

  return (
    <ToolLayout
      inputs={
        <>
          <Seg label={t("Troop branch", "فرع القوات")} value={String(v.branch)} onChange={(b) => d.update({ branch: Number(b), to: null })} options={data.types.map((x, i) => ({ value: String(i), label: x.label }))} />
          <Card title={t("Target technology", "التكنولوجيا المستهدفة")}>
            <div className="space-y-3">
              <SelectField label={t("Technology", "التكنولوجيا")} value={v.tech} onChange={(tech) => d.update({ tech, to: null })} options={data.techs.map((x) => ({ value: x.j, label: `${techName(x.j)} (max ${x.max})` }))} />
              <Grid2>
                <NumField required label={t("Current level", "الليفل الحالي")} value={cur[v.tech] ?? null} max={tech.max} onChange={(n) => setLevel(String(v.tech), n)} />
                <SelectField label={t("Target level", "ليفل الهدف")} value={v.to ?? -1} onChange={(to) => d.update({ to: to < 0 ? null : to })} options={[{ value: -1, label: "—" }, ...toOpts]} />
              </Grid2>
              {from != null && (
                <div className="flex flex-wrap gap-2">
                  {from < tech.max && (
                    <button type="button" onClick={() => d.update({ to: from + 1 })} className="min-h-9 rounded-full bg-accent/10 px-3 text-[0.78rem] font-bold text-accent hover:bg-accent/20">
                      {t("Preset: next level", "جاهز: الليفل الجاي")}
                    </button>
                  )}
                  <button type="button" onClick={() => d.update({ to: tech.max })} className="min-h-9 rounded-full bg-white/[0.05] px-3 text-[0.78rem] font-bold text-muted hover:text-text">
                    {t("Preset: max", "جاهز: الأقصى")}
                  </button>
                </div>
              )}
              {ask.filter((x) => x !== String(v.tech)).length > 0 && (
                <div className="rounded-xl border border-gold/40 bg-gold/[0.05] p-3">
                  <p className="mb-2 text-[0.82rem] font-semibold text-gold">{t(`Current ${branch.label} levels of these prerequisites:`, `الليفلات الحالية في فرع ${branch.label} للمتطلبات دي:`)}</p>
                  <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3">
                    {ask
                      .filter((x) => x !== String(v.tech))
                      .map((j) => (
                        <NumField key={j} required label={techName(+j)} value={cur[j] ?? null} max={data.techs.find((x) => x.j === +j)?.max} onChange={(n) => setLevel(j, n)} />
                      ))}
                  </div>
                </div>
              )}
            </div>
          </Card>
          <Card>
            <Grid2>
              <NumField label={t("Forticlad Lab level", "ليفل معمل فورتيكلاد")} value={v.lab} onChange={(lab) => d.update({ lab })} />
              <NumField label={t("Hyperalloy owned", "الهايبر ألوي اللي عندك")} value={v.owned} onChange={(owned) => d.update({ owned })} />
            </Grid2>
            <p className="mt-2 text-[0.74rem] text-dim">{t("Levels are kept separately for each branch; purchases are never shared.", "الليفلات بتتحفظ لكل فرع لوحده؛ مفيش مشاركة بين الفروع.")}</p>
          </Card>
          <DraftBar saved={d.saved} onSave={d.save} onReset={d.reset} />
        </>
      }
      summary={
        <>
          {err ? (
            <Answer tone="blocked">{err}</Answer>
          ) : ask.length ? (
            <Answer tone="short">{t("Enter the current levels marked as required.", "اكتب الليفلات الحالية المطلوبة.")}</Answer>
          ) : !tree ? (
            <Answer tone="info">{t("Choose a target level.", "اختار ليفل الهدف.")}</Answer>
          ) : (
            <Answer tone={labShort || seasonBlocked ? "blocked" : missing ? "short" : "ok"} sub={t(`${tree.rows.length} research step${tree.rows.length === 1 ? "" : "s"} including prerequisites.`, `${tree.rows.length} خطوة بحث بالمتطلبات.`)}>
              {seasonBlocked
                ? t(`Needs Lab ${seasonBlocked.lab}, labelled “${gateOf(seasonBlocked.id, seasonBlocked.lab)}”.`, `محتاج معمل ${seasonBlocked.lab}، مكتوب عليه «${gateOf(seasonBlocked.id, seasonBlocked.lab)}».`)
                : labShort
                  ? t(`Needs Forticlad Lab ${tree.minLab}; yours is ${v.lab}.`, `محتاج معمل فورتيكلاد ${tree.minLab}؛ عندك ${v.lab}.`)
                  : missing
                    ? t(`${fmt(missing)} Hyperalloy missing`, `ناقصك ${fmt(missing)} هايبر ألوي`)
                    : t(`${fmt(tree.total)} Hyperalloy — you have enough`, `${fmt(tree.total)} هايبر ألوي — عندك كفاية`)}
            </Answer>
          )}
          {tree && (
            <Card title={t("Hyperalloy after completed work", "الهايبر ألوي بعد اللي خلصته")} aside={<CopyPlan text={copy} />}>
              <div className="mb-3 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2">
                <Stat label={t("Total needed", "المطلوب")} value={fmt(tree.total)} />
                <Stat label={t("Min. Lab level", "أقل ليفل معمل")} value={tree.minLab} />
              </div>
              <ResTable rows={[{ key: "hyperalloy", required: tree.total, owned: v.owned }]} />
              <ol className="mt-3 space-y-1 text-[0.82rem]">
                {tree.rows.map((r, i) => (
                  <li key={i} className="flex justify-between gap-3 rounded-lg bg-bg/50 px-2.5 py-1.5">
                    <span className="min-w-0 text-text">
                      {techName(r.id)} → Lv.{r.level} <span className="text-dim">· {t("Lab", "معمل")} {r.lab}</span>
                    </span>
                    <span className="shrink-0 text-muted tabular-nums">{fmt(r.hyperalloy)}</span>
                  </li>
                ))}
              </ol>
            </Card>
          )}
          <SourceLink slug="forticlad-lab" />
        </>
      }
    />
  );
}
