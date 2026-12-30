import { formatExact, formatMillions } from "@/lib/format";
import { cn } from "@/components/ui/cn";

/**
 * Power in millions to one decimal. Rounding is explained once on the page
 * (and in this tooltip) instead of marking every value.
 */
export function MemberPower({
  power,
  powerExact,
  approx,
  showExact = false,
  className,
}: {
  power: number | null;
  powerExact: string | null;
  approx: boolean;
  showExact?: boolean;
  className?: string;
}) {
  if (power == null) return <span className={cn("text-dim", className)}>—</span>;
  return (
    <span className={cn("inline-flex flex-col items-end leading-tight", className)}>
      <span className="font-display font-extrabold tabular-nums text-text" title={approx ? "Rounded to 0.1M, as shown in game" : `${formatExact(powerExact)} exact`}>
        {formatMillions(power)}
      </span>
      {showExact && !approx && <span className="text-xs tabular-nums text-dim">{formatExact(powerExact)}</span>}
    </span>
  );
}
