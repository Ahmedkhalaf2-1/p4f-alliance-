import type { MemberRank } from "@/generated/prisma/enums";
import { MemberAvatar } from "./MemberAvatar";

/** Kept for existing imports: delegates to MemberAvatar (P4F dragon when there is no image). */
export function Avatar({ name, src, className }: { name: string; src?: string | null; rank?: MemberRank; square?: boolean; className?: string }) {
  return <MemberAvatar name={name} src={src} className={className} />;
}
