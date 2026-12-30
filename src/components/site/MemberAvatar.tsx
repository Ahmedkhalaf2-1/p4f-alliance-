import Image from "next/image";
import { cn } from "@/components/ui/cn";

export const MEMBER_FALLBACK = "/images/logo/p4f-emblem.webp";

/**
 * Round member avatar. Custom portraits are zoomed toward the face; everyone else gets the P4F dragon
 * on dark navy with a turquoise ring. Never renders initials.
 */
export function MemberAvatar({ src, name, className, ringClassName, sizes = "48px" }: { src?: string | null; name: string; className?: string; ringClassName?: string; sizes?: string }) {
  return (
    <span
      className={cn(
        "relative grid size-10 shrink-0 place-items-center overflow-hidden rounded-full",
        src ? "bg-surface-2" : "bg-[radial-gradient(circle_at_50%_40%,#0d2c36,#05141b_75%)] shadow-[0_0_12px_-2px_rgb(0_229_212/0.45)]",
        ringClassName ?? "ring-1 ring-accent/45",
        className,
      )}
    >
      {src ? (
        <Image src={src} alt={name ? `${name} portrait` : ""} fill unoptimized sizes={sizes} className="origin-[50%_22%] scale-[1.45] object-cover" />
      ) : (
        // 512×397 artwork: width-limited so its proportions are kept.
        <Image src={MEMBER_FALLBACK} alt="" width={512} height={397} unoptimized aria-hidden className="h-auto w-[64%] drop-shadow-[0_0_6px_rgb(0_229_212/0.45)]" />
      )}
    </span>
  );
}
