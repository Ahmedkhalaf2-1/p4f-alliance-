import { UserRound } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { assetLabel } from "@/lib/guide-assets";
import { AssetTile, T, type L } from "./kit";

/** Hero portrait card. The caption is the guide's own sentence about the hero, never an invented skill text. */
export function HeroCard({ k, src, role, note, className }: { k: string; src: string | null; role?: L | null; note?: L | null; className?: string }) {
  const name = assetLabel("heroes", k);
  return (
    <figure className={cn("group flex gap-3 rounded-xl bg-surface p-3 transition-transform duration-200 hover:-translate-y-1", className)}>
      <AssetTile src={src} alt={name.en} icon={UserRound} className="size-20 shrink-0 ring-1 ring-(--ev)/30 sm:size-24" sizes="96px" imgClassName="object-cover" />
      <figcaption className="min-w-0 self-center">
        <p className="font-display text-[1.05rem] font-extrabold text-white">{name.en}</p>
        {role && <T v={role} as="p" className="text-[0.75rem] font-bold tracking-wide text-(--ev) uppercase" />}
        {note && <T v={note} as="p" className="mt-1 text-[0.88rem] leading-snug text-muted" />}
      </figcaption>
    </figure>
  );
}
