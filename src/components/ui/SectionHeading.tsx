import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "./cn";

type Props = {
  title: string;
  /** Optional short line under the title. Keep it brief. */
  description?: string;
  /** "View all" style link on the right. */
  href?: string;
  linkLabel?: string;
  action?: React.ReactNode;
  className?: string;
  /** Deprecated props kept for compatibility. */
  kicker?: string;
  index?: string;
  align?: "left" | "center";
};

export function SectionHeading({ title, description, href, linkLabel = "View all", action, className }: Props) {
  return (
    <div className={cn("mb-5 flex items-end justify-between gap-4 sm:mb-6", className)}>
      <div className="min-w-0">
        <span aria-hidden className="mb-2.5 block h-[3px] w-10 rounded-full bg-[linear-gradient(90deg,var(--color-accent),transparent)]" />
        <h2 className="font-display text-[1.55rem] leading-tight font-extrabold tracking-tight text-text sm:text-3xl lg:text-[2.1rem]">{title}</h2>
        {description && <p className="mt-1.5 max-w-2xl text-sm text-muted sm:text-base">{description}</p>}
      </div>
      {action ??
        (href && (
          <Link href={href} className="group press inline-flex h-10 shrink-0 items-center gap-1.5 rounded-lg px-3 font-display text-sm font-bold text-accent ring-1 ring-accent/25 ring-inset transition-colors hover:bg-accent/10 hover:text-accent-2 sm:text-base">
            {linkLabel}
            <ArrowRight className="size-4 transition-transform duration-200 group-hover:translate-x-0.5 rtl:rotate-180" />
          </Link>
        ))}
    </div>
  );
}
