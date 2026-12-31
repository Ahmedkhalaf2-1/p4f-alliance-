"use client";

import { useMemo } from "react";
import { Crown, Lock } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { CalcError, cost, exp, reach, shards, type Cost, type ExpData, type HeroData, type ShardData, type WeaponData } from "@/lib/calc/core";
import { heroPlan, type HeroPlanInput } from "@/lib/calc/hero-plan";
import { itemLabel, useCalcData } from "@/lib/calc/data";
import { fmt } from "@/lib/calc/util";
import { Answer, Card, CopyPlan, DraftBar, Grid2, ModeSeg, Note, NumField, ResTable, Seg, SelectField, SourceLink, Stat, Toggle, ToolLayout, useDraft, useT } from "./ui";

type Tab = "stars" | "level" | "skills" | "weapon";
type SkillState = { from: number | null; to: number | null };
export type HeroDraft = {
  hero: string | null;
  tab: Tab;
  sFrom: number;
  sTo: number;
  sSpecific: number | null;
  sUniversal: number | null;
  uConfirm: boolean;
  lFrom: number | null;
  lTo: number | null;
  lProgress: number | null;
  office: number | null;
  expItems: Record<string, number | null>;
  skills: Record<string, SkillState>;
  wFrom: number;
  wTo: number;
  owned: Record<string, number | null>;
  mode: "target" | "inventory";
};

const INIT: HeroDraft = {
  hero: null,
  tab: "stars",
  sFrom: 0,
  sTo: 0,
  sSpecific: null,
  sUniversal: null,
  uConfirm: false,
  lFrom: null,
  lTo: null,
  lProgress: null,
  office: null,
  expItems: {},
  skills: {},
  wFrom: 0,
  wTo: 0,
  owned: {},
  mode: "target",
};

/** One shared draft for the planner and the focused Shards / EXP / Exclusive calculators. */
function useHeroDraft() {
  return useDraft<HeroDraft>("hero-plan", INIT);
}

export function stepLabel(k: number, ar: boolean): string {
  if (k === -1) return ar ? "مقفول (مش متجند)" : "Locked (not recruited)";
  if (k === 0) return ar ? "متجند · 0★" : "Recruited · 0★";
  const stars = Math.floor(k / 6);
  const sub = k % 6;
  return sub ? `${stars}★ · ${sub}/6` : `${stars}★`;
}

function useHeroes() {
  const heroes = useCalcData<HeroData>("hero");
  const options = useMemo(() => Object.entries(heroes).sort((a, b) => a[1].name.localeCompare(b[1].name)), [heroes]);
  return { heroes, options };
}

function HeroPicker({ value, onChange, optional }: { value: string | null; onChange: (v: string | null) => void; optional?: boolean }) {
  const { t } = useT();
  const { heroes, options } = useHeroes();
  const h = value ? heroes[value] : null;
  return (
    <div className="flex items-center gap-3.5">
      <div className="grid size-[68px] shrink-0 place-items-center rounded-xl bg-[radial-gradient(circle_at_50%_35%,#0f3340,#071820)] ring-1 ring-accent/35 ring-inset">
        <Crown className="size-7 text-accent/80" aria-hidden />
      </div>
      <div className="min-w-0 flex-1">
        <SelectField
          label={h ? t("Hero · change", "البطل · غيّر") : t("Choose a hero", "اختار بطل")}
          value={value ?? ""}
          onChange={(v) => onChange(v || null)}
          options={[{ value: "", label: optional ? t("No hero (shared costs only)", "من غير بطل (التكلفة العامة بس)") : t("Choose…", "اختار…") }, ...options.map(([slug, x]) => ({ value: slug, label: x.name }))]}
        />
        {h && (
          <p className="mt-1.5 text-[0.74rem] text-dim">
            {t("Rarity: not in the source data", "الندرة: مش موجودة في البيانات")}
            {!h.hasEXP && ` · ${t("no EXP series", "مفيش جدول خبرة")}`}
            {!h.weapon && ` · ${t("no exclusive path", "مفيش سلاح حصري")}`}
          </p>
        )}
      </div>
    </div>
  );
}

function StepSelect({ label, value, onChange, min = -1 }: { label: string; value: number; onChange: (v: number) => void; min?: number }) {
  const { ar } = useT();
  const opts = [];
  for (let k = min; k <= 30; k++) opts.push({ value: k, label: stepLabel(k, ar) });
  return <SelectField label={label} value={value} onChange={onChange} options={opts} />;
}

// ---------------- Hero Upgrade Planner ----------------
export function HeroPlanner() {
  const { t, ar } = useT();
  const d = useHeroDraft();
  const v = d.value;
  const { heroes } = useHeroes();
  const sh = useCalcData<ShardData>("shards");
  const ex = useCalcData<ExpData>("hero-exp");
  const h = v.hero ? heroes[v.hero] : null;

  const input: HeroPlanInput = {
    hero: v.hero,
    shards: { from: v.sFrom, to: v.sTo, specific: v.sSpecific ?? 0, universal: v.sUniversal ?? 0, universalConfirmed: v.uConfirm },
    level: v.lFrom != null && v.lTo != null ? { from: v.lFrom, to: v.lTo, progress: v.lProgress ?? 0 } : undefined,
    skills: h ? h.skills.map((_, i) => {
      const s = v.skills[i];
      return s && s.from != null && s.to != null && s.to > s.from ? { from: s.from, to: s.to } : null;
    }) : undefined,
    weapon: v.wTo > v.wFrom ? { from: v.wFrom, to: v.wTo } : undefined,
  };
  const plan = heroPlan({ hero: heroes, shards: sh, "hero-exp": ex }, input);
  const shardKey = plan.shardKey;
  const shardReq = shardKey ? (plan.bySection.stars[shardKey] ?? 0) : 0;
  const otherRows = Object.entries(plan.required)
    .filter(([k]) => k !== shardKey)
    .map(([key, required]) => ({ key, required, owned: v.owned[key] ?? null }));
  const shortages = otherRows.filter((r) => r.required > (r.owned ?? 0));
  const shardShort = (plan.shardMissing ?? 0) > 0;
  const sections: { tab: Tab; en: string; ar: string; badge?: string }[] = [
    { tab: "stars", en: "Stars", ar: "النجوم", badge: shardShort ? "!" : undefined },
    { tab: "level", en: "Level", ar: "الليفل", badge: shortages.some((r) => r.key === "m15") ? "!" : undefined },
    { tab: "skills", en: "Skills", ar: "المهارات", badge: plan.blockers.some((b) => b.kind === "skill-gate") ? "!" : undefined },
    { tab: "weapon", en: "Exclusive", ar: "الحصري" },
  ];
  const ok = !!h && !shardShort && !shortages.length && !plan.blockers.length && !plan.gaps.some((g) => g.kind === "invalid");
  const anything = Object.values(plan.required).some((x) => x > 0);

  const copy = () => {
    const L: string[] = [`${h?.name ?? "—"} · ${t("Hero Upgrade Plan", "خطة ترقية البطل")}`];
    L.push(`${t("Stars", "النجوم")}: ${stepLabel(v.sFrom, ar)} → ${stepLabel(v.sTo, ar)}`);
    if (input.level) L.push(`${t("Level", "الليفل")}: ${v.lFrom} → ${v.lTo}`);
    for (const [k, req] of Object.entries(plan.required)) {
      const miss = k === shardKey ? (plan.shardMissing ?? 0) : Math.max(0, req - (v.owned[k] ?? 0));
      L.push(`• ${itemLabel(k, ar)}: ${fmt(req)}${miss ? ` (${t("missing", "ناقص")} ${fmt(miss)})` : ""}`);
    }
    for (const b of plan.blockers) L.push(`! ${blockerText(b, ar)}`);
    return L.join("\n");
  };

  return (
    <ToolLayout
      inputs={
        <>
          <Card>
            <HeroPicker value={v.hero} onChange={(hero) => d.update({ hero, skills: {}, wFrom: 0, wTo: 0 })} />
          </Card>
          <Seg label={t("Plan section", "جزء الخطة")} value={v.tab} onChange={(tab) => d.update({ tab })} options={sections.map((s) => ({ value: s.tab, label: ar ? s.ar : s.en, badge: s.badge }))} />
          {v.tab === "stars" && <StarsInputs />}
          {v.tab === "level" && <LevelInputs />}
          {v.tab === "skills" && <SkillInputs />}
          {v.tab === "weapon" && <WeaponInputs />}
          <DraftBar saved={d.saved} onSave={d.save} onReset={d.reset} />
        </>
      }
      summary={
        <>
          {!h ? (
            <Answer tone="info">{t("Choose a hero to build a plan.", "اختار بطل علشان تعمل خطة.")}</Answer>
          ) : !anything && !plan.blockers.length ? (
            <Answer tone="info" sub={t("Set a target in Stars, Level, Skills or Exclusive.", "حدد هدف في النجوم أو الليفل أو المهارات أو الحصري.")}>
              {t("Nothing to upgrade yet.", "مفيش ترقية لسه.")}
            </Answer>
          ) : ok ? (
            <Answer tone="ok">{t("You have everything for this plan.", "عندك كل اللي محتاجه للخطة دي.")}</Answer>
          ) : (
            <Answer tone={plan.blockers.length ? "blocked" : "short"} sub={t("Owned amounts are what you typed; nothing is spent automatically.", "الكميات اللي عندك هي اللي كتبتها؛ مفيش حاجة بتتصرف لوحدها.")}>
              {plan.blockers.length
                ? blockerText(plan.blockers[0], ar)
                : t(`${(shardShort ? 1 : 0) + shortages.length} material${(shardShort ? 1 : 0) + shortages.length > 1 ? "s" : ""} short`, `ناقصك ${(shardShort ? 1 : 0) + shortages.length} مادة`)}
            </Answer>
          )}
          {h && (
            <Card title={t("Combined summary", "الملخص الكامل")} aside={<CopyPlan text={copy} />}>
              {shardKey && shardReq > 0 && (
                <div className="mb-2 grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)] gap-2">
                  <Stat label={itemLabel(shardKey, ar)} value={fmt(shardReq)} />
                  <Stat label={t("Owned (hero)", "عندك (البطل)")} value={fmt(v.sSpecific ?? 0)} />
                  <Stat label={t("Missing", "الناقص")} value={fmt(plan.shardMissing ?? 0)} tone={shardShort ? "gold" : "accent"} />
                </div>
              )}
              <ResTable rows={otherRows} onOwned={(k, n) => d.update({ owned: { ...v.owned, [k]: n } })} emptyText={shardReq ? " " : undefined} />
              {(plan.blockers.length > 0 || shortages.length > 0 || shardShort) && (
                <div className="mt-3 flex flex-wrap gap-2">
                  {shardShort && <JumpChip onClick={() => d.update({ tab: "stars" })}>{t("Shards", "الشظايا")}</JumpChip>}
                  {shortages.map((r) => (
                    <JumpChip key={r.key} onClick={() => d.update({ tab: sectionOf(plan.bySection, r.key) })}>
                      {itemLabel(r.key, ar)}
                    </JumpChip>
                  ))}
                  {plan.blockers.map((b, i) => (
                    <JumpChip key={i} tone="red" onClick={() => d.update({ tab: b.section })}>
                      {blockerText(b, ar)}
                    </JumpChip>
                  ))}
                </div>
              )}
            </Card>
          )}
          <GapNotes gaps={plan.gaps} />
          {plan.hqMin != null && input.level && <Note>{t(`Level ${v.lTo} needs Warden's Office level ${plan.hqMin}.`, `ليفل ${v.lTo} محتاج مكتب المأمور ليفل ${plan.hqMin}.`)}</Note>}
          <SourceLink slug="hero" />
        </>
      }
    />
  );
}

function sectionOf(by: Record<Tab, Cost>, key: string): Tab {
  return (["level", "skills", "weapon", "stars"] as Tab[]).find((s) => by[s][key]) ?? "stars";
}

function JumpChip({ children, onClick, tone }: { children: React.ReactNode; onClick: () => void; tone?: "red" }) {
  return (
    <button type="button" onClick={onClick} className={cn("min-h-9 rounded-full px-3 text-[0.78rem] font-bold", tone === "red" ? "bg-red-500/10 text-red-300 hover:bg-red-500/20" : "bg-gold/10 text-gold hover:bg-gold/20")}>
      {children}
    </button>
  );
}

function blockerText(b: ReturnType<typeof heroPlan>["blockers"][number], ar: boolean) {
  if (b.kind === "recruit") return ar ? "لازم تجند البطل الأول (حدد هدف النجوم من «متجند» أو أعلى)" : "Recruit the hero first (set the Stars target to Recruited or higher)";
  return ar
    ? `${b.skill} ليفل ${b.level} محتاج ${stepLabel(b.needSteps, true)} (هدفك ${stepLabel(b.haveSteps, true)})`
    : `${b.skill} Lv.${b.level} needs ${stepLabel(b.needSteps, false)} (your target is ${stepLabel(b.haveSteps, false)})`;
}

function GapNotes({ gaps }: { gaps: ReturnType<typeof heroPlan>["gaps"] }) {
  const { t } = useT();
  const seen = new Set<string>();
  return (
    <>
      {gaps
        .filter((g) => (seen.has(g.kind + g.section) ? false : (seen.add(g.kind + g.section), true)))
        .map((g, i) => (
          <Note key={i} kind={g.kind === "invalid" ? "warn" : "data"}>
            {g.kind === "no-exp"
              ? t("This hero's source page has no EXP series, so level costs can't be calculated. Levels are not free: check in game.", "صفحة البطل ده في المصدر مفيهاش جدول خبرة، فمش هنقدر نحسب الليفلات. الليفلات مش ببلاش: اتأكد من اللعبة.")
              : g.kind === "no-weapon"
                ? t("No exclusive equipment path is supplied for this hero.", "مفيش مسار سلاح حصري للبطل ده في البيانات.")
                : g.kind === "no-hero"
                  ? t("Choose a hero for this section.", "اختار بطل للجزء ده.")
                  : t(`Check the ${g.section} inputs: current must not be above target, and values must be within range.`, `راجع مدخلات ${g.section}: الحالي مينفعش يكون أعلى من الهدف، والقيم لازم تكون في المدى.`)}
          </Note>
        ))}
    </>
  );
}

function StarsInputs({ focused }: { focused?: boolean }) {
  const { t } = useT();
  const d = useHeroDraft();
  const v = d.value;
  const sh = useCalcData<ShardData>("shards");
  const excluded = !!v.hero && sh.excludeUniversal.includes(v.hero);
  return (
    <Card title={focused ? undefined : t("Stars & shards", "النجوم والشظايا")}>
      <div className="space-y-3">
        <Grid2>
          <StepSelect label={t("Current", "الحالي")} value={v.sFrom} onChange={(sFrom) => d.update({ sFrom, sTo: Math.max(sFrom, v.sTo, 0) })} />
          <StepSelect label={t("Target", "الهدف")} value={v.sTo} min={Math.max(0, v.sFrom)} onChange={(sTo) => d.update({ sTo })} />
        </Grid2>
        <NumField label={t("Hero shards owned", "شظايا البطل اللي عندك")} value={v.sSpecific} onChange={(sSpecific) => d.update({ sSpecific })} />
        <div className="rounded-xl bg-bg/50 p-3">
          <NumField label={t("Universal shards owned (optional)", "الشظايا العامة اللي عندك (اختياري)")} value={v.sUniversal} onChange={(sUniversal) => d.update({ sUniversal })} />
          <Toggle
            checked={v.uConfirm && !excluded}
            disabled={excluded || !v.hero}
            onChange={(uConfirm) => d.update({ uConfirm })}
            label={t("Allow universal shards for this hero", "اسمح بالشظايا العامة للبطل ده")}
            hint={
              excluded
                ? t("Not allowed for this hero (Phoenix and Tyronn are excluded).", "مش مسموح للبطل ده (Phoenix و Tyronn مستثنيين).")
                : t("Only if the game accepts universal shards of the matching rarity for this hero. Never used for recruitment.", "بس لو اللعبة بتقبل شظايا عامة بنفس الندرة للبطل ده. مش بتستخدم للتجنيد أبدًا.")
            }
          />
        </div>
      </div>
    </Card>
  );
}

function LevelInputs({ focused }: { focused?: boolean }) {
  const { t } = useT();
  const d = useHeroDraft();
  const v = d.value;
  const ex = useCalcData<ExpData>("hero-exp");
  const max = ex.levels.length;
  const progMax = v.lFrom ? (ex.levels[v.lFrom - 1]?.exp ?? 1) - 1 : undefined;
  return (
    <Card title={focused ? undefined : t("Level & EXP", "الليفل والخبرة")}>
      <div className="space-y-3">
        <Grid2>
          <NumField label={t("Current level", "الليفل الحالي")} value={v.lFrom} min={1} max={max} required onChange={(lFrom) => d.update({ lFrom })} />
          <NumField label={t("Target level", "الليفل المستهدف")} value={v.lTo} min={v.lFrom ?? 1} max={max} required onChange={(lTo) => d.update({ lTo })} />
        </Grid2>
        <NumField label={t("EXP already in the current level", "الخبرة اللي في الليفل الحالي")} value={v.lProgress} max={progMax} onChange={(lProgress) => d.update({ lProgress })} />
        <NumField label={t("Your Warden's Office level (optional)", "ليفل مكتب المأمور (اختياري)")} value={v.office} min={1} max={30} onChange={(office) => d.update({ office })} hint={t("Used to tell a level cap apart from missing EXP.", "علشان نفرق بين حد الليفل ونقص الخبرة.")} />
      </div>
    </Card>
  );
}

function SkillInputs() {
  const { t } = useT();
  const d = useHeroDraft();
  const v = d.value;
  const { heroes } = useHeroes();
  const h = v.hero ? heroes[v.hero] : null;
  if (!h) return <Note>{t("Choose a hero to see their skills.", "اختار بطل علشان تشوف مهاراته.")}</Note>;
  return (
    <Card title={t("Skills", "المهارات")}>
      <div className="space-y-3">
        {h.skills.map((s, i) => {
          const st = v.skills[i] ?? { from: null, to: null };
          const set = (p: Partial<SkillState>) => d.update({ skills: { ...v.skills, [i]: { ...st, ...p } } });
          const opts = Array.from({ length: s.costs.length + 1 }, (_, lv) => ({ value: lv, label: lv === 0 ? t("Lv.0 (locked)", "ليفل 0 (مقفول)") : `Lv.${lv}${lv > 0 && s.gates[lv - 1] ? ` · ${stepLabel(s.gates[lv - 1], false)}` : ""}` }));
          return (
            <div key={i} className="rounded-xl bg-bg/50 p-3">
              <div className="mb-2 text-[0.88rem] font-bold text-text">{s.name}</div>
              <Grid2>
                <SelectField label={t("Current", "الحالي")} value={st.from ?? -1} onChange={(from) => set({ from: from < 0 ? null : from, to: from < 0 ? null : Math.max(from, st.to ?? from) })} options={[{ value: -1, label: t("Not planned", "مش في الخطة") }, ...opts]} />
                <SelectField label={t("Target", "الهدف")} value={st.from == null ? -1 : (st.to ?? -1)} onChange={(to) => set({ to: to < 0 ? null : to })} options={[{ value: -1, label: "—" }, ...(st.from == null ? [] : opts.filter((o) => o.value >= st.from!))]} />
              </Grid2>
            </div>
          );
        })}
        <p className="text-[0.74rem] text-dim">{t("Each level shows the minimum star progress it needs.", "كل ليفل جنبه أقل تقدم نجوم محتاجه.")}</p>
      </div>
    </Card>
  );
}

function WeaponInputs({ focused }: { focused?: boolean }) {
  const { t } = useT();
  const d = useHeroDraft();
  const v = d.value;
  const { heroes } = useHeroes();
  const h = v.hero ? heroes[v.hero] : null;
  const max = h?.weapon?.max ?? 10;
  if (h && !h.weapon) return <Note kind="data">{t("No exclusive equipment path is supplied for this hero.", "مفيش مسار سلاح حصري للبطل ده في البيانات.")}</Note>;
  const opts = Array.from({ length: max + 1 }, (_, lv) => ({ value: lv, label: lv === 0 ? t("Locked", "مقفول") : `Lv.${lv}` }));
  return (
    <Card title={focused ? undefined : t("Exclusive equipment", "السلاح الحصري")}>
      <Grid2>
        <SelectField label={t("Current", "الحالي")} value={v.wFrom} onChange={(wFrom) => d.update({ wFrom, wTo: Math.max(wFrom, v.wTo) })} options={opts} />
        <SelectField label={t("Target", "الهدف")} value={v.wTo} onChange={(wTo) => d.update({ wTo })} options={opts.filter((o) => o.value >= v.wFrom)} />
      </Grid2>
      <p className="mt-2 text-[0.74rem] text-dim">{t("Unlocking counts once and is the first level.", "الفتح بيتحسب مرة واحدة وهو أول ليفل.")}</p>
    </Card>
  );
}

// ---------------- Focused: Hero Shards ----------------
export function ShardsTool() {
  const { t } = useT();
  const d = useHeroDraft();
  const v = d.value;
  const sh = useCalcData<ShardData>("shards");
  const excluded = !!v.hero && sh.excludeUniversal.includes(v.hero);
  const eligible = !!v.hero && !excluded && v.uConfirm;
  const universal = eligible ? (v.sUniversal ?? 0) : 0;
  const specific = v.sSpecific ?? 0;
  let r: ReturnType<typeof shards> | null = null;
  try {
    r = shards(sh, v.sFrom, v.sTo, specific, universal, eligible);
  } catch (e) {
    if (!(e instanceof CalcError)) throw e;
  }
  // Inventory mode: recruit first with hero shards, then climb as far as the stock allows.
  const start = Math.max(0, v.sFrom);
  const recruitCost = v.sFrom === -1 ? sh.recruit : 0;
  const canRecruit = specific >= recruitCost;
  const stock = canRecruit ? specific - recruitCost + universal : 0;
  const rows = sh.steps.map((n) => ({ s: n }));
  const reached = canRecruit ? reach(rows, start, { s: stock }) : v.sFrom;
  const spent = canRecruit ? cost(rows, start, reached).s ?? 0 : 0;
  const next = reached >= 0 && reached < 30 ? sh.steps[reached] : null;
  const nextShort = next != null ? next - (stock - spent) : null;

  return (
    <ToolLayout
      inputs={
        <>
          <ModeSeg value={v.mode} onChange={(mode) => d.update({ mode })} />
          <Card>
            <HeroPicker value={v.hero} onChange={(hero) => d.update({ hero })} optional />
          </Card>
          <StarsInputs focused />
          <DraftBar saved={d.saved} onSave={d.save} onReset={d.reset} />
        </>
      }
      summary={
        <>
          {v.mode === "target" ? (
            r ? (
              <Answer tone={r.missing ? "short" : "ok"} sub={r.needSpecific ? t(`${fmt(r.needSpecific)} of the missing shards are for recruitment and must be hero shards.`, `${fmt(r.needSpecific)} من الناقص للتجنيد ولازم تكون شظايا البطل نفسه.`) : undefined}>
                {r.missing ? t(`${fmt(r.missing)} shards missing`, `ناقصك ${fmt(r.missing)} شظية`) : t("You have enough shards.", "عندك شظايا كفاية.")}
              </Answer>
            ) : (
              <Answer tone="blocked">{t("Target must be at or above current.", "الهدف لازم يكون أعلى من الحالي أو زيه.")}</Answer>
            )
          ) : (
            <Answer tone={canRecruit ? "ok" : "short"} sub={next != null && canRecruit ? t(`Next: ${stepLabel(reached + 1, false)} needs ${fmt(next)}; you are ${fmt(Math.max(0, nextShort ?? 0))} short.`, `الجاية: ${stepLabel(reached + 1, true)} محتاجة ${fmt(next)}؛ ناقصك ${fmt(Math.max(0, nextShort ?? 0))}.`) : undefined}>
              {!canRecruit
                ? t(`Recruitment needs ${fmt(recruitCost)} hero shards; you have ${fmt(specific)}.`, `التجنيد محتاج ${fmt(recruitCost)} شظية من البطل؛ عندك ${fmt(specific)}.`)
                : t(`You can reach ${stepLabel(reached, false)}`, `تقدر توصل ${stepLabel(reached, true)}`)}
            </Answer>
          )}
          {r && v.mode === "target" && (
            <Card title={t("Breakdown", "التفاصيل")}>
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2 sm:grid-cols-[repeat(4,minmax(0,1fr))]">
                <Stat label={t("Required", "المطلوب")} value={fmt(r.total)} />
                <Stat label={t("Hero shards", "شظايا البطل")} value={fmt(specific)} />
                <Stat label={t("Universal used", "العامة المستخدمة")} value={fmt(eligible ? Math.min(universal, Math.max(0, r.total - recruitCost - Math.max(0, specific - recruitCost))) : 0)} />
                <Stat label={t("Missing", "الناقص")} value={fmt(r.missing)} tone={r.missing ? "gold" : "accent"} />
              </div>
              {v.sTo < 30 && (
                <p className="mt-3 text-[0.82rem] text-muted">
                  {t(`After the target, the next tier (${stepLabel(v.sTo + 1, false)}) costs ${fmt(sh.steps[v.sTo])}.`, `بعد الهدف، المرحلة الجاية (${stepLabel(v.sTo + 1, true)}) بـ ${fmt(sh.steps[v.sTo])}.`)}
                </p>
              )}
            </Card>
          )}
          {v.sUniversal ? !eligible && <Note kind="warn">{t("Universal shards are not counted until you allow them for an eligible hero.", "الشظايا العامة مش بتتحسب غير لما تسمح بيها لبطل مسموح له.")}</Note> : null}
          <Note>{t(`Recruitment costs ${sh.recruit} hero shards. Six steps make one star; 0★ to 5★ is ${fmt(cost(rows, 0, 30).s ?? 0)} after recruitment.`, `التجنيد بـ ${sh.recruit} شظية. كل 6 خطوات نجمة؛ من 0★ لـ 5★ = ${fmt(cost(rows, 0, 30).s ?? 0)} بعد التجنيد.`)}</Note>
          <SourceLink slug="shards" />
        </>
      }
    />
  );
}

// ---------------- Focused: Hero EXP ----------------
export function HeroExpTool() {
  const { t } = useT();
  const d = useHeroDraft();
  const v = d.value;
  const ex = useCalcData<ExpData>("hero-exp");
  const { heroes } = useHeroes();
  const h = v.hero ? heroes[v.hero] : null;
  const owned = ex.items.reduce((s, it) => s + (v.expItems[it.name] ?? 0) * it.exp, 0) + (v.owned.m15 ?? 0);
  let r: ReturnType<typeof exp> | null = null;
  if (v.lFrom != null && v.lTo != null && v.lTo >= v.lFrom) {
    try {
      r = exp(ex, v.lFrom, v.lTo, v.lProgress ?? 0);
    } catch (e) {
      if (!(e instanceof CalcError)) throw e;
    }
  }
  const missing = r ? Math.max(0, r.exp - owned) : 0;
  const overflow = r ? Math.max(0, owned - r.exp) : 0;
  // Highest level the Office allows.
  const officeCap = v.office != null ? ex.levels.filter((l) => l.hq <= v.office!).reduce((m, l) => Math.max(m, l.lv), 0) : null;
  // Inventory mode.
  const rows = ex.levels.slice(0, -1).map((l) => ({ exp: l.exp ?? 0 }));
  let reachLv: number | null = null;
  if (v.lFrom != null && v.lFrom >= 1 && v.lFrom <= ex.levels.length) {
    try {
      reachLv = reach(rows, v.lFrom - 1, { exp: owned + (v.lProgress ?? 0) }) + 1;
    } catch (e) {
      if (!(e instanceof CalcError)) throw e;
    }
  }
  const capped = reachLv != null && officeCap != null && reachLv > officeCap;

  return (
    <ToolLayout
      inputs={
        <>
          <ModeSeg value={v.mode} onChange={(mode) => d.update({ mode })} />
          <Card>
            <HeroPicker value={v.hero} onChange={(hero) => d.update({ hero })} optional />
          </Card>
          {h && !h.hasEXP ? <Note kind="data">{t("This hero's source page has no EXP series. Calculate without a hero only if you know the hero uses the standard table.", "صفحة البطل ده مفيهاش جدول خبرة. احسب من غير بطل بس لو متأكد إنه بيستخدم الجدول العادي.")}</Note> : null}
          <LevelInputs focused />
          <Card title={t("EXP items you own", "عناصر الخبرة اللي عندك")}>
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3">
              {ex.items.map((it) => (
                <NumField key={it.name} label={it.name} value={v.expItems[it.name] ?? null} onChange={(n) => d.update({ expItems: { ...v.expItems, [it.name]: n } })} />
              ))}
              <NumField label={t("Loose Hero EXP", "خبرة أبطال سايبة")} value={v.owned.m15 ?? null} onChange={(n) => d.update({ owned: { ...v.owned, m15: n } })} />
            </div>
          </Card>
          <DraftBar saved={d.saved} onSave={d.save} onReset={d.reset} />
        </>
      }
      summary={
        <>
          {h && !h.hasEXP ? (
            <Answer tone="blocked">{t("No EXP data for this hero.", "مفيش بيانات خبرة للبطل ده.")}</Answer>
          ) : v.mode === "target" ? (
            r ? (
              <Answer tone={missing ? "short" : "ok"} sub={t(`Needs Warden's Office ${r.hq}.`, `محتاج مكتب المأمور ${r.hq}.`)}>
                {missing ? t(`${fmt(missing)} EXP missing`, `ناقصك ${fmt(missing)} خبرة`) : t("You have enough EXP.", "عندك خبرة كفاية.")}
              </Answer>
            ) : (
              <Answer tone="info">{t("Enter current and target level.", "اكتب الليفل الحالي والمستهدف.")}</Answer>
            )
          ) : reachLv != null ? (
            <Answer tone={capped ? "short" : "ok"} sub={capped ? t(`Your Office ${v.office} caps heroes at level ${officeCap}: that is a level cap, not missing EXP.`, `مكتبك ${v.office} بيوقف الأبطال عند ليفل ${officeCap}: ده حد ليفل، مش نقص خبرة.`) : undefined}>
              {t(`Your EXP reaches level ${capped ? officeCap : reachLv}`, `خبرتك توصلك لليفل ${capped ? officeCap : reachLv}`)}
            </Answer>
          ) : (
            <Answer tone="info">{t("Enter your current level.", "اكتب الليفل الحالي.")}</Answer>
          )}
          {r && v.mode === "target" && (
            <Card title={t("EXP", "الخبرة")}>
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2 sm:grid-cols-[repeat(4,minmax(0,1fr))]">
                <Stat label={t("Required", "المطلوب")} value={fmt(r.exp)} />
                <Stat label={t("Owned", "عندك")} value={fmt(owned)} />
                <Stat label={t("Missing", "الناقص")} value={fmt(missing)} tone={missing ? "gold" : "accent"} />
                <Stat label={t("Overflow", "الزيادة")} value={fmt(overflow)} />
              </div>
              {missing > 0 && (
                <div className="mt-3">
                  <p className="mb-1.5 text-[0.78rem] font-semibold text-dim">{t("The missing EXP equals any one of:", "الخبرة الناقصة تساوي واحدة من دول:")}</p>
                  <ul className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-1.5 text-[0.84rem]">
                    {ex.items.map((it) => (
                      <li key={it.name} className="rounded-lg bg-bg/50 px-2.5 py-2 text-muted">
                        <span className="font-display font-bold text-white tabular-nums">{fmt(Math.ceil(missing / it.exp))}</span> × {it.name}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
              {officeCap != null && v.lTo != null && v.lTo > officeCap && <Note kind="warn">{t(`Your Office ${v.office} allows up to level ${officeCap}; upgrade the Office before level ${v.lTo}.`, `مكتبك ${v.office} يسمح لحد ليفل ${officeCap}؛ رقي المكتب قبل ليفل ${v.lTo}.`)}</Note>}
            </Card>
          )}
          <SourceLink slug="hero-exp" />
        </>
      }
    />
  );
}

// ---------------- Focused: Exclusive Equipment ----------------
export function WeaponTool() {
  const { t, ar } = useT();
  const d = useHeroDraft();
  const v = d.value;
  const w = useCalcData<WeaponData>("weapon");
  const { heroes } = useHeroes();
  const h = v.hero ? heroes[v.hero] : null;
  const rows: Cost[] = h?.weapon ? h.weapon.costs : w.costs.map((n) => ({ parts: n }));
  const key = Object.keys(rows[0] ?? {})[0] ?? "parts";
  const label = key === "parts" ? t("Exclusive equipment parts (hero-specific)", "قطع السلاح الحصري (خاصة بالبطل)") : itemLabel(key, ar);
  const owned = v.owned[key] ?? null;
  let req = 0;
  let bad = false;
  try {
    req = cost(rows, v.wFrom, v.wTo)[key] ?? 0;
  } catch (e) {
    if (!(e instanceof CalcError)) throw e;
    bad = true;
  }
  const reached = reach(rows, Math.min(v.wFrom, rows.length), { [key]: owned ?? 0 });
  const noPath = h && !h.weapon;
  return (
    <ToolLayout
      inputs={
        <>
          <ModeSeg value={v.mode} onChange={(mode) => d.update({ mode })} />
          <Card>
            <HeroPicker value={v.hero} onChange={(hero) => d.update({ hero, wFrom: 0, wTo: 0 })} optional />
          </Card>
          <WeaponInputs focused />
          {!noPath && (
            <Card>
              <NumField label={`${label} · ${t("owned", "عندك")}`} value={owned} onChange={(n) => d.update({ owned: { ...v.owned, [key]: n } })} />
            </Card>
          )}
          <DraftBar saved={d.saved} onSave={d.save} onReset={d.reset} />
        </>
      }
      summary={
        <>
          {noPath ? (
            <Answer tone="blocked">{t("No exclusive path for this hero.", "مفيش سلاح حصري للبطل ده.")}</Answer>
          ) : v.mode === "target" ? (
            bad ? (
              <Answer tone="blocked">{t("Target must be at or above current.", "الهدف لازم يكون أعلى من الحالي أو زيه.")}</Answer>
            ) : (
              <Answer tone={req > (owned ?? 0) ? "short" : req ? "ok" : "info"}>
                {req ? (req > (owned ?? 0) ? t(`${fmt(req - (owned ?? 0))} parts missing`, `ناقصك ${fmt(req - (owned ?? 0))} قطعة`) : t("You have enough parts.", "عندك قطع كفاية.")) : t("Set a target level.", "حدد ليفل الهدف.")}
              </Answer>
            )
          ) : (
            <Answer tone="ok" sub={reached < rows.length ? t(`Next level needs ${fmt(rows[reached][key])}.`, `الليفل الجاي محتاج ${fmt(rows[reached][key])}.`) : undefined}>
              {reached === 0 ? t("Not enough to unlock yet.", "مش كفاية للفتح لسه.") : t(`You can reach Lv.${reached}`, `تقدر توصل ليفل ${reached}`)}
            </Answer>
          )}
          {!noPath && v.mode === "target" && req > 0 && (
            <Card title={t("Parts", "القطع")}>
              <ResTable rows={[{ key, required: req, owned, label }]} />
              {!h && <Note>{t("Without a hero this uses the shared part series; each hero spends their own named parts.", "من غير بطل بنستخدم الجدول العام؛ كل بطل بيصرف قطعه الخاصة بالاسم.")}</Note>}
            </Card>
          )}
          <SourceLink slug="weapon" />
          {lockHint(v.wFrom, t)}
        </>
      }
    />
  );
}

function lockHint(from: number, t: (en: string, ar: string) => string) {
  return from === 0 ? (
    <p className="flex items-center gap-1.5 text-[0.76rem] text-dim">
      <Lock className="size-3.5" />
      {t("Locked: the first level is the unlock.", "مقفول: أول ليفل هو الفتح.")}
    </p>
  ) : null;
}
