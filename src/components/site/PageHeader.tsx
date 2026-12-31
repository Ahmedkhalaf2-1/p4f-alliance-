import { cn } from "@/components/ui/cn";
import { Container } from "@/components/ui/Container";
import { Bi } from "./LangScope";

type Props = {
  title: string;
  description?: string;
  /** Deprecated: small label above the title. */
  kicker?: string;
  /** Optional backdrop image (fades into the page). */
  image?: string;
  /** Optional decorative artwork shown at the left of the title on wider screens. */
  art?: React.ReactNode;
  /** Show the backdrop image strongly (a dedicated banner) instead of as a faint texture. */
  feature?: boolean;
  /** object-position for a featured backdrop, e.g. "50% 30%". */
  imagePosition?: string;
  /** Taller header with a lighter overlay, for artwork that should stay visible (people, scenes). */
  showcase?: boolean;
  /** Overrides the showcase height classes. */
  heightClass?: string;
  /** Extra line under the title (e.g. mobile-only summary). */
  sub?: React.ReactNode;
  /** Arabic title (shown when the page is in Arabic). */
  titleAr?: string;
  descriptionAr?: string;
  children?: React.ReactNode;
};

/** Compact inner-page header (≈140–200px on desktop) so content starts right away. */
export function PageHeader({ title, titleAr, description, descriptionAr, sub, image = "/images/hero/p4f-hero.webp", art, feature = false, imagePosition, showcase = false, heightClass, children }: Props) {
  return (
    <header className="relative overflow-hidden border-b border-metal bg-bg-2">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image} alt="" aria-hidden style={imagePosition ? { objectPosition: imagePosition } : undefined} className={cn("absolute inset-0 size-full object-cover", showcase ? "opacity-100" : feature ? "object-[78%_50%] opacity-90" : "object-[70%_35%] opacity-35")} />
      <div aria-hidden className={cn("absolute inset-0 bg-gradient-to-r", showcase ? "from-bg/90 via-bg/20 to-transparent" : feature ? "from-bg via-bg/75 to-transparent" : "from-bg via-bg/85 to-bg/30")} />
      {showcase && <div aria-hidden className="absolute inset-0 bg-gradient-to-t from-bg via-bg/30 via-35% to-transparent" />}
      <Container className={cn("ar-rtl relative flex flex-col gap-3 py-4 sm:flex-row sm:items-end sm:justify-between sm:gap-4 sm:py-6 lg:py-10", feature && "sm:min-h-[220px]", showcase && cn("justify-end", heightClass ?? "min-h-[180px] sm:min-h-[300px] lg:min-h-[420px]"))}>
        <div className="flex min-w-0 items-center gap-5">
          {art && <div className="hidden w-32 shrink-0 md:block lg:w-40">{art}</div>}
          <div className="min-w-0">
          <Bi as="h1" en={title} ar={titleAr} className="esports text-[2.25rem] text-text drop-shadow-[0_3px_12px_rgba(0,0,0,0.5)] md:text-5xl lg:text-[3.25rem] lg:drop-shadow-none" />
          {sub}
          {description && <Bi as="p" en={description} ar={descriptionAr} className="mt-1.5 line-clamp-3 max-w-2xl text-[0.85rem] leading-relaxed text-muted lg:mt-2 lg:line-clamp-none lg:text-base" />}
          </div>
        </div>
        {children && <div className="shrink-0">{children}</div>}
      </Container>
    </header>
  );
}
