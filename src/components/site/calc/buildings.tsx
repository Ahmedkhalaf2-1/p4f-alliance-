"use client";

import { useState } from "react";
import { CalcError, duration, plan, speedups, type BuildData, type PlanData, type PlanStep, type SpeedItem } from "@/lib/calc/core";
import { useCalcData, type DataSlug } from "@/lib/calc/data";
import { fmt, fmtTime, seasonLocked } from "@/lib/calc/util";
import { Answer, Card, CopyPlan, DraftBar, Field, Grid2, Note, NumField, ResTable, Seg, SelectField, SourceLink, Stat, Toggle, ToolLayout, useDraft, useSeason, useT } from "./ui";

type P = {
  target: string;
  from: number | null;
  to: number | null;
  current: Record<string, number | null>;
  speed: string;
  returning: boolean;
  rapid: boolean;
  helpMin: number | null;
  labLevel: number | null;
  inv: Record<string, number | null>;
  owned: Record<string, number | null>;
  mode: "plan" | "quick";
  qd: number | null;
  qh: number | null;
  qm: number | null;
};
const INIT = (target: string): P => ({ target, from: null, to: null, current: {}, speed: "", returning: false, rapid: false, helpMin: null, labLevel: null, inv: {}, owned: {}, mode: "plan", qd: null, qh: null, qm: null });

/** Percent with up to two decimals → basis points (45.5% → 4550). Accepts Arabic digits. */
function toBP(s: string): number | null {
  const t = s.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[٫,]/g, ".").replace(/[^\d.]/g, "");
  if (!t) return 0;
  const n = Number(t);
  return Number.isFinite(n) && n >= 0 && n <= 100000 ? Math.round(n * 100) : null;
}

/** Finds prerequisites whose current level the player still has to enter (plan() requires them explicitly). */
function missingPrereqs(d: PlanData, current: Record<string, number>, id: string, to: number): string[] {
  const done = { ...current };
  const out = new Set<string>();
  const seen = new Set<string>();
  function visit(x: string, target: number) {
    const row = d.types[d.ids?.[x]?.type ?? x];
    if (!row) return;
    if (done[x] === undefined) {
      out.add(x);
      return;
    }
    while (done[x] < target && done[x] < row.max) {
      const lv = done[x] + 1;
      const key = `${x}/${lv}`;
      if (seen.has(key)) return;
      seen.add(key);
      for (const [p, l] of row.need[lv] ?? []) visit(String(p), l);
      done[x] = lv;
    }
  }
  visit(id, to);
  return [...out];
}

type Kind = "build" | "lab";

function PlanTool({ kind }: { kind: Kind }) {
  const { t, ar } = useT();
  const slug: DataSlug = kind === "build" ? "build-time" : "lab";
  const data = useCalcData<BuildData & { names?: Record<string, string> }>(slug);
  const fcLabels = useCalcData<{ labels: string[] }>("forticlad").labels;
  const { season, showAll } = useSeason();
  const first = kind === "build" ? "1" : Object.keys(data.types)[0];
  const d = useDraft<P>(slug, INIT(first));
  const v = d.value;
  const nameOf = (id: string) => (kind === "build" ? (data.ids?.[id]?.name ?? id) : (data.names?.[id] ?? id));
  const typeOf = (id: string) => data.types[data.ids?.[id]?.type ?? id];
  const targets = (kind === "build" ? Object.keys(data.ids ?? {}) : Object.keys(data.types)).sort((a, b) => nameOf(a).localeCompare(nameOf(b)));
  const row = typeOf(v.target);
  const levelLabel = (lv: number) => (kind === "build" && lv > 30 ? fcLabels[lv - 30] ?? `Lv.${lv}` : `Lv.${lv}`);
  const levelOpts = (min: number) => Array.from({ length: (row?.max ?? 0) + 1 }, (_, lv) => ({ value: lv, label: lv === 0 ? t("Lv.0 (not built)", "ليفل 0 (مش متبني)") : levelLabel(lv) })).filter((o) => o.value >= min && (o.value <= (v.from ?? 0) || !seasonLocked(levelLabel(o.value), season, showAll)));
  const bp = toBP(v.speed);
  const specKey = kind === "build" ? "build" : "tech";
  const specItems = data.items[specKey] ?? [];
  const commonItems = data.items.common ?? [];

  // ----- plan -----
  let result: ReturnType<typeof plan> | null = null;
  let ask: string[] = [];
  let err = "";
  if (v.mode === "plan" && v.from != null && v.to != null && row) {
    if (v.to < v.from) err = t("Target must be at or above current.", "الهدف لازم يكون أعلى من الحالي أو زيه.");
    else if (bp == null) err = t("Check the speed bonus.", "راجع نسبة السرعة.");
    else {
      const cur: Record<string, number> = {};
      for (const [k, n] of Object.entries(v.current)) if (n != null) cur[k] = n;
      cur[v.target] = v.from;
      ask = missingPrereqs(data, cur, v.target, v.to);
      if (!ask.length) {
        try {
          result = plan(data, cur, { [v.target]: v.to }, bp, v.returning);
        } catch (e) {
          if (!(e instanceof CalcError)) throw e;
          err = t("A prerequisite level is out of range.", "ليفل متطلب برا المدى.");
        }
      }
    }
  }

  // Rapid Construction (+20%) applies only to a start made during its 30-minute window: the first step here.
  const rapidBP = kind === "build" && v.rapid ? (data.rapid?.value ?? 0) : 0;
  const steps: PlanStep[] = result
    ? result.steps.map((s, i) => (i === 0 && rapidBP ? { ...s, sec: duration(typeOf(s.id).time[s.lv], (bp ?? 0) + rapidBP, v.returning) } : s))
    : [];
  const serial = steps.reduce((a, s) => a + s.sec, 0);
  const helpSec = (v.helpMin ?? 0) * 60;
  // Speed-ups spent step by step with carried balances, specific before universal.
  let spec: SpeedItem[] = specItems.map((x) => ({ key: x.key, sec: x.sec, count: v.inv[x.key] ?? 0 }));
  let common: SpeedItem[] = commonItems.map((x) => ({ key: x.key, sec: x.sec, count: v.inv[x.key] ?? 0 }));
  let left = 0;
  const used: Record<string, number> = {};
  const runs = v.mode === "quick" ? [((v.qd ?? 0) * 86400 + (v.qh ?? 0) * 3600 + (v.qm ?? 0) * 60)] : steps.map((s) => Math.max(0, s.sec - helpSec));
  for (const sec of runs) {
    const r = speedups(sec, spec, common);
    for (const x of [...r.specific, ...r.common]) if (x.used) used[x.key!] = (used[x.key!] ?? 0) + x.used;
    spec = r.specific.map(({ key, sec: s, count }) => ({ key, sec: s, count }));
    common = r.common.map(({ key, sec: s, count }) => ({ key, sec: s, count }));
    left += r.seconds;
  }
  const afterHelp = runs.reduce((a, b) => a + b, 0);
  const labShort = kind === "lab" && result && v.labLevel != null && result.minLab > v.labLevel;
  const resRows = data.cardKeys.map((key) => ({ key, required: result?.resources[key] ?? 0, owned: v.owned[key] ?? null }));
  const short = resRows.filter((r) => r.required > (r.owned ?? 0));
  const speedLabel = (sec: number) => `${fmtTime(sec, ar)} ${t("speed-up", "تسريع")}`;

  const copy = () =>
    [
      `${nameOf(v.target)}: ${levelLabel(v.from ?? 0)} → ${levelLabel(v.to ?? 0)}`,
      `${t("Serial time", "الوقت المتتالي")}: ${fmtTime(serial, ar)} · ${t("after speed-ups", "بعد التسريعات")}: ${fmtTime(left, ar)}`,
      ...resRows.filter((r) => r.required).map((r) => `• ${r.key}: ${fmt(r.required)}`),
      ...(result ? [`${t("Steps", "الخطوات")}: ${result.steps.map((s) => `${nameOf(s.id)} ${s.lv}`).join(", ")}`] : []),
    ].join("\n");

  return (
    <ToolLayout
      inputs={
        <>
          <Seg
            label={t("Mode", "الوضع")}
            size="sm"
            value={v.mode}
            onChange={(mode) => d.update({ mode })}
            options={[
              { value: "plan", label: t("Plan an upgrade", "خطط لترقية") },
              { value: "quick", label: t("Quick: time left in game", "سريع: الوقت الباقي في اللعبة") },
            ]}
          />
          {v.mode === "plan" ? (
            <Card title={kind === "build" ? t("Building", "المبنى") : t("Technology", "التكنولوجيا")}>
              <div className="space-y-3">
                <SelectField label={kind === "build" ? t("Building", "المبنى") : t("Technology", "التكنولوجيا")} value={v.target} onChange={(target) => d.update({ target, from: null, to: null })} options={targets.map((id) => ({ value: id, label: nameOf(id) }))} />
                <Grid2>
                  <SelectField label={t("Current", "الحالي")} value={v.from ?? -1} onChange={(from) => d.update({ from: from < 0 ? null : from, to: from < 0 ? null : Math.max(from, v.to ?? from) })} options={[{ value: -1, label: t("Choose…", "اختار…") }, ...levelOpts(0)]} />
                  <SelectField label={t("Target", "الهدف")} value={v.to ?? -1} onChange={(to) => d.update({ to: to < 0 ? null : to })} options={[{ value: -1, label: "—" }, ...levelOpts(v.from ?? 0)]} />
                </Grid2>
                {ask.length > 0 && (
                  <div className="rounded-xl border border-gold/40 bg-gold/[0.05] p-3">
                    <p className="mb-2 text-[0.82rem] font-semibold text-gold">{t("Enter the current level of these prerequisites:", "اكتب الليفل الحالي للمتطلبات دي:")}</p>
                    <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3">
                      {ask.map((id) => (
                        <NumField key={id} required label={nameOf(id)} value={v.current[id] ?? null} max={typeOf(id)?.max} onChange={(n) => d.update({ current: { ...v.current, [id]: n } })} />
                      ))}
                    </div>
                  </div>
                )}
                {Object.keys(v.current).length > 0 && !ask.length && (
                  <details className="rounded-xl bg-bg/50 p-3 text-[0.84rem]">
                    <summary className="min-h-8 cursor-pointer font-semibold text-muted">{t("Prerequisite levels you entered", "ليفلات المتطلبات اللي كتبتها")}</summary>
                    <div className="mt-2 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3">
                      {Object.keys(v.current).map((id) => (
                        <NumField key={id} label={nameOf(id)} value={v.current[id] ?? null} max={typeOf(id)?.max} onChange={(n) => d.update({ current: { ...v.current, [id]: n } })} />
                      ))}
                    </div>
                  </details>
                )}
              </div>
            </Card>
          ) : (
            <Card title={t("Time left as shown in game", "الوقت الباقي زي ما في اللعبة")}>
              <div className="grid grid-cols-[repeat(3,minmax(0,1fr))] gap-3">
                <NumField label={t("Days", "أيام")} value={v.qd} onChange={(qd) => d.update({ qd })} />
                <NumField label={t("Hours", "ساعات")} value={v.qh} max={23} onChange={(qh) => d.update({ qh })} />
                <NumField label={t("Minutes", "دقايق")} value={v.qm} max={59} onChange={(qm) => d.update({ qm })} />
              </div>
              <p className="mt-2 text-[0.74rem] text-dim">{t("The game's time already includes your bonuses, so none are applied again.", "وقت اللعبة فيه البونص بتاعك أصلًا، فمش هنطبقه تاني.")}</p>
            </Card>
          )}
          {v.mode === "plan" && (
            <Card title={t("Speed", "السرعة")}>
              <div className="space-y-2">
                <PercentField label={kind === "build" ? t("Construction Speed bonus (%)", "بونص سرعة البناء (%)") : t("Research Speed bonus (%)", "بونص سرعة البحث (%)")} value={v.speed} bad={bp == null} onChange={(speed) => d.update({ speed })} hint={t("From your in-game stats. Applied once to every step.", "من إحصائياتك في اللعبة. بيتطبق مرة على كل خطوة.")} />
                <Toggle checked={v.returning} onChange={(returning) => d.update({ returning })} label={t("Returning player benefit (+15%)", "ميزة اللاعب الراجع (+15%)")} hint={t("Only if it is active and not already in the bonus above.", "بس لو مفعّلة ومش محسوبة في البونص اللي فوق.")} />
                {kind === "build" && <Toggle checked={v.rapid} onChange={(rapid) => d.update({ rapid })} label={t("Rapid Construction active at the first start (+20%)", "البناء السريع شغال عند أول بداية (+20%)")} hint={t("Applies only to an upgrade started during its 30-minute effect, if not already in your bonus.", "بيتطبق بس على ترقية بدأت خلال الـ30 دقيقة، لو مش محسوب في البونص.")} />}
                <NumField label={t("Alliance help per upgrade (minutes, optional)", "مساعدة التحالف لكل ترقية (دقايق، اختياري)")} value={v.helpMin} onChange={(helpMin) => d.update({ helpMin })} hint={t("Enter the time help actually removed; it is not assumed.", "اكتب الوقت اللي المساعدة شالته فعلًا؛ مش بنفترضه.")} />
                {kind === "lab" && <NumField label={t("Your Lab building level", "ليفل مبنى المعمل")} value={v.labLevel} max={30} onChange={(labLevel) => d.update({ labLevel })} />}
              </div>
            </Card>
          )}
          <Card title={t("Speed-ups you own", "التسريعات اللي عندك")}>
            <p className="mb-2 text-[0.76rem] font-semibold text-dim">{kind === "build" ? t("Construction", "البناء") : t("Research", "البحث")}</p>
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3 sm:grid-cols-[repeat(3,minmax(0,1fr))]">
              {specItems.map((x) => (
                <NumField key={x.key} label={speedLabel(x.sec)} value={v.inv[x.key] ?? null} onChange={(n) => d.update({ inv: { ...v.inv, [x.key]: n } })} />
              ))}
            </div>
            <p className="mt-3 mb-2 text-[0.76rem] font-semibold text-dim">{t("Universal (used after the specific ones)", "العامة (بتتصرف بعد الخاصة)")}</p>
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3 sm:grid-cols-[repeat(3,minmax(0,1fr))]">
              {commonItems.map((x) => (
                <NumField key={x.key} label={speedLabel(x.sec)} value={v.inv[x.key] ?? null} onChange={(n) => d.update({ inv: { ...v.inv, [x.key]: n } })} />
              ))}
            </div>
          </Card>
          <DraftBar saved={d.saved} onSave={d.save} onReset={d.reset} />
        </>
      }
      summary={
        <>
          {v.mode === "quick" ? (
            <Answer tone={left ? "short" : "ok"} sub={t("Speed-ups are used largest first and never past the remaining time.", "التسريعات بتتصرف الأكبر الأول ومبتعديش الوقت الباقي.")}>
              {afterHelp ? (left ? t(`${fmtTime(left)} left after your speed-ups`, `باقي ${fmtTime(left, true)} بعد التسريعات`) : t("Your speed-ups finish it.", "التسريعات بتخلصها.")) : t("Enter the time left.", "اكتب الوقت الباقي.")}
            </Answer>
          ) : err ? (
            <Answer tone="blocked">{err}</Answer>
          ) : ask.length ? (
            <Answer tone="short">{t(`Enter ${ask.length} prerequisite level${ask.length > 1 ? "s" : ""} to continue.`, `اكتب ${ask.length} ليفل متطلبات علشان نكمل.`)}</Answer>
          ) : !result ? (
            <Answer tone="info">{t("Choose current and target levels.", "اختار الليفل الحالي والمستهدف.")}</Answer>
          ) : (
            <Answer tone={labShort ? "blocked" : short.length ? "short" : "ok"} sub={t(`${result.steps.length} upgrade${result.steps.length === 1 ? "" : "s"} in a single queue.`, `${result.steps.length} ترقية في طابور واحد.`)}>
              {labShort
                ? t(`Needs Lab level ${result.minLab}; yours is ${v.labLevel}.`, `محتاج معمل ليفل ${result.minLab}؛ عندك ${v.labLevel}.`)
                : t(`${fmtTime(serial)} total · ${fmtTime(left)} after speed-ups`, `${fmtTime(serial, true)} إجمالي · ${fmtTime(left, true)} بعد التسريعات`)}
            </Answer>
          )}
          {(result || v.mode === "quick") && (
            <Card title={t("Time", "الوقت")} aside={result ? <CopyPlan text={copy} /> : undefined}>
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2 sm:grid-cols-[repeat(3,minmax(0,1fr))]">
                {result && <Stat label={t("Serial total (adjusted)", "الإجمالي المتتالي (بعد السرعة)")} value={fmtTime(serial, ar)} />}
                {result && helpSec > 0 && <Stat label={t("After help", "بعد المساعدة")} value={fmtTime(afterHelp, ar)} />}
                <Stat label={t("Left after speed-ups", "الباقي بعد التسريعات")} value={fmtTime(left, ar)} tone={left ? "gold" : "accent"} />
              </div>
              {Object.keys(used).length > 0 && (
                <p className="mt-3 text-[0.82rem] text-muted">
                  {t("Speed-ups used: ", "التسريعات المستخدمة: ")}
                  {[...specItems, ...commonItems].filter((x) => used[x.key]).map((x) => `${fmt(used[x.key])} × ${fmtTime(x.sec, ar)}`).join(" · ")}
                </p>
              )}
              {result && <p className="mt-2 text-[0.76rem] text-dim">{t("This is one queue after another. With parallel builders or rooms the real elapsed time is shorter.", "ده طابور ورا طابور. لو عندك بنّائين أو غرف بالتوازي الوقت الفعلي أقل.")}</p>}
            </Card>
          )}
          {result && (
            <Card title={t("Resources", "الموارد")}>
              <ResTable rows={resRows} onOwned={(k, n) => d.update({ owned: { ...v.owned, [k]: n } })} />
              {result.steps.length > 1 && (
                <details className="mt-3 text-[0.82rem]">
                  <summary className="min-h-9 cursor-pointer font-semibold text-muted">{t("Steps in order", "الخطوات بالترتيب")}</summary>
                  <ol className="mt-2 space-y-1">
                    {steps.map((s, i) => (
                      <li key={i} className="flex justify-between gap-3 rounded-lg bg-bg/50 px-2.5 py-1.5">
                        <span className="min-w-0 text-text">
                          {nameOf(s.id)} → {levelLabel(s.lv)}
                          {kind === "lab" && s.lab ? <span className="text-dim"> · {t("Lab", "المعمل")} {s.lab}</span> : null}
                        </span>
                        <span className="shrink-0 text-muted tabular-nums">{fmtTime(s.sec, ar)}</span>
                      </li>
                    ))}
                  </ol>
                </details>
              )}
            </Card>
          )}
          <Note>{t("Diamond costs are not shown: the source's conversion rate has not been checked against an in-game quote yet.", "تكلفة الماس مش ظاهرة: معدل التحويل في المصدر لسه متأكدناش منه من اللعبة.")}</Note>
          {kind === "build" && <Note>{t("Levels past 30 are Forticlad steps; their Forticlad Cores are included here, so don't add them again from the Forticlad calculator.", "الليفلات بعد 30 هي خطوات فورتيكلاد؛ الأنوية بتاعتها محسوبة هنا، فمتضيفهاش تاني من حاسبة فورتيكلاد.")}</Note>}
          <SourceLink slug={slug} extra={kind === "build" ? t("Warden's Office 27→28 cross-checked with one other source.", "مكتب المأمور 27→28 اتراجع مع مصدر تاني.") : undefined} />
        </>
      }
    />
  );
}

function PercentField({ label, value, onChange, hint, bad }: { label: string; value: string; onChange: (v: string) => void; hint?: string; bad?: boolean }) {
  const [focus, setFocus] = useState(false);
  return (
    <Field label={label} hint={hint}>
      <input
        type="text"
        inputMode="decimal"
        dir="ltr"
        value={value}
        placeholder="0"
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={bad || undefined}
        className={`h-11 w-full rounded-lg border bg-bg/70 px-3 font-display font-bold text-white tabular-nums outline-none ${bad ? "border-red-400/70" : focus ? "border-accent" : "border-metal"}`}
      />
    </Field>
  );
}

export function BuildTimeTool() {
  return <PlanTool kind="build" />;
}
export function LabTool() {
  return <PlanTool kind="lab" />;
}
