import Link from "next/link";
import { cn } from "./cn";

type Variant = "primary" | "outline" | "steel" | "ghost";
type Size = "sm" | "md" | "lg";

const base =
  "inline-flex items-center justify-center gap-2 rounded-lg font-display font-bold whitespace-nowrap transition-[background-color,color,border-color,box-shadow,transform] duration-200 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-50";

const variants: Record<Variant, string> = {
  primary: "bg-accent text-[#001314] shadow-[inset_0_1px_0_rgb(255_255_255/0.35)] hover:-translate-y-0.5 hover:bg-accent-2 hover:shadow-[0_12px_30px_-10px_rgb(0_229_212/0.7),inset_0_1px_0_rgb(255_255_255/0.4)]",
  outline: "border-2 border-accent/80 bg-bg/40 text-text backdrop-blur-sm hover:-translate-y-0.5 hover:border-accent hover:bg-accent/10 hover:text-white hover:shadow-[0_12px_30px_-14px_rgb(0_229_212/0.6)]",
  steel: "border border-metal bg-surface text-text hover:border-accent/50 hover:bg-surface-2",
  ghost: "text-accent hover:text-accent-2",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-5 text-[0.95rem]",
  lg: "h-12 px-6 text-base sm:h-14 sm:px-8 sm:text-lg",
};

type CommonProps = {
  variant?: Variant;
  size?: Size;
  className?: string;
  children: React.ReactNode;
  icon?: React.ReactNode;
};

export function buttonClasses(variant: Variant = "primary", size: Size = "md", className?: string) {
  return cn(base, variants[variant], sizes[size], className);
}

/**
 * Link styled as a button. External URLs open in a new tab.
 * Without an `href` nothing is rendered, so unconfigured actions stay hidden.
 */
export function ButtonLink({ href, variant, size, className, children, icon }: CommonProps & { href?: string | null }) {
  if (!href) return null;
  const external = /^https?:\/\//.test(href);
  const content = (
    <>
      {icon}
      {children}
    </>
  );
  return external ? (
    <a href={href} target="_blank" rel="noopener noreferrer" className={buttonClasses(variant, size, className)}>
      {content}
    </a>
  ) : (
    <Link href={href} className={buttonClasses(variant, size, className)}>
      {content}
    </Link>
  );
}

export function Button({ variant, size, className, children, icon, ...rest }: CommonProps & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button className={buttonClasses(variant, size, className)} {...rest}>
      {icon}
      {children}
    </button>
  );
}
