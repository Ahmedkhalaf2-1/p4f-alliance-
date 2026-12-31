"use client";

import { Plus, Trash2 } from "lucide-react";
import { CalcError, days, hunts, permitBasisPoints, permits, vip, type MigrationData, type StaminaData, type VipData } from "@/lib/calc/core";
import { itemLabel, useCalcData } from "@/lib/calc/data";
import { fmt, fmtTime, minCostPacks } from "@/lib/calc/util";
import { Answer, Card, CopyPlan, DraftBar, Field, Grid2, Note, NumField, Seg, SelectField, SourceLink, Stat, ToolLayout, useDraft, useT } from "./ui";

// ---------------- VIP ----------------
type V = { a: number; b: number; progress: number | null; items: Record<string, number | null>; loose: number | null; nextDay: number | null };

export function VipTool() {
  const { t } = useT();
  const data = useCalcData<VipData>("vip");
  const max = data.step.length + 1;
  const d = useDraft<V>("vip", { a: 1, b: 2, progress: null, items: {}, loose: null, nextDay: null });
  const v = d.value;
  const owned = data.items.reduce((s, it) => s + (v.items[it.name] ?? 0) * it.points, 0) + (v.loose ?? 0);
  let r: ReturnType<typeof vip> | null = null;
  let err = "";
  try {
    if (v.b <= v.a) throw new CalcError();
    r = vip(data, v.a, v.b, v.progress ?? 0, owned);
  } catch (e) {
    if (!(e instanceof CalcError)) throw e;
    err = v.b <= v.a ? t("Target must be above current.", "الهدف لازم يكون أعلى من الحالي.") : t(`Points within VIP ${v.a} must be below ${fmt(data.step[v.a - 1] ?? 0)}.`, `النقاط في VIP ${v.a} لازم تكون أقل من ${fmt(data.step[v.a - 1] ?? 0)}.`);
  }
  const signDays = r && v.nextDay != null && v.nextDay >= 1 && v.nextDay <= data.signIn.length ? days(data, r.points, v.nextDay) : null;
  const levels = Array.from({ length: max }, (_, i) => i + 1);
  const copy = () => [`VIP ${v.a} → VIP ${v.b}`, `${t("Missing points", "النقاط الناقصة")}: ${fmt(r?.points ?? 0)}`, `${t("Diamond equivalent", "المعادل بالماس")}: ${fmt(r?.diamonds ?? 0)}`].join("\n");
  return (
    <ToolLayout
      inputs={
        <>
          <Card title="VIP">
            <div className="space-y-3">
              <Grid2>
                <SelectField label={t("Current VIP", "VIP الحالي")} value={v.a} onChange={(a) => d.update({ a, b: Math.max(a + 1, v.b) > max ? max : Math.max(a + 1, v.b) })} options={levels.slice(0, -1).map((l) => ({ value: l, label: `VIP ${l}` }))} />
                <SelectField label={t("Target VIP", "VIP المستهدف")} value={v.b} onChange={(b) => d.update({ b })} options={levels.filter((l) => l > v.a).map((l) => ({ value: l, label: `VIP ${l}` }))} />
              </Grid2>
              <NumField label={t(`Points inside VIP ${v.a}`, `النقاط جوه VIP ${v.a}`)} value={v.progress} max={(data.step[v.a - 1] ?? 1) - 1} onChange={(progress) => d.update({ progress })} hint={t(`VIP ${v.a} → ${v.a + 1} needs ${fmt(data.step[v.a - 1] ?? 0)}.`, `VIP ${v.a} → ${v.a + 1} محتاج ${fmt(data.step[v.a - 1] ?? 0)}.`)} />
            </div>
          </Card>
          <Card title={t("VIP point items you own", "عناصر نقاط VIP اللي عندك")}>
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3 sm:grid-cols-[repeat(3,minmax(0,1fr))]">
              {data.items.map((it) => (
                <NumField key={it.name} label={it.name} value={v.items[it.name] ?? null} onChange={(n) => d.update({ items: { ...v.items, [it.name]: n } })} />
              ))}
            </div>
          </Card>
          <Card>
            <NumField label={t("Next sign-in reward day (optional)", "يوم مكافأة الدخول الجاي (اختياري)")} value={v.nextDay} min={1} max={data.signIn.length} onChange={(nextDay) => d.update({ nextDay })} hint={t(`Day 1–${data.signIn.length}, as shown in game.`, `يوم 1–${data.signIn.length}، زي ما في اللعبة.`)} />
          </Card>
          <DraftBar saved={d.saved} onSave={d.save} onReset={d.reset} />
        </>
      }
      summary={
        <>
          {err ? <Answer tone="blocked">{err}</Answer> : <Answer tone={r!.points ? "short" : "ok"}>{r!.points ? t(`${fmt(r!.points)} VIP points missing`, `ناقصك ${fmt(r!.points)} نقطة VIP`) : t("You have enough points.", "عندك نقاط كفاية.")}</Answer>}
          {r && (
            <Card title={t("Details", "التفاصيل")} aside={<CopyPlan text={copy} />}>
              <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2">
                <Stat label={t("Points from items", "نقاط من العناصر")} value={fmt(owned)} />
                <Stat label={t("Missing", "الناقص")} value={fmt(r.points)} tone={r.points ? "gold" : "accent"} />
                <Stat label={t("Diamond equivalent", "المعادل بالماس")} value={fmt(r.diamonds)} />
                <Stat label={t("Sign-in days", "أيام الدخول")} value={signDays != null ? fmt(signDays) : "—"} />
              </div>
              <p className="mt-3 text-[0.78rem] text-dim">
                {t(`Diamonds are only an equivalent (${data.rate} per point), not a purchase. Sign-in days assume an unbroken streak starting at the day you entered, capped at ${fmt(data.signIn.at(-1)!)} points a day.`, `الماس مجرد معادل (${data.rate} لكل نقطة)، مش شراء. أيام الدخول بتفترض إنك مكمل من غير ما تقطع من اليوم اللي كتبته، وأقصاه ${fmt(data.signIn.at(-1)!)} نقطة في اليوم.`)}
              </p>
            </Card>
          )}
          <SourceLink slug="vip" extra={t("All 11 thresholds cross-checked with one other source.", "الـ11 حد اتراجعوا مع مصدر تاني.")} />
        </>
      }
    />
  );
}

// ---------------- Stamina ----------------
type St = { current: number | null; waitH: number | null; waitM: number | null; flasks: Record<string, number | null>; action: "beast" | "fugitive" | "custom"; unit: number | null; event: number; fugitiveLv: number | null; points: number | null };

export function StaminaTool() {
  const { t, ar } = useT();
  const data = useCalcData<StaminaData>("stamina");
  const d = useDraft<St>("stamina", { current: null, waitH: null, waitM: null, flasks: {}, action: "beast", unit: null, event: -1, fugitiveLv: null, points: null });
  const v = d.value;
  const base = v.action === "beast" ? data.beast : v.action === "fugitive" ? data.fugitive : null;
  const unit = v.unit ?? base;
  const extra = data.flasks.reduce((s, f) => s + (v.flasks[f.key] ?? 0) * f.stamina, 0);
  const seconds = (v.waitH ?? 0) * 3600 + (v.waitM ?? 0) * 60;
  let r: ReturnType<typeof hunts> | null = null;
  if (unit && unit > 0) {
    try {
      r = hunts(data, v.current ?? 0, seconds, extra, unit);
    } catch (e) {
      if (!(e instanceof CalcError)) throw e;
    }
  }
  // Spending continuously while it regenerates: no regeneration is lost at the cap.
  const continuous = (v.current ?? 0) + Math.floor(seconds / data.secs) * data.per + extra;
  const contCount = unit ? Math.floor(continuous / unit) : 0;
  const ev = v.event >= 0 ? data.hunts[v.event] : null;
  const fugitiveRate = ev?.fugitive && v.fugitiveLv != null ? (ev.fugitive.find(([lo, hi]) => v.fugitiveLv! >= lo && v.fugitiveLv! <= hi)?.[2] ?? null) : null;
  const sourceRate = ev ? (v.action === "beast" ? ev.beast : v.action === "fugitive" ? fugitiveRate : null) : null;
  const rate = v.points ?? sourceRate;
  const capWait = Math.max(0, data.max - (v.current ?? 0)) * (data.secs / data.per);
  const copy = () => [`${t("Stamina", "الطاقة")}: ${fmt(r?.available ?? 0)} → ${fmt(r?.count ?? 0)} × ${fmt(unit ?? 0)}`, rate != null ? `${t("Projected points", "النقاط المتوقعة")}: ${fmt((r?.count ?? 0) * rate)}` : ""].filter(Boolean).join("\n");

  return (
    <ToolLayout
      inputs={
        <>
          <Card title={t("Stamina", "الطاقة")}>
            <div className="space-y-3">
              <NumField label={t("Current stamina", "الطاقة الحالية")} value={v.current} onChange={(current) => d.update({ current })} hint={t(`Regenerates ${data.per} every ${fmtTime(data.secs)} up to ${data.max}; items can go past the cap.`, `بتزيد ${data.per} كل ${fmtTime(data.secs, true)} لحد ${data.max}؛ العناصر ممكن تعدي الحد.`)} />
              <Grid2>
                <NumField label={t("Wait (hours)", "انتظار (ساعات)")} value={v.waitH} onChange={(waitH) => d.update({ waitH })} />
                <NumField label={t("Wait (minutes)", "انتظار (دقايق)")} value={v.waitM} max={59} onChange={(waitM) => d.update({ waitM })} />
              </Grid2>
            </div>
          </Card>
          <Card title={t("Stamina flasks", "زجاجات الطاقة")}>
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3 sm:grid-cols-[repeat(3,minmax(0,1fr))]">
              {data.flasks.map((f) => (
                <NumField key={f.key} label={`${itemLabel(f.key, ar)} (${f.key})`} value={v.flasks[f.key] ?? null} onChange={(n) => d.update({ flasks: { ...v.flasks, [f.key]: n } })} />
              ))}
            </div>
          </Card>
          <Card title={t("Action", "الأكشن")}>
            <div className="space-y-3">
              <Seg
                label={t("Action", "الأكشن")}
                size="sm"
                value={v.action}
                onChange={(action) => d.update({ action })}
                options={[
                  { value: "beast", label: t(`Beast rally (${data.beast})`, `رالي وحش (${data.beast})`) },
                  { value: "fugitive", label: t(`Fugitive (${data.fugitive})`, `هارب (${data.fugitive})`) },
                  { value: "custom", label: t("Custom", "مخصص") },
                ]}
              />
              <NumField label={t("Actual stamina per action (if discounted)", "الطاقة الفعلية لكل أكشن (لو فيه خصم)")} value={v.unit} min={1} required={v.action === "custom"} onChange={(unit) => d.update({ unit })} placeholder={base != null ? String(base) : undefined} />
              <SelectField label={t("Event (optional)", "الإيفنت (اختياري)")} value={v.event} onChange={(event) => d.update({ event })} options={[{ value: -1, label: t("No event", "من غير إيفنت") }, ...data.hunts.map((h, i) => ({ value: i, label: h.label }))]} />
              {ev && v.action === "fugitive" && ev.fugitive && <NumField label={t("Fugitive level", "ليفل الهارب")} value={v.fugitiveLv} onChange={(fugitiveLv) => d.update({ fugitiveLv })} />}
              <NumField label={t("Event points per action (manual)", "نقاط الإيفنت لكل أكشن (يدوي)")} value={v.points} onChange={(points) => d.update({ points })} placeholder={sourceRate != null ? fmt(sourceRate) : "—"} hint={t("Overrides the source value; use the number your event shows.", "بيلغي قيمة المصدر؛ استخدم الرقم اللي في الإيفنت بتاعك.")} />
            </div>
          </Card>
          <DraftBar saved={d.saved} onSave={d.save} onReset={d.reset} />
        </>
      }
      summary={
        <>
          {r ? (
            <Answer tone="ok" sub={t(`${fmt(r.available)} stamina available, ${fmt(r.left)} left over.`, `${fmt(r.available)} طاقة متاحة، ويفضل ${fmt(r.left)}.`)}>
              {t(`${fmt(r.count)} whole action${r.count === 1 ? "" : "s"}`, `${fmt(r.count)} أكشن كامل`)}
              {rate != null && <span className="block text-[0.95rem] text-gold">{t(`≈ ${fmt(r.count * rate)} event points`, `≈ ${fmt(r.count * rate)} نقطة إيفنت`)}</span>}
            </Answer>
          ) : (
            <Answer tone="info">{t("Enter the stamina cost per action.", "اكتب الطاقة لكل أكشن.")}</Answer>
          )}
          <Card title={t("Waiting vs spending", "الانتظار ولا الصرف")} aside={<CopyPlan text={copy} />}>
            <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2">
              <Stat label={t("Wait, then spend", "استنى وبعدين اصرف")} value={r ? fmt(r.count) : "—"} />
              <Stat label={t("Keep spending while it refills", "اصرف وهي بتتملي")} value={unit ? fmt(contCount) : "—"} />
            </div>
            <p className="mt-2 text-[0.78rem] text-dim">
              {t(`Waiting stops at ${data.max}: you reach the cap in ${fmtTime(capWait)}. Spending before then loses no regeneration (the second number), from a fresh regeneration tick.`, `الانتظار بيقف عند ${data.max}: هتوصل للحد في ${fmtTime(capWait, true)}. لو صرفت قبلها مش هتخسر تجديد (الرقم التاني)، من أول تيك.`)}
            </p>
          </Card>
          <Note kind="warn">{t("Event point values come from the source and are unverified; check your season, role and event rules, and enter the in-game value when they differ.", "قيم نقاط الإيفنت من المصدر ومش متأكد منها؛ راجع الموسم والدور وقواعد الإيفنت، واكتب قيمة اللعبة لو مختلفة.")}</Note>
          <SourceLink slug="stamina" />
        </>
      }
    />
  );
}

// ---------------- Migration ----------------
type Offer = { permits: number | null; price: string; limit: number | null };
type M = { player: number | null; standard: number | null; owned: number | null; currency: string; offers: Offer[] };

function toCents(s: string): number | null {
  const t = s.replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d))).replace(/[٫,]/g, ".").trim();
  if (!t) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(t)) return null;
  const [w, f = ""] = t.split(".");
  return Number(w) * 100 + Number((f + "00").slice(0, 2));
}

export function MigrationTool() {
  const { t } = useT();
  const data = useCalcData<MigrationData>("migration");
  const d = useDraft<M>("migration", { player: null, standard: null, owned: null, currency: "", offers: [] });
  const v = d.value;
  let need: number | null = null;
  let bp: number | null = null;
  let err = "";
  if (v.player != null && v.standard != null) {
    try {
      need = permits(data, v.player, v.standard);
      bp = permitBasisPoints(v.player, v.standard);
    } catch (e) {
      if (!(e instanceof CalcError)) throw e;
      err = t("Standard Migration Points must be above 0.", "نقاط الانتقال القياسية لازم تكون أكبر من 0.");
    }
  }
  const missing = need != null ? Math.max(0, need - (v.owned ?? 0)) : null;
  const packs = v.offers.map((o) => ({ permits: o.permits ?? 0, cents: toCents(o.price) ?? -1, limit: o.limit ?? 0 }));
  const offersValid = v.offers.length > 0 && packs.every((p) => p.permits > 0 && p.cents >= 0 && p.limit > 0);
  const best = missing && offersValid ? minCostPacks(missing, packs) : null;
  const setOffer = (i: number, p: Partial<Offer>) => d.update({ offers: v.offers.map((o, j) => (j === i ? { ...o, ...p } : o)) });
  const money = (c: number) => `${v.currency || ""} ${(c / 100).toFixed(2)}`.trim();
  const copy = () => [`${t("Migration permits", "تصاريح الانتقال")}: ${need ?? "—"} (${t("missing", "ناقص")} ${missing ?? "—"})`, best ? `${t("Cheapest entered offers", "أرخص عروض كتبتها")}: ${money(best.cents)}` : ""].filter(Boolean).join("\n");

  return (
    <ToolLayout
      inputs={
        <>
          <Card title={t("From the in-game migration panel", "من شاشة الانتقال في اللعبة")}>
            <div className="space-y-3">
              <NumField required label={t("Your Migration Points", "نقاط الانتقال بتاعتك")} value={v.player} onChange={(player) => d.update({ player })} />
              <NumField required label={t("Standard Migration Points", "نقاط الانتقال القياسية")} value={v.standard} min={1} onChange={(standard) => d.update({ standard })} />
              <NumField label={t("Permits you own", "التصاريح اللي عندك")} value={v.owned} onChange={(owned) => d.update({ owned })} />
              <p className="text-[0.74rem] text-dim">{t("Use the numbers the game shows. Points are never estimated from power.", "استخدم الأرقام اللي في اللعبة. النقاط مش بتتحسب من القوة أبدًا.")}</p>
            </div>
          </Card>
          <Card title={t("Compare current offers (optional)", "قارن العروض الحالية (اختياري)")}>
            <div className="space-y-3">
              <Field label={t("Currency (one for all offers)", "العملة (واحدة لكل العروض)")}>
                <input value={v.currency} onChange={(e) => d.update({ currency: e.target.value.slice(0, 8) })} placeholder="USD" className="h-11 w-full rounded-lg border border-metal bg-bg/70 px-3 text-sm text-text outline-none focus-visible:border-accent" />
              </Field>
              {v.offers.map((o, i) => (
                <div key={i} className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_minmax(0,1fr)_44px] items-end gap-2 rounded-lg bg-bg/50 p-2.5">
                  <NumField label={t("Permits", "تصاريح")} value={o.permits} min={1} onChange={(permits) => setOffer(i, { permits })} />
                  <Field label={t("Price", "السعر")}>
                    <input value={o.price} inputMode="decimal" dir="ltr" onChange={(e) => setOffer(i, { price: e.target.value })} placeholder="0.00" aria-invalid={o.price !== "" && toCents(o.price) == null} className="h-11 w-full rounded-lg border border-metal bg-bg/70 px-3 font-display font-bold text-white tabular-nums outline-none focus-visible:border-accent aria-[invalid=true]:border-red-400/70" />
                  </Field>
                  <NumField label={t("Limit", "الحد")} value={o.limit} min={1} onChange={(limit) => setOffer(i, { limit })} />
                  <button type="button" onClick={() => d.update({ offers: v.offers.filter((_, j) => j !== i) })} className="grid size-11 place-items-center rounded-lg text-dim hover:text-red-300" aria-label={t("Remove offer", "شيل العرض")}>
                    <Trash2 className="size-4" />
                  </button>
                </div>
              ))}
              <button type="button" onClick={() => d.update({ offers: [...v.offers, { permits: null, price: "", limit: 1 }] })} className="press inline-flex min-h-11 items-center gap-2 rounded-lg border border-dashed border-accent/50 px-4 font-display text-sm font-bold text-accent hover:bg-accent/[0.06]">
                <Plus className="size-4" />
                {t("Add an offer you see in game", "ضيف عرض شايفه في اللعبة")}
              </button>
            </div>
          </Card>
          <DraftBar saved={d.saved} onSave={d.save} onReset={d.reset} />
        </>
      }
      summary={
        <>
          {err ? (
            <Answer tone="blocked">{err}</Answer>
          ) : need == null ? (
            <Answer tone="info">{t("Enter both point values from the game.", "اكتب قيمتين النقاط من اللعبة.")}</Answer>
          ) : (
            <Answer tone={missing ? "short" : "ok"} sub={t(`Your points are ${(bp! / 100).toFixed(2)}% of standard (floored to basis points).`, `نقاطك ${(bp! / 100).toFixed(2)}% من القياسي.`)}>
              {t(`${need} permit${need === 1 ? "" : "s"} needed`, `محتاج ${need} تصريح`)}
              {missing ? <span className="block text-[0.95rem]">{t(`${missing} missing`, `ناقصك ${missing}`)}</span> : null}
            </Answer>
          )}
          {missing != null && missing > 0 && v.offers.length > 0 && (
            <Card title={t("Cheapest way with your offers", "أرخص طريقة بالعروض بتاعتك")} aside={<CopyPlan text={copy} />}>
              {!offersValid ? (
                <p className="text-sm text-muted">{t("Fill in permits, price and limit for every offer.", "املأ التصاريح والسعر والحد لكل عرض.")}</p>
              ) : best ? (
                <>
                  <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-2">
                    <Stat label={t("Total", "الإجمالي")} value={money(best.cents)} tone="gold" />
                    <Stat label={t("Permits bought", "التصاريح المشتراة")} value={best.permits} />
                  </div>
                  <ul className="mt-3 space-y-1 text-[0.84rem] text-muted">
                    {best.counts.map((n, i) => (n ? <li key={i}>{`${n} × ${packs[i].permits} ${t("permits", "تصاريح")} @ ${money(packs[i].cents)}`}</li> : null))}
                  </ul>
                </>
              ) : (
                <p className="text-sm text-gold">{t("Your offers and limits can't cover the shortfall.", "العروض والحدود مش هتغطي الناقص.")}</p>
              )}
            </Card>
          )}
          <Card title={t("Permit bands", "شرائح التصاريح")}>
            <div className="grid grid-cols-[repeat(3,minmax(0,1fr))] gap-1.5 text-[0.78rem] sm:grid-cols-[repeat(4,minmax(0,1fr))]">
              {data.bands.map(([lo, hi, n]) => (
                <div key={lo} className={`rounded-md px-2 py-1.5 tabular-nums ${bp != null && bp >= lo && bp <= hi ? "bg-accent/15 text-accent" : "bg-bg/50 text-muted"}`}>
                  {(lo / 100).toFixed(0)}–{(hi / 100).toFixed(2)}% · <b>{n}</b>
                </div>
              ))}
            </div>
          </Card>
          <details className="rounded-xl bg-white/[0.03] px-3.5 py-3 text-[0.8rem] text-muted">
            <summary className="min-h-8 cursor-pointer font-semibold">{t("Historical example packs from the source (not current prices)", "باقات قديمة من المصدر كمثال (مش أسعار حالية)")}</summary>
            <ul className="mt-2 space-y-1">
              {data.packs.map((p) => (
                <li key={p.name}>
                  {p.name}: {p.permits} · {p.price} · {t("limit", "الحد")} {p.limit}
                </li>
              ))}
            </ul>
          </details>
          <SourceLink slug="migration" />
        </>
      }
    />
  );
}
