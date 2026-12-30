import { Clock, Crown, Link2, ScrollText, Sparkles, Swords, Target, UserPlus, Users } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { calloutsOf, h3Blocks, itemsOf, paragraphsOf, sentences, splitLabel, tablesOf } from "@/lib/guide-doc";
import { heroesIn } from "@/lib/guide-assets";
import { AssetTile, Block, Kicker, Steps, T, TipsMistakes, zip, type L } from "../kit";
import { HeroCard } from "../HeroCard";
import { Tabs } from "../Tabs";
import { NAV, type EventLayout, type GuideCtx } from "../ctx";
import { FormationCalc, type FormationOption } from "./FormationCalc";

const txt = (c: GuideCtx, k: Parameters<GuideCtx["one"]>[0]) => c.one(k) ?? { en: "", ar: null };
const sents = (v: L): L[] => zip(sentences(paragraphsOf(v.en).join(" ")), sentences(paragraphsOf(v.ar).join(" ")));

function formations(c: GuideCtx, re: RegExp): FormationOption[] {
  const f = txt(c, "FORMATIONS");
  const en = tablesOf(f.en)[0];
  const ar = tablesOf(f.ar)[0];
  if (!en) return [];
  return en.rows
    .map((r, i) => ({ r, a: ar?.rows[i] }))
    .filter(({ r }) => re.test(r[0]))
    .map(({ r, a }) => ({
      label: { en: r[0], ar: a?.[0] ?? null },
      pct: [Number(r[1]), Number(r[2]), Number(r[3])] as [number, number, number],
      note: { en: r[4] ?? "", ar: a?.[4] ?? null },
      later: /\[later\]/.test(r[0]),
    }));
}

/** Four selected skill slots plus one extra joiner, as described in the guide's example. */
function FourSlots({ v }: { v: L }) {
  return (
    <div className="rounded-2xl bg-surface p-4 sm:p-5">
      <div className="flex flex-wrap items-center gap-2 sm:gap-3" dir="ltr">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="grid size-16 place-items-center rounded-xl bg-(--ev)/14 shadow-[inset_0_0_0_1.5px_var(--ev)] sm:size-[72px]">
            <span className="text-center">
              <Sparkles className="mx-auto size-5 text-(--ev)" />
              <span className="mt-0.5 block font-display text-[0.8rem] font-extrabold text-white">Lv 5</span>
            </span>
          </span>
        ))}
        <span aria-hidden className="mx-1 h-10 w-px bg-metal-2" />
        <span className="grid size-16 place-items-center rounded-xl border border-dashed border-metal-2 sm:size-[72px]">
          <span className="text-center">
            <Users className="mx-auto size-5 text-dim" />
            <span className="mt-0.5 block font-display text-[0.8rem] font-extrabold text-dim">Lv 4</span>
          </span>
        </span>
      </div>
      <T v={v} as="p" className="mt-3 max-w-[70ch] text-[0.93rem] leading-relaxed text-muted" />
    </div>
  );
}

function HeroGroup({ c, block }: { c: GuideCtx; block: { en: string; ar: string | null } }) {
  const lines = zip(sentences(block.en), sentences(block.ar ?? ""));
  const keys = [...new Set(heroesIn(block.en))];
  if (!keys.length) return null;
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-[minmax(0,1fr)] gap-2.5 sm:grid-cols-2">
        {keys.map((k) => {
          const line = lines.find((l) => heroesIn(l.en).includes(k));
          const shared = line && heroesIn(line.en).length > 1;
          return <HeroCard key={k} k={k} src={c.assets.heroes[k]} note={!shared ? line : null} />;
        })}
      </div>
      <ul className="grid gap-1.5">
        {lines
          .filter((l) => heroesIn(l.en).length !== 1)
          .map((l, i) => (
            <li key={i} className="flex gap-2 text-[0.93rem] leading-relaxed text-text/85">
              <span aria-hidden className="mt-2 size-1.5 shrink-0 rounded-full bg-(--ev)" />
              <T v={l} />
            </li>
          ))}
      </ul>
    </div>
  );
}

function View({ c }: { c: GuideCtx }) {
  const prep = txt(c, "PREPARATION");
  const prepS = sents(prep);
  const rules = calloutsOf(txt(c, "SCORING").en);
  const rulesAr = calloutsOf(txt(c, "SCORING").ar);
  const ruleS = zip(sentences(rules.map((r) => r.text).join(" ")), sentences(rulesAr.map((r) => r.text).join(" ")));

  const heroes = txt(c, "HEROES");
  const hb = h3Blocks(heroes.en);
  const hbAr = h3Blocks(heroes.ar);
  const leadHeroes = { en: hb[0]?.text ?? "", ar: hbAr[0]?.text ?? null };
  const joinHeroes = { en: hb[1]?.text ?? "", ar: hbAr[1]?.text ?? null };

  const leaderS = sents(txt(c, "RALLY_LEADER"));
  const joinerS = sents(txt(c, "RALLY_JOINER"));
  const adv = txt(c, "ADVANCED");
  const advItems = zip(itemsOf(adv.en), itemsOf(adv.ar));
  const ex = calloutsOf(adv.en, "example")[0];
  const exAr = calloutsOf(adv.ar, "example")[0];
  const coord = zip(itemsOf(txt(c, "COORDINATION").en), itemsOf(txt(c, "COORDINATION").ar));
  const cap = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
  const strip = (v: L): L => ({ en: cap(splitLabel2(v.en)), ar: v.ar ? splitLabel2(v.ar) : null });
  const leaderCoord = coord.filter((x) => /^leaders?:/i.test(x.en)).map(strip);
  const joinerCoord = coord.filter((x) => /^joiners?:/i.test(x.en)).map(strip);
  const mistakes = zip(itemsOf(txt(c, "MISTAKES").en), itemsOf(txt(c, "MISTAKES").ar));

  const leader = (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
      <div className="space-y-5">
        <Kicker v={{ en: "Heroes to lead", ar: "أبطال القيادة" }} />
        <HeroGroup c={c} block={leadHeroes} />
        {leaderS.length > 0 && (
          <>
            <Kicker v={{ en: "Before launch", ar: "قبل الإطلاق" }} />
            <Steps items={[...leaderS, ...advItems]} />
          </>
        )}
        {leaderCoord.map((x, i) => (
          <Coord key={i} v={x} />
        ))}
      </div>
      <div className="space-y-3">
        <Kicker v={{ en: "Leader formation", ar: "تشكيلة القائد" }} />
        <FormationCalc options={formations(c, /^lead/i)} title="Trial Cage · Leader" season={c.season} />
      </div>
    </div>
  );

  const joiner = (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-6 lg:grid-cols-2">
      <div className="space-y-5">
        <Kicker v={{ en: "Heroes to join with", ar: "أبطال الانضمام" }} />
        <HeroGroup c={c} block={joinHeroes} />
        <Kicker v={{ en: "How War Skills are chosen", ar: "إزاي الـWar Skills بتتختار" }} />
        <ul className="grid gap-2">
          {joinerS.map((s, i) => (
            <li key={i} className={cn("rounded-xl p-3.5 text-[0.95rem] leading-relaxed", i === 0 ? "bg-(--ev)/[0.08] text-text" : "bg-surface text-text/90")}>
              <T v={s} />
            </li>
          ))}
        </ul>
        {ex && <FourSlots v={{ en: splitLabel2(ex.text), ar: exAr ? splitLabel2(exAr.text) : null }} />}
      </div>
      <div className="space-y-4">
        <Kicker v={{ en: "Joiner formation", ar: "تشكيلة المنضم" }} />
        <FormationCalc options={formations(c, /^join/i)} title="Trial Cage · Joiner" season={c.season} />
        {joinerCoord.map((x, i) => (
          <Coord key={i} v={x} />
        ))}
      </div>
    </div>
  );

  return (
    <>
      <Block id="overview" icon={Target} title={{ en: "Before the run", ar: "قبل ما تبدأ" }}>
        <div className="grid grid-cols-[minmax(0,1fr)] gap-3 md:grid-cols-2 lg:grid-cols-4">
          {prepS.map((s, i) => (
            <div key={i} className="flex gap-3 rounded-xl bg-surface p-4">
              {/chain/i.test(s.en) ? (
                <AssetTile src={c.assets.resources["enhanced-chains"]} alt="Enhanced Chains" icon={Link2} className="size-12 shrink-0" sizes="48px" />
              ) : (
                <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-(--ev)/12 text-(--ev)">
                  <Clock className="size-5" />
                </span>
              )}
              <T v={s} as="p" className="text-[0.95rem] leading-relaxed text-text/90" />
            </div>
          ))}
          {ruleS.map((s, i) => {
            const big = s.en.match(/\d+%/)?.[0];
            return (
              <div key={`r${i}`} className="rounded-xl bg-ok/[0.06] p-4">
                <p className="flex items-center gap-2 text-[0.72rem] font-bold tracking-wide text-ok uppercase">
                  <ScrollText className="size-3.5" />
                  <T v={{ en: "Referenced rule", ar: "قاعدة حسب المصدر" }} />
                </p>
                {big && <p className="esports mt-1 text-[2rem] leading-none text-white">{big}</p>}
                <T v={s} as="p" className="mt-1 text-[0.93rem] leading-relaxed text-text/90" />
              </div>
            );
          })}
        </div>
      </Block>

      <Block id="strategy" icon={Swords} title={{ en: "Choose your role", ar: "اختار دورك" }}>
        <Tabs
          label="Rally role"
          tabs={[
            { id: "lead", en: "Rally Leader", ar: "قائد الرالي", sub: { en: "Open the rally", ar: "افتح الرالي" }, icon: <Crown className="size-5" /> },
            { id: "join", en: "Rally Joiner", ar: "منضم للرالي", sub: { en: "Join with one strong first War Skill", ar: "انضم بأول War Skill قوية" }, icon: <UserPlus className="size-5" /> },
          ]}
          panels={[leader, joiner]}
        />
      </Block>

      <TipsMistakes tips={[]} mistakes={mistakes} />
    </>
  );
}

function Coord({ v }: { v: L }) {
  return (
    <div className="flex gap-3 rounded-xl bg-(--ev)/[0.08] p-3.5">
      <Users className="mt-0.5 size-4 shrink-0 text-(--ev)" />
      <div>
        <T v={{ en: "Alliance coordination", ar: "التنسيق في التحالف" }} as="p" className="text-[0.72rem] font-bold tracking-wide text-(--ev) uppercase" />
        <T v={v} as="p" className="mt-0.5 text-[0.95rem] leading-relaxed text-text/90" />
      </div>
    </div>
  );
}

/** "Leaders: text" / "**Label** — text" → text. */
function splitLabel2(s: string) {
  const a = splitLabel(s).rest;
  return a.replace(/^[^:：]{2,24}[:：]\s*/, (m) => (/^(leaders?|joiners?|example|القادة|المنضمين|مثال)/i.test(m) ? "" : m));
}

export const cageLayout: EventLayout = {
  stats: () => [{ en: "2 roles: Leader · Joiner", ar: "دورين: قائد · منضم" }],
  nav: (c) => [NAV.overview, { ...NAV.strategy, en: "Roles", ar: "الأدوار" }, c.one("MISTAKES") && NAV.tips].filter((x): x is (typeof NAV)[keyof typeof NAV] => !!x),
  View,
};
