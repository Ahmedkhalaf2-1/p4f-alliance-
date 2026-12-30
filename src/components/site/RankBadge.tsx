import { Crown, Shield } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import type { MemberRank } from "@/generated/prisma/enums";

export const RANK_LABELS: Record<MemberRank, string> = {
  R5: "Leader",
  R4: "Officer",
  R3: "Elite",
  R2: "Member",
  R1: "Recruit",
};

export function RankBadge({ rank }: { rank: MemberRank }) {
  if (rank === "R5")
    return (
      <Badge tone="gold" title="R5 · Leader">
        <Crown className="size-3.5" /> R5
      </Badge>
    );
  if (rank === "R4")
    return (
      <Badge tone="accent" title="R4 · Officer">
        <Shield className="size-3.5" /> R4
      </Badge>
    );
  return (
    <Badge tone="steel" title={`${rank} · ${RANK_LABELS[rank]}`}>
      {rank}
    </Badge>
  );
}
