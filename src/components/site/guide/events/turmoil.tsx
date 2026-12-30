import { AlertTriangle, Castle, Hourglass, Shield, Swords, Trophy, User, Users, Waves } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { calloutsOf, itemsOf, paragraphsOf, sentences, splitLabel, tablesOf } from "@/lib/guide-doc";
import { Block, Kicker, Note, P4FCallout, T, TipsMistakes, zip, type L } from "../kit";
import { NAV, type EventLayout, type GuideCtx } from "../ctx";

type Row = { situation: L; action: L; reason: L };

function rows(c: GuideCtx): Row[] {
  const s = c.one("STRATEGY");
  const en = tablesOf(s?.en)[0];
  const ar = tablesOf(s?.ar)[0];
  return (en?.rows ?? []).map((r, i) => ({
    situation: { en: r[0], ar: ar?.rows[i]?.[0] ?? null },
    action: { en: r[1] ?? "", ar: ar?.rows[i]?.[1] ?? null },
    reason: { en: r[2] ?? "", ar: ar?.rows[i]?.[2] ?? null },
  }));
}

function RowCard({ r, danger }: { r: Row; danger?: boolean }) {
  return (
    <div className={cn("rounded-xl p-3.5", danger ? "bg-danger/[0.1]" : "bg-surface")}>
      <T v={r.situation} as="p" className={cn("font-display text-[0.95rem] font-extrabold", danger ? "text-(--ev)" : "text-white")} />
      <T v={r.action} as="p" className="mt-1 text-[0.93rem] leading-relaxed text-text/90" />
      <T v={r.reason} as="p" className="mt-1.5 text-[0.85rem] leading-relaxed text-dim" />
    </div>
  );
}

/** Sample reinforcement exchange: five partners swap defenders with you; a sixth march covers an uncovered online prison, then the turret. */
function ExchangeDiagram() {
  const partners = [0, 1, 2, 3, 4].map((i) => {
    const a = (-150 + i * 60) * (Math.PI / 180);
    return { x: 200 + Math.cos(a) * 140, y: 210 + Math.sin(a) * 140, n: i + 1 };
  });
  return (
    <figure className="rounded-2xl bg-surface p-3 sm:p-4">
      <svg viewBox="0 0 400 400" role="img" aria-label="Sample: five partner prisons exchange reinforcements with you; a sixth march covers an uncovered online prison and then moves to the assigned turret." className="mx-auto block w-full max-w-[420px]">
        <defs>
          <marker id="ts-ar" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0L10 5L0 10z" fill="var(--ev)" />
          </marker>
          <marker id="ts-ar2" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0L10 5L0 10z" fill="#F4CB67" />
          </marker>
        </defs>
        {partners.map((p) => {
          const dx = p.x - 200;
          const dy = p.y - 210;
          const d = Math.hypot(dx, dy);
          const [ux, uy] = [dx / d, dy / d];
          return (
            <line key={p.n} x1={200 + ux * 40} y1={210 + uy * 40} x2={p.x - ux * 30} y2={p.y - uy * 30} stroke="var(--ev)" strokeOpacity="0.7" strokeWidth="2.5" markerStart="url(#ts-ar)" markerEnd="url(#ts-ar)" />
          );
        })}
        {partners.map((p) => (
          <g key={`n${p.n}`}>
            <circle cx={p.x} cy={p.y} r="26" fill="#0B1C26" stroke="var(--ev)" strokeOpacity="0.55" strokeWidth="2" />
            <text x={p.x} y={p.y + 6} textAnchor="middle" fontSize="18" fontWeight="800" fill="#fff">
              {p.n}
            </text>
          </g>
        ))}
        <circle cx="200" cy="210" r="38" fill="color-mix(in oklab, var(--ev) 22%, #0B1C26)" stroke="var(--ev)" strokeWidth="2.5" />
        <path d="M188 222v-16l12-8 12 8v16z" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinejoin="round" />
        {/* flexible sixth march */}
        <path d="M232 236 Q 300 300 330 350" fill="none" stroke="#F4CB67" strokeWidth="2.5" strokeDasharray="6 6" markerEnd="url(#ts-ar2)" />
        <rect x="318" y="352" width="34" height="34" rx="8" fill="#0B1C26" stroke="#F4CB67" strokeWidth="2" />
        <text x="335" y="375" textAnchor="middle" fontSize="16" fontWeight="800" fill="#F4CB67">
          6
        </text>
        <path d="M168 236 Q 100 300 70 350" fill="none" stroke="#F4CB67" strokeOpacity="0.55" strokeWidth="2" strokeDasharray="2 6" markerEnd="url(#ts-ar2)" />
        <rect x="48" y="352" width="44" height="34" rx="8" fill="#0B1C26" stroke="var(--ev2)" strokeWidth="2" />
        <text x="70" y="375" textAnchor="middle" fontSize="15" fontWeight="800" fill="#fff">
          A
        </text>
      </svg>
      <figcaption className="mt-3 grid grid-cols-[minmax(0,1fr)] gap-2 text-[0.88rem] text-muted sm:grid-cols-3">
        <span className="flex items-center gap-2">
          <span className="grid size-6 shrink-0 place-items-center rounded-full bg-(--ev)/20 text-[0.75rem] font-extrabold text-white">1–5</span>
          <T v={{ en: "Distinct partners: you reinforce each other", ar: "شركاء مختلفين: بتعزّزوا بعض" }} />
        </span>
        <span className="flex items-center gap-2">
          <span className="grid size-6 shrink-0 place-items-center rounded-md border border-gold text-[0.75rem] font-extrabold text-gold">6</span>
          <T v={{ en: "Flexible march → uncovered online prison", ar: "مسيرة مرنة ← سجن أونلاين محدش مغطيه" }} />
        </span>
        <span className="flex items-center gap-2">
          <span className="grid size-6 shrink-0 place-items-center rounded-md border border-(--ev2) text-[0.75rem] font-extrabold text-white">A</span>
          <T v={{ en: "Then to your assigned turret when called", ar: "وبعدين للبرج المخصص لك لما ينادوا" }} />
        </span>
      </figcaption>
      <p className="mt-2 text-xs font-semibold text-gold/80">
        <T v={{ en: "Sample layout to explain the idea, not a live alliance deployment.", ar: "مثال توضيحي للفكرة، مش توزيع فعلي للتحالف." }} />
      </p>
    </figure>
  );
}

function View({ c }: { c: GuideCtx }) {
  const r = rows(c);
  const normal = r.filter((x) => /normal/i.test(x.situation.en));
  const siege = r.find((x) => /9 and 19|waves? 9/i.test(x.situation.en));
  const after = r.find((x) => /siege ends/i.test(x.situation.en));
  const frenzy = r.find((x) => /frenzy/i.test(x.situation.en));
  const prep = zip(itemsOf(c.one("PREPARATION")?.en), itemsOf(c.one("PREPARATION")?.ar));
  const closing = zip(sentences(paragraphsOf(c.one("STRATEGY")?.en).join(" ")), sentences(paragraphsOf(c.one("STRATEGY")?.ar).join(" ")));
  const rule = calloutsOf(c.one("SCORING")?.en)[0];
  const ruleAr = calloutsOf(c.one("SCORING")?.ar)[0];
  const ruleS = zip(sentences(rule?.text ?? ""), sentences(ruleAr?.text ?? ""));
  const p4f = calloutsOf(c.one("COORDINATION")?.en, "p4f")[0];
  const p4fAr = calloutsOf(c.one("COORDINATION")?.ar, "p4f")[0];
  const p4fSrc = c.all("COORDINATION")[0]?.sourceNote;
  const six = calloutsOf(c.one("ADVANCED")?.en, "example")[0];
  const sixAr = calloutsOf(c.one("ADVANCED")?.ar, "example")[0];
  const mist = c.one("MISTAKES");
  const mistItems = zip(itemsOf(mist?.en), itemsOf(mist?.ar));
  const unconf = calloutsOf(mist?.en, "unconfirmed")[0];
  const unconfAr = calloutsOf(mist?.ar, "unconfirmed")[0];

  const phases: { key: string; label: L; icon: typeof Waves; danger?: boolean; body: React.ReactNode }[] = [
    { key: "prep", label: { en: "Preparation", ar: "التحضير" }, icon: Hourglass, body: prep.map((p, i) => <T key={i} v={p} as="p" className="text-[0.93rem] leading-relaxed text-text/90" />) },
    { key: "w1", label: { en: "Waves 1–9", ar: "الموجات 1–9" }, icon: Waves, body: normal.map((x, i) => <RowCard key={i} r={x} />) },
    { key: "w10", label: { en: "Wave 10", ar: "الموجة 10" }, icon: Castle, danger: true, body: siege && <RowCard r={siege} danger /> },
    { key: "w11", label: { en: "Waves 11–19", ar: "الموجات 11–19" }, icon: Waves, body: after && <RowCard r={after} /> },
    { key: "w20", label: { en: "Wave 20", ar: "الموجة 20" }, icon: Castle, danger: true, body: (
      <>
        {siege && (
          <div className="rounded-xl bg-danger/[0.1] p-3.5">
            <T v={siege.situation} as="p" className="font-display text-[0.95rem] font-extrabold text-(--ev)" />
            <T v={{ en: "Same turret plan as wave 10.", ar: "نفس خطة الأبراج بتاعة الموجة 10." }} as="p" className="mt-1 text-[0.93rem] text-text/90" />
          </div>
        )}
        {closing.map((s, i) => (
          <T key={i} v={s} as="p" className="text-[0.9rem] leading-relaxed text-muted" />
        ))}
      </>
    ) },
  ];

  return (
    <>
      <Block id="overview" icon={Waves} title={{ en: "Battle timeline", ar: "خط سير المعركة" }}>
        <ol className="grid grid-cols-[minmax(0,1fr)] gap-3 lg:grid-cols-5">
          {phases.map((p) => {
            const I = p.icon;
            return (
              <li key={p.key} className={cn("relative rounded-2xl p-3.5", p.danger ? "bg-[linear-gradient(180deg,color-mix(in_oklab,var(--ev)_16%,transparent),transparent)] shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--ev)_45%,transparent)]" : "bg-surface/60")}>
                <p className={cn("mb-2.5 flex items-center gap-2 font-display text-[1rem] font-extrabold", p.danger ? "text-(--ev)" : "text-white")}>
                  <I className="size-5" />
                  <T v={p.label} />
                  {p.danger && <AlertTriangle className="ms-auto size-4" />}
                </p>
                <div className="grid gap-2">{p.body}</div>
              </li>
            );
          })}
        </ol>
      </Block>

      <Block id="strategy" icon={Users} title={{ en: "Reinforcement exchange", ar: "تبادل التعزيزات" }}>
        {p4f && <P4FCallout v={{ en: splitLabel(p4f.text).rest, ar: p4fAr ? splitLabel(p4fAr.text).rest : null }} source={p4fSrc} className="mb-5" />}
        <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <ExchangeDiagram />
          {six && (
            <div className="space-y-3">
              <Kicker v={{ en: splitLabel(six.text).label ?? "Six-march example", ar: sixAr ? splitLabel(sixAr.text).label : null }} />
              <div className="flex gap-1.5" dir="ltr" aria-hidden>
                {[1, 2, 3, 4, 5].map((n) => (
                  <span key={n} className="grid h-10 flex-1 place-items-center rounded-lg bg-(--ev)/14 font-display font-extrabold text-white">
                    {n}
                  </span>
                ))}
                <span className="grid h-10 flex-1 place-items-center rounded-lg bg-gold/15 font-display font-extrabold text-gold ring-1 ring-gold/50 ring-inset">6</span>
              </div>
              <ul className="grid gap-2">
                {zip(sentences(splitLabel(six.text).rest), sentences(sixAr ? splitLabel(sixAr.text).rest : "")).map((s, i) => (
                  <li key={i} className="flex gap-2.5 rounded-xl bg-surface p-3 text-[0.93rem] leading-relaxed text-text/90">
                    <span className="esports w-6 shrink-0 text-[1.1rem] text-(--ev)">{i + 1}</span>
                    <T v={s} />
                  </li>
                ))}
              </ul>
              <p className="text-xs text-dim">
                <T v={{ en: "Example from the community guide, not a live alliance deployment.", ar: "مثال من دليل المجتمع، مش توزيع فعلي للتحالف." }} />
              </p>
            </div>
          )}
        </div>
      </Block>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-2 lg:gap-8">
        <Block icon={Shield} title={{ en: "Online player protection", ar: "حماية اللاعبين الأونلاين" }}>
          <div className="grid gap-2.5">
            {frenzy && <RowCard r={frenzy} />}
            {mistItems.map((m, i) => (
              <Note key={i} tone="tip" v={m} />
            ))}
          </div>
        </Block>
        <Block icon={Castle} title={{ en: "Turret defense", ar: "الدفاع عن الأبراج" }}>
          <div className="grid gap-2.5">
            <div className="grid grid-cols-2 gap-2.5" dir="ltr">
              {["A", "B"].map((t) => (
                <div key={t} className="flex items-center gap-3 rounded-xl bg-[linear-gradient(160deg,color-mix(in_oklab,var(--ev)_16%,transparent),transparent)] p-3.5 ring-1 ring-(--ev)/30 ring-inset">
                  <Castle className="size-8 text-(--ev)" />
                  <div>
                    <p className="esports text-[1.6rem] leading-none text-white">{t}</p>
                    <p className="text-xs font-bold text-(--ev)/80" dir="auto">
                      <T v={{ en: "Waves 10 & 20", ar: "الموجة 10 و20" }} />
                    </p>
                  </div>
                </div>
              ))}
            </div>
            {prep.map((p, i) => (
              <T key={i} v={p} as="p" className="text-[0.95rem] leading-relaxed text-text/90" />
            ))}
            {after && <RowCard r={after} />}
          </div>
        </Block>
      </div>

      <Block id="scoring" icon={Trophy} title={{ en: "Scoring", ar: "النقاط" }} lead={after ? after.reason : null}>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2">
          <div className="rounded-2xl bg-surface p-4">
            <p className="mb-2 flex items-center gap-2 font-display font-extrabold text-white">
              <User className="size-4 text-(--ev)" />
              <T v={{ en: "Personal score", ar: "نقاطك الشخصية" }} />
            </p>
            <ul className="grid gap-2">
              {ruleS.map((s, i) => (
                <li key={i} className="flex gap-2 text-[0.93rem] leading-relaxed text-text/90">
                  <Swords className="mt-1 size-3.5 shrink-0 text-ok" />
                  <T v={s} />
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-surface p-4">
            <p className="mb-2 flex items-center gap-2 font-display font-extrabold text-white">
              <Users className="size-4 text-(--ev)" />
              <T v={{ en: "Alliance score", ar: "نقاط التحالف" }} />
            </p>
            <ul className="grid gap-2">
              {closing.map((s, i) => (
                <li key={i} className="flex gap-2 text-[0.93rem] leading-relaxed text-text/90">
                  <Castle className="mt-1 size-3.5 shrink-0 text-ok" />
                  <T v={s} />
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Block>

      <TipsMistakes
        tips={[]}
        mistakes={[]}
        extra={unconf ? <Note tone="unconfirmed" v={{ en: unconf.text, ar: unconfAr?.text ?? null }} className="max-w-[80ch]" /> : null}
      />
    </>
  );
}

export const turmoilLayout: EventLayout = {
  stats: () => [
    { en: "20 waves", ar: "20 موجة" },
    { en: "Turret sieges: waves 10 & 20", ar: "حصار الأبراج: الموجة 10 و20" },
  ],
  nav: (c) =>
    [NAV.overview, { ...NAV.strategy, en: "Reinforcements", ar: "التعزيزات" }, c.one("SCORING") && NAV.scoring, c.one("MISTAKES") && NAV.tips].filter((x): x is (typeof NAV)[keyof typeof NAV] => !!x),
  View,
};
