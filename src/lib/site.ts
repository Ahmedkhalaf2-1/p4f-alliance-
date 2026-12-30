import { BookOpen, CalendarDays, Crown, Gift, Handshake, Home, Images, MessagesSquare, Trophy, Users, Wrench, type LucideIcon } from "lucide-react";

export type NavItem = { href: string; label: string; ar: string; icon: LucideIcon; hint?: string; hintAr?: string };

/** Primary navigation (desktop row). */
export const MAIN_NAV: NavItem[] = [
  { href: "/", label: "Home", ar: "الرئيسية", icon: Home },
  { href: "/members", label: "Members", ar: "الأعضاء", icon: Users },
  { href: "/gift-codes", label: "Gift Codes", ar: "أكواد الهدايا", icon: Gift },
  { href: "/event-guides", label: "Events", ar: "الإيفنتات", icon: BookOpen },
  { href: "/rankings", label: "Rankings", ar: "الترتيب", icon: Trophy },
];

/** Grouped under "More". */
export const MORE_NAV: NavItem[] = [
  { href: "/tools", label: "Tools", ar: "الأدوات", icon: Wrench, hint: "Calculators & converters", hintAr: "حاسبات ومحولات" },
  { href: "/calendar", label: "Event Calendar", ar: "تقويم الإيفنتات", icon: CalendarDays, hint: "Weekly schedule", hintAr: "الجدول الأسبوعي" },
  { href: "/nap-7", label: "NAP 7", ar: "NAP 7", icon: Handshake, hint: "Non-aggression pact", hintAr: "معاهدة عدم الاعتداء" },
  { href: "/leadership", label: "Leadership", ar: "القيادة", icon: Crown, hint: "R5 & R4 command", hintAr: "قيادة R5 وR4" },
  { href: "/gallery", label: "Gallery", ar: "المعرض", icon: Images, hint: "Alliance screenshots", hintAr: "صور التحالف" },
  { href: "/community", label: "Community", ar: "المجتمع", icon: MessagesSquare, hint: "Discord, Telegram & links", hintAr: "ديسكورد وتليجرام والروابط" },
];

export const NAV_ITEMS: { href: string; label: string }[] = [
  { href: "/", label: "Home" },
  { href: "/members", label: "Members" },
  { href: "/gift-codes", label: "Gift Codes" },
  { href: "/event-guides", label: "Event Guides" },
  { href: "/calendar", label: "Calendar" },
  { href: "/rankings", label: "Rankings" },
  { href: "/nap-7", label: "NAP 7" },
  { href: "/leadership", label: "Leadership" },
  { href: "/gallery", label: "Gallery" },
  { href: "/community", label: "Community" },
  { href: "/tools", label: "Tools" },
];

export const GAME_NAME = "Lands of Jail";

export const FAN_SITE_DISCLAIMER =
  "This is an unofficial, fan-made community website for an alliance in Lands of Jail. " +
  "It is not affiliated with, endorsed, sponsored or approved by the game's developer or publisher. " +
  "All game names, trademarks and related assets belong to their respective owners.";
