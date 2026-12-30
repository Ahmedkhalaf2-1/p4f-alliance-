import type { NapRuleCategory } from "@/generated/prisma/enums";

export const NAP_MAX_ALLIANCES = 7;

export const NAP_CATEGORIES: { key: NapRuleCategory; title: string; blurb: string }[] = [
  { key: "GENERAL", title: "NAP rules", blurb: "The core agreement between pact members." },
  { key: "EXCEPTIONS", title: "Exceptions", blurb: "Situations where the pact does not apply." },
  { key: "KILL_EVENT", title: "Kill Event rules", blurb: "Conduct during kill events." },
  { key: "GATHERING", title: "Gathering rules", blurb: "Resource tiles and gathering conduct." },
  { key: "TERRITORY", title: "Territory rules", blurb: "Borders, buildings and territory claims." },
  { key: "DISPUTES", title: "Dispute resolution", blurb: "How to report and settle incidents." },
];
