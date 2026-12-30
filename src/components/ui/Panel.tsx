import { cn } from "./cn";

type Props = {
  as?: "div" | "article" | "li" | "section";
  className?: string;
  /** Kept for compatibility; no visual effect in the current design. */
  bracketed?: boolean;
  /** Hover lift + accent border for clickable cards. */
  interactive?: boolean;
  children: React.ReactNode;
};

/** Card surface used across the site. */
export function Panel({ as: Tag = "div", className, interactive = false, children }: Props) {
  return (
    <Tag
      className={cn(
        "plate rounded-xl",
        interactive && "transition-[transform,border-color,box-shadow] duration-300 hover:-translate-y-0.5 hover:border-accent/45 hover:shadow-[0_18px_40px_-22px_rgba(0,229,224,0.35)]",
        className,
      )}
    >
      {children}
    </Tag>
  );
}
