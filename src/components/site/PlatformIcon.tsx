import { Globe, Link2, MessageCircle, Play, Users } from "lucide-react";
import type { LinkPlatform } from "@/generated/prisma/enums";
import { DiscordIcon, TelegramIcon } from "./icons";

export function PlatformIcon({ platform, className = "size-6" }: { platform: LinkPlatform; className?: string }) {
  switch (platform) {
    case "DISCORD":
      return <DiscordIcon className={className} />;
    case "TELEGRAM":
      return <TelegramIcon className={className} />;
    case "WHATSAPP":
      return <MessageCircle className={className} />;
    case "YOUTUBE":
      return <Play className={className} />;
    case "FACEBOOK":
      return <Users className={className} />;
    case "WEBSITE":
      return <Globe className={className} />;
    default:
      return <Link2 className={className} />;
  }
}
