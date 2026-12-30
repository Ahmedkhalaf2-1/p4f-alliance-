import { Inbox } from "lucide-react";
import { cn } from "./cn";

/** Compact notice for lists that have no content yet. Never shows invented data. */
export function EmptyState({
  title = "Nothing here yet",
  message,
  icon,
  className,
}: {
  title?: string;
  message: string;
  icon?: React.ReactNode;
  className?: string;
  compact?: boolean;
}) {
  return (
    <div className={cn("flex items-center gap-4 rounded-xl border border-metal bg-surface/60 px-5 py-4", className)}>
      <span className="grid size-10 shrink-0 place-items-center rounded-lg bg-accent/10 text-accent">{icon ?? <Inbox className="size-5" strokeWidth={1.75} />}</span>
      <div>
        <p className="font-display font-bold text-text">{title}</p>
        <p className="text-sm text-muted">{message}</p>
      </div>
    </div>
  );
}
