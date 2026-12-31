import Link from "next/link";
import { ArrowRight, ChevronRight } from "lucide-react";
import { Bi } from "@/components/site/LangScope";
import { cn } from "./cn";

type Props = {
  title: string;
  titleAr?: string | null;
  /** Optional short line under the title. Keep it brief. */
  description?: string;
  descriptionAr?: string | null;
  /** "View all" style link on the right. */
  href?: string;
  linkLabel?: string;
  linkLabelAr?: string;
  action?: React.ReactNode;
  className?: string;
  /** Deprecated props kept for compatibility. */
  kicker?: string;
  index?: string;
  align?: "left" | "center";
};

/**
 * Section title row. Mobile: condensed italic caps with a small "View all ›" text link;
 * desktop (lg+): the original Manrope heading with the outlined link.
 */
export function SectionHeading({ title, titleAr, description, descriptionAr, href, linkLabel = "View all", linkLabelAr, action, className }: Props) {
  const arLink = linkLabelAr ?? (linkLabel === "View all" ? "عرض الكل" : linkLabel === "Full rankings" ? "الترتيب كامل" : undefined);
  return (
    <div className={cn("ar-rtl mb-3 flex items-end justify-between gap-4 lg:mb-6", className)}>
      <div className="min-w-0">
        <span aria-hidden className="mb-2.5 hidden h-[3px] w-10 rounded-full bg-[linear-gradient(90deg,var(--color-accent),transparent)] lg:block" />
        <Bi as="h2" en={title} ar={titleAr} className="m-title text-[1.5rem] text-text lg:font-display lg:text-[2.1rem] lg:leading-tight lg:font-extrabold lg:tracking-tight lg:not-italic lg:normal-case" />
        {description && <Bi as="p" en={description} ar={descriptionAr} className="mt-1 max-w-2xl text-[0.85rem] text-muted lg:mt-1.5 lg:text-base" />}
      </div>
      {action ??
        (href && (
          <Link href={href} className="group press inline-flex min-h-11 shrink-0 items-center gap-1 font-display text-[0.8rem] font-bold text-accent lg:h-10 lg:min-h-0 lg:gap-1.5 lg:rounded-lg lg:px-3 lg:text-base lg:ring-1 lg:ring-accent/25 lg:ring-inset lg:transition-colors lg:hover:bg-accent/10 lg:hover:text-accent-2">
            <Bi as="span" en={linkLabel} ar={arLink} />
            <ChevronRight className="size-3.5 rtl:rotate-180 lg:hidden" aria-hidden />
            <ArrowRight className="hidden size-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180 lg:block" aria-hidden />
          </Link>
        ))}
    </div>
  );
}
