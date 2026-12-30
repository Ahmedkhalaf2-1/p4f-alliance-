import Image from "next/image";
import { ListChecks, Map as MapIcon, Target } from "lucide-react";
import { itemsOf, paragraphsOf } from "@/lib/guide-doc";
import { SECTION_META } from "@/lib/guides";
import { Block, P4FCallout, Prose, Steps, T, zip } from "../kit";
import { NAV, type EventLayout, type GuideCtx } from "../ctx";

const MAP_FOR: Record<string, string> = { "sandsea-conquest": "sandsea-conquest" };

/** Layout for guides with only short objective / preparation / step sections (e.g. SandSea Conquest). */
function View({ c }: { c: GuideCtx }) {
  const obj = c.one("OBJECTIVE") ?? c.one("DESCRIPTION");
  const prep = c.one("PREPARATION");
  const st = c.one("STRATEGY");
  const steps = zip(itemsOf(st?.en, "ol"), itemsOf(st?.ar, "ol"));
  const map = MAP_FOR[c.guide.slug] ? c.assets.maps[MAP_FOR[c.guide.slug]] : null;
  const rest = c.guide.sections.filter((s) => !["OBJECTIVE", "DESCRIPTION", "PREPARATION", "STRATEGY", "SOURCES", "ALLIANCE"].includes(s.kind));
  return (
    <>
      {(obj || prep) && (
        <section id="overview" className="grid grid-cols-[minmax(0,1fr)] scroll-mt-[140px] gap-3 md:grid-cols-2" aria-label="Overview">
          {obj && (
            <div className="rounded-2xl bg-[linear-gradient(140deg,color-mix(in_oklab,var(--ev)_14%,transparent),transparent_70%)] p-5">
              <p className="flex items-center gap-2 text-[0.75rem] font-bold tracking-[0.12em] text-(--ev) uppercase">
                <Target className="size-4" />
                <T v={{ en: "Objective", ar: "الهدف" }} />
              </p>
              <T v={{ en: paragraphsOf(obj.en).join(" "), ar: paragraphsOf(obj.ar).join(" ") || null }} as="p" className="mt-2 text-[1.1rem] leading-relaxed text-white" />
            </div>
          )}
          {prep && (
            <div className="rounded-2xl bg-surface p-5">
              <p className="flex items-center gap-2 text-[0.75rem] font-bold tracking-[0.12em] text-(--ev) uppercase">
                <ListChecks className="size-4" />
                <T v={{ en: "Prepare", ar: "التحضير" }} />
              </p>
              <T v={{ en: paragraphsOf(prep.en).join(" "), ar: paragraphsOf(prep.ar).join(" ") || null }} as="p" className="mt-2 text-[1rem] leading-relaxed text-text/90" />
            </div>
          )}
        </section>
      )}
      {map && (
        <div className="relative aspect-video overflow-hidden rounded-2xl">
          <Image src={map} alt={`${c.guide.title} map`} fill sizes="(min-width:1400px) 1320px, 100vw" className="object-cover" />
        </div>
      )}
      {steps.length > 0 && (
        <Block id="strategy" icon={MapIcon} title={{ en: "Strategy", ar: "الخطة" }}>
          <Steps items={steps} className="max-w-[80ch]" />
        </Block>
      )}
      {rest.map((s) => (
        <Block key={s.id} id={s.kind.toLowerCase()} title={{ en: SECTION_META[s.kind].title, ar: SECTION_META[s.kind].titleAr }}>
          <Prose v={{ en: s.body, ar: s.bodyAr }} season={c.season} />
        </Block>
      ))}
      {c.all("ALLIANCE").map((s) => (
        <P4FCallout key={s.id} v={{ en: s.body, ar: s.bodyAr }} source={s.sourceNote} />
      ))}
    </>
  );
}

export const genericLayout: EventLayout = {
  nav: (c) => [(c.one("OBJECTIVE") || c.one("PREPARATION") || c.one("DESCRIPTION")) && NAV.overview, c.one("STRATEGY") && NAV.strategy].filter((x): x is (typeof NAV)[keyof typeof NAV] => !!x),
  View,
};
