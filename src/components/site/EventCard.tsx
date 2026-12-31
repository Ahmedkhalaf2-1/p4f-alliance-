import Link from "next/link";
import Image from "next/image";
import { ArrowRight } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { CATEGORY_LABELS, categoriesFor, themeFor } from "@/lib/guide-themes";

type Props = {
  href: string;
  title: string;
  titleAr?: string | null;
  image: string | null;
  subtitle?: React.ReactNode;
  className?: string;
  priority?: boolean;
  sizes?: string;
  /** Guide slug: sets the accent colour and category badges. */
  slug?: string;
  /** Show the "View guide" action row. */
  action?: boolean;
  /** "rail": fixed-height swipe card for mobile carousels (category line above the title). */
  variant?: "default" | "rail";
};

/** Game-mode selection card: full-bleed artwork, cinematic gradient, title, badges and an accent edge. */
export function EventCard({ href, title, titleAr, image, subtitle, className, priority, slug, action = false, variant = "default", sizes = "(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw" }: Props) {
  const rail = variant === "rail";
  const theme = slug ? themeFor(slug) : null;
  const cats = slug ? categoriesFor(slug) : [];
  return (
    <Link
      href={href}
      style={theme ? ({ ["--ev" as string]: theme.accent, ["--lift" as string]: theme.accent } as React.CSSProperties) : undefined}
      className={cn(
        "lift group relative isolate block overflow-hidden rounded-xl border border-metal bg-surface shadow-[0_14px_34px_-22px_rgba(0,0,0,0.9)]",
        !action && !rail && "aspect-[16/10] sm:aspect-[2/1]",
        action && "aspect-[16/9] sm:aspect-[16/10]",
        rail && "h-[158px] border-[#24404c] sm:h-[176px]",
        className,
      )}
    >
      {image ? (
        <Image src={image} alt="" fill priority={priority} sizes={sizes} className="-z-10 object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]" />
      ) : (
        <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_70%_20%,rgba(0,229,212,0.25),transparent_60%),linear-gradient(135deg,#102a35,#030d13)]" />
      )}
      <div aria-hidden className={cn("absolute inset-0 -z-10", rail ? "bg-[linear-gradient(transparent_25%,rgb(2_11_19/0.94))]" : "bg-gradient-to-t from-black/90 via-black/35 via-50% to-transparent")} />
      {theme && <span aria-hidden className="absolute inset-x-0 bottom-0 h-[3px] origin-left scale-x-[0.25] bg-(--ev) transition-transform duration-500 group-hover:scale-x-100 rtl:origin-right" />}
      {cats.length > 0 && !rail && (
        <span className="absolute top-3 start-3 flex flex-wrap gap-1.5">
          {cats.map((c) => (
            <span key={c} className="rounded-md bg-black/55 px-2 py-0.5 font-display text-[0.7rem] font-extrabold tracking-wide text-white uppercase ring-1 ring-white/15 backdrop-blur-sm ring-inset">
              <span className="lang-en">{CATEGORY_LABELS[c].en}</span>
              <span className="lang-ar" lang="ar">
                {CATEGORY_LABELS[c].ar}
              </span>
            </span>
          ))}
        </span>
      )}
      <div className={cn("absolute inset-x-0 bottom-0", rail ? "p-3.5" : "p-4 sm:p-5")}>
        {rail && cats.length > 0 && (
          <span className="mb-1 flex items-center gap-1.5 text-[9.5px] font-bold tracking-[0.12em] text-white uppercase">
            <span aria-hidden className="size-1.5 rounded-full bg-(--ev,var(--color-accent))" />
            {cats.map((c, i) => (
              <span key={c}>
                {i > 0 && "· "}
                <span className="lang-en">{CATEGORY_LABELS[c].en}</span>
                <span className="lang-ar" lang="ar">
                  {CATEGORY_LABELS[c].ar}
                </span>
              </span>
            ))}
          </span>
        )}
        <h3 className={cn("esports leading-tight text-white drop-shadow-[0_2px_10px_rgba(0,0,0,0.8)]", rail ? "text-[1.5rem] sm:text-[1.7rem]" : "text-[1.55rem] sm:text-[1.9rem]")}>
          <span className={cn("block truncate pe-1", titleAr && "lang-en")} title={title}>
            {title}
          </span>
          {titleAr && (
            <span lang="ar" dir="rtl" className="lang-ar block truncate text-right not-italic" style={{ fontFamily: "var(--font-ar)", fontStyle: "normal" }}>
              {titleAr}
            </span>
          )}
        </h3>
        {subtitle && <div className="mt-1 text-sm text-white/80">{subtitle}</div>}
        {action && (
          <span className="mt-3 inline-flex items-center gap-1.5 font-display text-sm font-bold text-(--ev,var(--color-accent))">
            <span className="lang-en">View guide</span>
            <span className="lang-ar" lang="ar">
              افتح الدليل
            </span>
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-1 rtl:rotate-180 rtl:group-hover:-translate-x-1" />
          </span>
        )}
      </div>
    </Link>
  );
}
