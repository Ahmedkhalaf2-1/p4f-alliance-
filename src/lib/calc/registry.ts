/** The Tools workspace: 16 progression calculators plus the existing combat & alliance tools. */
export type ToolGroup = "heroes" | "buildings" | "warden" | "account" | "combat";

export type ToolDef = {
  id: string;
  group: ToolGroup;
  en: string;
  ar: string;
  /** Short line under the title. */
  leadEn: string;
  leadAr: string;
  /** LOJ Wiki calculator slug used as the data source (https://lojwiki.com/calculator/<slug>/). */
  source?: string;
  keywords?: string;
};

export const GROUPS: { id: ToolGroup; en: string; ar: string }[] = [
  { id: "heroes", en: "Heroes", ar: "الأبطال" },
  { id: "buildings", en: "Buildings & Research", ar: "المباني والأبحاث" },
  { id: "warden", en: "Warden & Systems", ar: "المأمور والأنظمة" },
  { id: "account", en: "Account & Events", ar: "الحساب والإيفنتات" },
  { id: "combat", en: "Combat & Alliance", ar: "القتال والتحالف" },
];

export const TOOLS: ToolDef[] = [
  { id: "hero", group: "heroes", en: "Hero Upgrade Planner", ar: "مخطط ترقية البطل", leadEn: "Stars, level, skills and exclusive equipment for one hero in one plan.", leadAr: "النجوم والليفل والمهارات والسلاح الحصري لبطل واحد في خطة واحدة.", source: "hero", keywords: "stars skills books" },
  { id: "shards", group: "heroes", en: "Hero Shards", ar: "شظايا الأبطال", leadEn: "Recruitment, stars and tiers, with hero-specific and eligible universal shards.", leadAr: "التجنيد والنجوم والمراحل، بالشظايا الخاصة بالبطل والعامة المسموح بيها.", source: "shards", keywords: "stars recruit" },
  { id: "hero-exp", group: "heroes", en: "Hero EXP", ar: "خبرة الأبطال", leadEn: "EXP to a target level, item coverage and the Warden's Office requirement.", leadAr: "الخبرة المطلوبة لليفل المستهدف وتغطية العناصر وشرط مكتب المأمور.", source: "hero-exp", keywords: "level xp" },
  { id: "weapon", group: "heroes", en: "Exclusive Equipment", ar: "المعدات الحصرية", leadEn: "Unlock once, then level up with hero-specific parts.", leadAr: "فتح مرة واحدة وبعدين ترقية بقطع خاصة بالبطل.", source: "weapon", keywords: "weapon parts" },
  { id: "gear", group: "heroes", en: "Hero Equipment", ar: "معدات الأبطال", leadEn: "Equipment EXP, Magnets and Potential Coils by quality, plus reform with Precision Gears.", leadAr: "خبرة المعدات والمغناطيس والملفات حسب الجودة، والإصلاح بالتروس الدقيقة.", source: "gear", keywords: "reform refine magnets" },
  { id: "build-time", group: "buildings", en: "Build Time & Speed-ups", ar: "وقت البناء والتسريعات", leadEn: "Building upgrades with prerequisites, construction speed and your speed-ups.", leadAr: "ترقيات المباني بالمتطلبات وسرعة البناء والتسريعات اللي عندك.", source: "build-time", keywords: "construction office" },
  { id: "lab", group: "buildings", en: "Research Time & Speed-ups", ar: "وقت البحث والتسريعات", leadEn: "Technology with shared prerequisites, research speed and research speed-ups.", leadAr: "التكنولوجيا بالمتطلبات المشتركة وسرعة البحث وتسريعات البحث.", source: "lab", keywords: "tech research" },
  { id: "forticlad", group: "buildings", en: "Forticlad Buildings", ar: "مباني فورتيكلاد", leadEn: "Forticlad Cores and Advanced Cores for several buildings at once.", leadAr: "أنوية فورتيكلاد والأنوية المتقدمة لأكتر من مبنى مرة واحدة.", source: "forticlad", keywords: "fc cores" },
  { id: "forticlad-lab", group: "buildings", en: "Forticlad Lab", ar: "معمل فورتيكلاد", leadEn: "Hyperalloy per troop branch, with prerequisites resolved once.", leadAr: "الهايبر ألوي لكل فرع قوات، مع حساب المتطلبات مرة واحدة.", source: "forticlad-lab", keywords: "hyperalloy" },
  { id: "prisoner-armor", group: "warden", en: "Prisoner Armor", ar: "درع السجين", leadEn: "Unlock, levels and breakthroughs with Data and Power Modules.", leadAr: "الفتح والليفلات والاختراقات بالداتا ووحدات الطاقة.", source: "prisoner-armor", keywords: "armor modules" },
  { id: "satellite", group: "warden", en: "Satellites", ar: "الأقمار الصناعية", leadEn: "Launch, Data Disks, satellite chips and breakthroughs.", leadAr: "الإطلاق وأقراص البيانات وشرائح القمر والاختراقات.", source: "satellite", keywords: "chips disks" },
  { id: "tomes", group: "warden", en: "Warden's Trove · Tomes", ar: "كنز المأمور · المجلدات", leadEn: "Seals for any of the 18 tomes, with partial steps and season locks.", leadAr: "الأختام لأي مجلد من الـ18، بالخطوات الجزئية وقيود المواسم.", source: "tomes", keywords: "codex seals trove" },
  { id: "collection", group: "warden", en: "Warden's Trove · Collection", ar: "كنز المأمور · المجموعة", leadEn: "Souvenir Coins for the six pieces, with explicit exchanges shown separately.", leadAr: "عملات التذكار للقطع الست، والتبديلات معروضة لوحدها.", source: "collection", keywords: "coins trove exotic" },
  { id: "vip", group: "account", en: "VIP", ar: "VIP", leadEn: "Points to a VIP level, the diamond equivalent and sign-in days.", leadAr: "النقاط لليفل VIP ومعادلها بالماس وأيام تسجيل الدخول.", source: "vip", keywords: "points" },
  { id: "stamina", group: "account", en: "Stamina & Beasts", ar: "الطاقة والوحوش", leadEn: "Whole rallies from stamina, flasks and regeneration, and projected event points.", leadAr: "عدد الرالي من الطاقة والزجاجات والتجديد، ونقاط الإيفنت المتوقعة.", source: "stamina", keywords: "rally beast fugitive" },
  { id: "migration", group: "account", en: "Migration Permits", ar: "تصاريح الانتقال", leadEn: "Permits from your in-game Migration Points, and optional pack comparison.", leadAr: "التصاريح من نقاط الانتقال في اللعبة، ومقارنة الباقات اختياري.", source: "migration", keywords: "migrate transfer" },
  { id: "gorilla", group: "combat", en: "Gorilla Legion", ar: "جوريلا ليجن", leadEn: "Pick today's Gorilla and enter your march capacity. Ratios are community recommendations from our guide, not official game values.", leadAr: "اختار غوريلا النهارده واكتب سعة المسيرة. النسب توصيات من المجتمع من الدليل بتاعنا، مش أرقام رسمية من اللعبة.", keywords: "formation boss" },
  { id: "formation", group: "combat", en: "Custom Formation", ar: "تشكيلة مخصصة", leadEn: "Set your own percentages. The counts are whole numbers that add up exactly to your capacity.", leadAr: "حط النسب بتاعتك. الأعداد صحيحة ومجموعها بيساوي السعة بالظبط.", keywords: "troops ratio" },
  { id: "compare", group: "combat", en: "Compare Power", ar: "مقارنة القوة", leadEn: "Choose two alliances from the server rankings.", leadAr: "اختار تحالفين من ترتيب السيرفر.", keywords: "alliance rankings" },
  { id: "time", group: "combat", en: "Server Time", ar: "وقت السيرفر", leadEn: "Enter a time as the game shows it to see it in your own timezone.", leadAr: "اكتب الوقت زي ما بيظهر في اللعبة وشوفه بتوقيتك.", keywords: "timezone utc" },
];

export const DEFAULT_TOOL = "hero";
export const LEGACY_HASH: Record<string, string> = { gorilla: "gorilla", formation: "formation", compare: "compare", time: "time" };
export const toolById = (id: string | null | undefined) => TOOLS.find((t) => t.id === id) ?? null;
export const sourceUrl = (slug: string) => `https://lojwiki.com/calculator/${slug}/`;
