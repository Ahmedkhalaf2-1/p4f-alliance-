/**
 * P4F event guides — content from P4F_Event_Guides.md (research review 2026-12-30, Season 1 first).
 * Community sources, not live server data. The implementation brief at the top of that file is not player content.
 *
 * Body syntax: see src/components/site/guide/GuideText.tsx.
 *   > [rule]        referenced event rule (from a community site documenting the game)
 *   > [community]   community recommendation / test
 *   > [p4f]         P4F leadership call
 *   > [example]     worked, server-dependent example
 *   > [later]       later-season content, hidden behind a labelled note
 *   > [unconfirmed] claim that is not established
 */
import type { GuideSectionKind, InfoConfidence } from "../../src/generated/prisma/enums";

export type GuideSectionInput = {
  kind: GuideSectionKind;
  confidence: InfoConfidence;
  body: string;
  bodyAr: string;
  sourceUrls?: string[];
  sourceNote?: string;
};

export type GuideInput = {
  slug: string;
  /** Other names used by sources. Set only when the guide has none yet. */
  aliases?: string;
  summary: string;
  summaryAr: string;
  sources: string[];
  sections: GuideSectionInput[];
};

const src = (pairs: [string, string, string][]) => ({
  en: pairs.map(([en, , u]) => `- [${en}](${u})`).join("\n"),
  ar: pairs.map(([, ar, u]) => `- [${ar}](${u})`).join("\n"),
  urls: pairs.map(([, , u]) => u),
});

/* ------------------------------------------------------------ 01 Gorilla */

const gorillaSrc = src([
  ["LOJ Wiki boss table and tests", "جدول الغوريلا وتجارب LOJ Wiki", "https://lojwiki.com/guides/gorilla-legion/"],
  ["LOJ Strats attempts and bonuses", "المحاولات والبونصات من LOJ Strats", "https://lojstrats.com/gorilla"],
  ["Season roster", "قائمة أبطال المواسم", "https://lojwiki.com/heroes/"],
]);

const gorilla: GuideInput = {
  slug: "gorilla-legion",
  summary: "Read the boss name, equip the matching bonus and test the split. Compare damage per squad.",
  summaryAr: "بص على اسم الجوريلا الأول، ظبّط البونص بتاعها، وجرّب النسبة على نفس الفريق. صفر دروع في الجنود مش معناه تشيل بطل الدروع.",
  sources: gorillaSrc.urls,
  sections: [
    {
      kind: "FORMATIONS",
      confidence: "COMMUNITY",
      sourceUrls: ["https://lojwiki.com/guides/gorilla-legion/"],
      body: `### Pick the right boss
These are community starting ratios per squad. Read every slash-separated lineup in the order **Shieldbearers / Bombers / Shooters**. The final column shows actual troop counts for a 50,000 squad. Match by name because server order and unlocks vary.

[[gorilla-calculator]]

| Boss | Bonus to prepare | Shield % | Bomber % | Shooter % | 50k counts |
|---|---|---:|---:|---:|---|
| Primal | Tome | 0 | 20 | 80 | 0 / 10,000 / 40,000 |
| Cyber | Prisoner Power Armor | 0 | 10 | 90 | 0 / 5,000 / 45,000 |
| Treasure | Trove Collection | 0 | 10 | 90 | 0 / 5,000 / 45,000 |
| Armed | Hero Equipment | 0 | 15 | 85 | 0 / 7,500 / 42,500 |
| Wise | Technology | 0 | 10 | 90 | 0 / 5,000 / 45,000 |
| Gorilla Warlord | All available listed systems at normal strength | 0 | 10 | 90 | 0 / 5,000 / 45,000 |
| Space | Satellite, when unlocked | 0 | 20 | 80 | 0 / 10,000 / 40,000 |

> [later] **Later season** — With Ada, community guides recommend around 1,000 Shieldbearers for her skill. Check the actual count and skill text. If keeping 5,000 Bombers in a 50,000 squad, that leaves 44,000 Shooters and 1,000 Shields.`,
      bodyAr: `### اختار الجوريلا الصح
دي نسب بداية من المجتمع لكل فريق. اقرا أي تشكيلة مفصولة بشرطات بالترتيب ده: **حاملو الدروع (Shieldbearers) / القاذفون (Bombers) / الرماة (Shooters)**. العمود الأخير بيوضح عدد الجنود الفعلي لفريق فيه 50,000. اختار بالاسم مش بالترتيب، لأن ترتيب الجوريلا والفتح بيختلف من سيرفر للتاني.

[[gorilla-calculator]]

| الجوريلا | البونص اللي تجهّزه | دروع % | قاذفون % | رماة % | الأعداد لـ50 ألف |
|---|---|---:|---:|---:|---|
| Primal | Tome | 0 | 20 | 80 | 0 / 10,000 / 40,000 |
| Cyber | Prisoner Power Armor | 0 | 10 | 90 | 0 / 5,000 / 45,000 |
| Treasure | Trove Collection | 0 | 10 | 90 | 0 / 5,000 / 45,000 |
| Armed | معدات الأبطال (Hero Equipment) | 0 | 15 | 85 | 0 / 7,500 / 42,500 |
| Wise | التكنولوجيا (Technology) | 0 | 10 | 90 | 0 / 5,000 / 45,000 |
| Gorilla Warlord | كل الأنظمة المذكورة المتاحة بقوتها العادية | 0 | 10 | 90 | 0 / 5,000 / 45,000 |
| Space | Satellite، لما يتفتح | 0 | 20 | 80 | 0 / 10,000 / 40,000 |

> [later] **موسم لاحق** — مع Ada، أدلة المجتمع بتنصح بحوالي 1,000 حامل درع عشان مهارتها. راجع العدد الفعلي ونص المهارة. لو هتسيب 5,000 قاذف في فريق 50,000، يبقى الباقي 44,000 رامي و1,000 درع.`,
    },
    {
      kind: "PREPARATION",
      confidence: "COMMUNITY",
      sourceUrls: ["https://lojstrats.com/gorilla"],
      body: `### Before the first hit
- Check today's bonus panel. The featured +1,000% on specialist bosses applies to that system alone. It does not multiply the entire hit by eleven. Hero skills and exclusive gear still matter. For Cyber equip your best Power Armor on the main squad. For Armed check who is wearing your best offensive gear.`,
      bodyAr: `### قبل أول ضربة
- راجع لوحة البونص بتاعة النهارده. الـ+1,000% اللي بتظهر على الجوريلا المتخصصة بتنطبق على النظام ده بس، ومش بتضرب الضربة كلها في 11. مهارات الأبطال والمعدات الحصرية لسه فارقة. مع Cyber لبّس أحسن Power Armor عندك للفريق الأساسي. ومع Armed راجع مين لابس أحسن معدات هجومية عندك.`,
    },
    {
      kind: "HEROES",
      confidence: "COMMUNITY",
      sourceUrls: ["https://lojwiki.com/heroes/", "https://lojwiki.com/guides/gorilla-legion/"],
      body: `- Use one hero of each family per squad even with zero Shieldbearer soldiers. Start with your strongest squad. If deploying more, use different available heroes and track each squad separately.

> [s1] **S1 trial without Tyronn** — Phoenix + Minyeon & Taehun (Flameborne) + Devilian. If unavailable, test Vivian in the Bomber slot or Inata as the Shooter. This is a workable test lineup, not a universal ranking. Compare developed War Skills and exclusive gear. Keep the hero lineup fixed during ratio tests.`,
      bodyAr: `- حط بطل من كل عيلة في كل فريق، حتى لو مفيش ولا جندي حامل درع. ابدأ بأقوى فريق عندك. لو هتبعت فرق أكتر، استخدم أبطال تانيين من المتاحين وتابع كل فريق لوحده.

> [s1] **تجربة الموسم 1 من غير Tyronn** — Phoenix + Minyeon & Taehun (Flameborne) + Devilian. لو مش متاحين، جرّب Vivian في خانة القاذفين أو Inata كرامي. دي تشكيلة تجربة شغالة، مش ترتيب ثابت لكل الناس. قارن الـWar Skills المطوّرة والمعدات الحصرية. وثبّت الأبطال وانت بتجرّب النسب.`,
    },
    {
      kind: "STRATEGY",
      confidence: "COMMUNITY",
      sourceUrls: ["https://lojstrats.com/gorilla", "https://lojwiki.com/guides/gorilla-legion/"],
      body: `### Use the attempts well
1. Look near the top eight alliance HQs in the second half of the hour if the event panel matches that schedule.
2. Example for Armed, in percentages: try 0/15/85, then 0/10/90, then 0/20/80. Use hits four and five to retest the two leaders. If you lack enough Shooters, compare splits at a size you can fill consistently.
3. Record boss, squad, split, damage and any changed buff. Compare repeat results on the same boss. If results swing wildly, keep both options for the next cycle.`,
      bodyAr: `### استغل المحاولات صح
1. دوّر جنب مقرات أول 8 تحالفات في النص التاني من الساعة، لو لوحة الإيفنت ماشية على المواعيد دي.
2. مثال لـArmed بالنسب: جرّب 0/15/85، وبعدين 0/10/90، وبعدين 0/20/80. استخدم الضربة الرابعة والخامسة عشان تعيد تجربة أحسن نسبتين. لو الرماة مش كفاية، قارن النسب على عدد تقدر تملاه كل مرة.
3. سجّل الجوريلا والفريق والنسبة والضرر وأي بف اتغيّر. قارن النتايج المتكررة على نفس الجوريلا. لو النتايج بتتقلب جامد، احتفظ بالاختيارين للدورة الجاية.`,
    },
    {
      kind: "SCORING",
      confidence: "REPORTED",
      sourceUrls: ["https://lojstrats.com/gorilla"],
      body: `> [rule] On the five-hit version, complete at least three attacks for participation rewards. Best single damage matters for rank.`,
      bodyAr: `> [rule] في النسخة اللي فيها 5 ضربات، كمّل 3 هجمات على الأقل عشان مكافآت المشاركة. أعلى ضرر في ضربة واحدة هو اللي بيحدد ترتيبك.`,
    },
    {
      kind: "MISTAKES",
      confidence: "COMMUNITY",
      body: `- Zero Shieldbearer soldiers does not mean removing the Shield hero.
- Never compare a Cyber hit directly with a Primal hit to pick a ratio.`,
      bodyAr: `- صفر دروع في الجنود مش معناه تشيل بطل الدروع.
- عمرك ما تقارن ضربة Cyber بضربة Primal عشان تختار نسبة.`,
    },
    { kind: "SOURCES", confidence: "COMMUNITY", body: gorillaSrc.en, bodyAr: gorillaSrc.ar, sourceUrls: gorillaSrc.urls },
  ],
};

/* --------------------------------------------------------- 02 Trial Cage */

const cageSrc = src([
  ["Trial Cage formations", "تشكيلات Trial Cage", "https://guideloj.com/en/events/alliance/trial-cage-rally"],
  ["Ultimate Trial rules and rally tests", "قواعد Ultimate Trial وتجارب الراليات", "https://lojwiki.com/guides/ultimate-trial/"],
]);

const cage: GuideInput = {
  slug: "trial-cage",
  aliases: "Ultimate Trial",
  summary: "Donate chains first. Lead with damage heroes or join with one strong first War Skill.",
  summaryAr: "اتبرّع بالسلاسل قبل البداية. لو داخل مع حد، أهم اختيار عندك أول مهارة حرب لأول بطل. ادخل بدري مع قائد قوي.",
  sources: cageSrc.urls,
  sections: [
    {
      kind: "PREPARATION",
      confidence: "COMMUNITY",
      sourceUrls: ["https://lojwiki.com/guides/ultimate-trial/"],
      body: `### Prepare and send
Donate Enhanced Chains to the assigned cage before the run. Confirm the assigned 30-minute window and re-entry timer before joining.`,
      bodyAr: `### جهّز وابعت
اتبرّع بالـEnhanced Chains للقفص المخصص ليكم قبل ما تبدأوا. اتأكد من فترة الـ30 دقيقة المخصصة ليك وعدّاد الدخول تاني قبل ما تنضم.`,
    },
    {
      kind: "FORMATIONS",
      confidence: "COMMUNITY",
      sourceUrls: ["https://guideloj.com/en/events/alliance/trial-cage-rally"],
      body: `| Role | Shield % | Bomber % | Shooter % | Decision |
|---|---:|---:|---:|---|
| Lead without Ada | 0 | 10 | 90 | Use a developed offensive trio |
| Join mixed | 0 | 10 | 90 | Fill the allowed march size |
| Join Shooter-only | 0 | 0 | 100 | Compare if enough high-tier Shooters are available |
| Lead with Ada, later seasons [later] | 1 | 9 | 90 | Example for 100,000 only, check the roughly 1,000-Shield target |`,
      bodyAr: `| الدور | دروع % | قاذفون % | رماة % | القرار |
|---|---:|---:|---:|---|
| قيادة من غير Ada | 0 | 10 | 90 | استخدم 3 أبطال هجوم متطورين |
| انضمام مختلط | 0 | 10 | 90 | املا حجم المسيرة المسموح |
| انضمام رماة بس | 0 | 0 | 100 | قارن لو عندك رماة مستوى عالي كفاية |
| قيادة مع Ada، مواسم لاحقة [later] | 1 | 9 | 90 | مثال لـ100,000 بس، راجع هدف الـ1,000 درع تقريبًا |`,
    },
    {
      kind: "RALLY_LEADER",
      confidence: "COMMUNITY",
      sourceUrls: ["https://guideloj.com/en/events/alliance/trial-cage-rally"],
      body: `### Leader
Compare actual rally reports with similar participation. Check assistance skills before launch.`,
      bodyAr: `### القائد
قارن تقارير الراليات الفعلية اللي عدد المشاركين فيها قريب من بعض. راجع مهارات المساعدة قبل الإطلاق.`,
    },
    {
      kind: "RALLY_JOINER",
      confidence: "REPORTED",
      sourceUrls: ["https://lojwiki.com/guides/ultimate-trial/"],
      body: `### Joiner
One well-chosen hero makes the contribution easy to control. The selection pool uses the first War Skill of each joiner's first hero. Up to four skills are selected by level, with earlier queue position deciding ties.`,
      bodyAr: `### المنضم
بطل واحد متختار صح بيخلّي مساهمتك سهلة في التحكم. الاختيار بيتم من أول War Skill لأول بطل عند كل منضم. بيتختار لحد 4 مهارات حسب المستوى، ولو فيه تعادل اللي دخل الطابور الأول بياخد الأولوية.`,
    },
    {
      kind: "HEROES",
      confidence: "COMMUNITY",
      sourceUrls: ["https://guideloj.com/en/events/alliance/trial-cage-rally", "https://lojwiki.com/guides/ultimate-trial/"],
      body: `### Leading
Use a Shield hero such as Phoenix or Tyronn with offensive Bomber and Shooter heroes.

### Joining
S1 candidates include Phoenix or Minyeon & Taehun. Check Vivian as an alternative. Inspect the first skill rather than the total stars alone.`,
      bodyAr: `### لو هتقود
استخدم بطل دروع زي Phoenix أو Tyronn مع أبطال قاذفين ورماة هجوميين.

### لو هتنضم
من المرشحين في الموسم 1 Phoenix أو Minyeon & Taehun. وجرّب Vivian كبديل. بص على أول مهارة مش على عدد النجوم الكلي بس.`,
    },
    {
      kind: "SCORING",
      confidence: "REPORTED",
      sourceUrls: ["https://lojwiki.com/guides/ultimate-trial/"],
      body: `> [rule] The shared attack bonus can reach 25%. Where two cages are available they have separate scores.`,
      bodyAr: `> [rule] بونص الهجوم المشترك ممكن يوصل لـ25%. ولو فيه قفصين متاحين، كل قفص ليه نقاطه لوحده.`,
    },
    {
      kind: "ADVANCED",
      confidence: "COMMUNITY",
      sourceUrls: ["https://lojwiki.com/guides/ultimate-trial/"],
      body: `- Where available, adjust combat queue order for equally leveled skills.

> [example] Example: four useful level-5 skills are already selected. A fifth level-4 hero can still bring troops but cannot displace those four skills.`,
      bodyAr: `- لو متاح، ظبّط ترتيب طابور القتال للمهارات اللي في نفس المستوى.

> [example] مثال: فيه 4 مهارات مفيدة مستوى 5 اتختارت خلاص. بطل خامس مستوى 4 لسه يقدر يجيب جنود، بس مش هيقدر يشيل أي مهارة من الأربعة دول.`,
    },
    {
      kind: "MISTAKES",
      confidence: "COMMUNITY",
      body: `- A high-level defensive skill can occupy a slot you wanted for damage.
- Avoid missing a full cycle while waiting for a perfect seat.`,
      bodyAr: `- مهارة دفاعية مستواها عالي ممكن تاخد خانة كنت عايزها للضرر.
- متضيّعش دورة كاملة وانت مستني مكان مثالي.`,
    },
    {
      kind: "COORDINATION",
      confidence: "COMMUNITY",
      body: `- Leaders: assign opening times so players have a strong rally to join when their troops return.
- Joiners: if two rallies are open, compare leader strength, available room and departure time. Join early with a strong leader.`,
      bodyAr: `- القادة: وزّعوا مواعيد فتح الراليات عشان اللاعبين يلاقوا رالي قوي ينضموا له لما جنودهم ترجع.
- المنضمين: لو فيه راليين مفتوحين، قارن قوة القائد والمكان المتاح ووقت الانطلاق. ادخل بدري مع قائد قوي.`,
    },
    { kind: "SOURCES", confidence: "COMMUNITY", body: cageSrc.en, bodyAr: cageSrc.ar, sourceUrls: cageSrc.urls },
  ],
};

/* ------------------------------------------------------ 03 Turmoil Surge */

const turmoilSrc = src([
  ["Turmoil guide", "دليل Turmoil", "https://guideloj.com/en/events/alliance/turmoil-surge"],
  ["Event rules", "قواعد الإيفنت", "https://lojwiki.com/events/turmoil-surge/"],
]);

const turmoil: GuideInput = {
  slug: "turmoil-surge",
  summary: "Exchange reinforcements, cover online prisons and defend both turrets on waves 10 and 20.",
  summaryAr: "وزّع التعزيزات على السجون اللي ناقصها. في الموجتين 10 و20 لازم نغطي البرجين. لو مش متأكد إن فيه حد مغطيك، سيب دفاعك شغال.",
  sources: turmoilSrc.urls,
  sections: [
    {
      kind: "PREPARATION",
      confidence: "COMMUNITY",
      sourceUrls: ["https://guideloj.com/en/events/alliance/turmoil-surge"],
      body: `### Before wave 1
- R4/R5 choose difficulty and time, build both Sentry Turrets and assign a caller and backup to each one. Mark them A and B.`,
      bodyAr: `### قبل الموجة 1
- الـR4/R5 بيختاروا الصعوبة والمعاد، ويبنوا الـSentry Turrets الاتنين، ويحددوا لكل برج حد بينادي وحد احتياطي. سمّوهم A وB.`,
    },
    {
      kind: "STRATEGY",
      confidence: "COMMUNITY",
      sourceUrls: ["https://guideloj.com/en/events/alliance/turmoil-surge", "https://lojwiki.com/events/turmoil-surge/"],
      body: `### During the waves
| Situation | Action | Reason |
|---|---|---|
| Normal attack | Check the report after each weak defense and redirect a nearby march | Defeating at least half the attackers counts as a successful defense in the referenced rules |
| Frenzy Marauders | Check online allies first | They target online players and offer higher scoring opportunities |
| End of waves 9 and 19 | Check travel time, recall designated teams early enough and split between A and B | Both turrets face siege attacks on 10 and 20 |
| Siege ends | Confirm both results and return to partners | Reinforcement kills earn personal points while turret success helps the alliance |

Check all waves, turret survival and the required score before claiming the next difficulty. Stay until reward settlement.`,
      bodyAr: `### أثناء الموجات
| الموقف | تعمل إيه | السبب |
|---|---|---|
| هجوم عادي | راجع التقرير بعد كل دفاع ضعيف ووجّه مسيرة قريبة | هزيمة نص المهاجمين على الأقل بتتحسب دفاع ناجح حسب القواعد في المصدر |
| Frenzy Marauders | راجع الحلفاء الأونلاين الأول | بيستهدفوا اللاعبين الأونلاين وبيدّوا فرص نقاط أعلى |
| آخر الموجة 9 و19 | راجع وقت المشوار، اسحب الفرق المحددة بدري كفاية ووزّعهم بين A وB | البرجين بيتعرضوا لهجوم حصار في 10 و20 |
| الحصار خلص | اتأكد من نتيجة البرجين وارجع لشركائك | قتلى التعزيز بيدّوك نقاط شخصية، ونجاح البرج بيفيد التحالف |

راجع كل الموجات ونجاة الأبراج والنقاط المطلوبة قبل ما تاخد الصعوبة اللي بعدها. خليك موجود لحد توزيع المكافآت.`,
    },
    {
      kind: "SCORING",
      confidence: "REPORTED",
      sourceUrls: ["https://lojwiki.com/events/turmoil-surge/"],
      body: `> [rule] Your reinforcement kills do not deduct points from the host. A failed defense can still award kill points.`,
      bodyAr: `> [rule] القتلى اللي بتعملهم وانت معزّز مش بيخصموا نقاط من صاحب السجن. والدفاع الفاشل ممكن برضه يدّي نقاط قتل.`,
    },
    {
      kind: "ADVANCED",
      confidence: "COMMUNITY",
      sourceUrls: ["https://guideloj.com/en/events/alliance/turmoil-surge"],
      body: `> [example] **Six-march example** — Arrange five distinct partners and one flexible march. Send that sixth march to an uncovered online prison, then rotate it to your assigned turret when called. Confirm incoming cover before sending your last defenders out. If Phoenix and Vivian are assigned at home, leave them there.`,
      bodyAr: `> [example] **مثال 6 مسيرات** — اتفق مع 5 شركاء مختلفين وسيب مسيرة واحدة مرنة. ابعت المسيرة السادسة دي لسجن أونلاين محدش مغطيه، وبعدين حوّلها للبرج المخصص ليك لما ينادوا. اتأكد إن التغطية جاية لك قبل ما تبعت آخر المدافعين بتوعك برة. ولو Phoenix وVivian متحددين يفضلوا في البيت، سيبهم مكانهم.`,
    },
    {
      kind: "MISTAKES",
      confidence: "COMMUNITY",
      sourceUrls: ["https://guideloj.com/en/events/alliance/turmoil-surge"],
      body: `- Use “Troops in prison do not defend” only after confirming sufficient allied cover. Turn it off if partners pull out and coverage becomes inadequate.

> [unconfirmed] Do not promise a flat +30% for Minyeon & Taehun on a reinforcement march or six stacking copies. The cage assistance rule cannot establish that. Ask for the receiving prison's combat report before adopting a hero rule.`,
      bodyAr: `- متشغّلش «Troops in prison do not defend» غير بعد ما تتأكد إن تغطية الحلفاء كفاية. اقفله لو الشركاء سحبوا والتغطية بقت مش كفاية.

> [unconfirmed] متوعدش بـ+30% ثابتة لـMinyeon & Taehun على مسيرة تعزيز، ولا إن 6 نسخ بتتجمع فوق بعض. قاعدة المساعدة بتاعة القفص (Trial Cage) متثبتش ده. اطلب تقرير القتال من السجن اللي استقبل التعزيز قبل ما تعتمد أي قاعدة لبطل.`,
    },
    {
      kind: "COORDINATION",
      confidence: "ALLIANCE",
      sourceNote: "P4F leader announcement supplied by the alliance.",
      body: `> [p4f] **P4F call from the supplied announcement** — Start coordinating 30 minutes before the announced run. Once a prison has about 50,000 reinforcements, look for another uncovered player. This is a distribution target. The caller can request more as waves get harder. Never treat 50k as a guaranteed defense.`,
      bodyAr: `> [p4f] **قرار P4F من الإعلان اللي وصلنا** — ابدأوا التنسيق قبل الموعد المعلن بنص ساعة. لما سجن يوصل لحوالي 50,000 تعزيز، دوّر على لاعب تاني محدش مغطيه. ده هدف للتوزيع. واللي بينادي يقدر يطلب أكتر لما الموجات تصعب. عمرك ما تعتبر الـ50 ألف دفاع مضمون.`,
    },
    {
      kind: "SOURCES",
      confidence: "COMMUNITY",
      body: `${turmoilSrc.en}\n- P4F leader announcement supplied by the alliance.`,
      bodyAr: `${turmoilSrc.ar}\n- إعلان قائد P4F اللي التحالف بعته.`,
      sourceUrls: turmoilSrc.urls,
    },
  ],
};

/* ------------------------------------------------------ 04 Crystal Clash */

const crystalSrc = src([
  ["Crystal Clash roles and scoring", "أدوار ونقاط Crystal Clash", "https://guideloj.com/en/events/alliance/crystal-clash"],
  ["Map tactics", "تكتيكات الخريطة", "https://loj.dookee.ru/en/knowledge/crystal-clash/"],
]);

const crystal: GuideInput = {
  slug: "crystal-clash",
  summary: "Assign people to capture, hold and collect. Send collectors with the strike team.",
  summaryAr: "قبل ما تهاجم مبنى، حدّد مين هيمسكه ومين هيلم الكريستال اللي يقع. لو كله راح النص ممكن نخسر الجنبين.",
  sources: crystalSrc.urls,
  sections: [
    {
      kind: "PREPARATION",
      confidence: "COMMUNITY",
      sourceUrls: ["https://guideloj.com/en/events/alliance/crystal-clash"],
      body: `### Choose a job
- Crystal Commander leads rallies and calls the target and arrival time.
- Crystal Warrior fills the rally or reinforces the captured building. Name the replacement before leaving a garrison.
- Crystal Engineer follows the fight safely, gathers from depots and picks up scattered crystals.`,
      bodyAr: `### اختار دورك
- الـCrystal Commander بيقود الراليات وبيحدد الهدف ووقت الوصول.
- الـCrystal Warrior بيملا الرالي أو بيعزّز المبنى اللي اتاخد. حدّد مين هيحل مكانك قبل ما تسيب الحامية.
- الـCrystal Engineer بيمشي ورا القتال بأمان، بيجمع من المخازن وبيلم الكريستال المتناثر.`,
    },
    {
      kind: "STRATEGY",
      confidence: "COMMUNITY",
      sourceUrls: ["https://guideloj.com/en/events/alliance/crystal-clash", "https://loj.dookee.ru/en/knowledge/crystal-clash/"],
      body: `### Play the unlocks
1. Opening: split between east and west Ironholds and nearby Crystal Prisons. Take the Refinement Center early when practical to speed up control and help collection. Energy Hub helps your free fixed-point relocations recover sooner.
2. Center unlock: scout the central Crystal Ironprison. Use the Pillbox for combat support or coordinate Bomber Command Center fire with the arrival of a rally. Leave enough defenders on scoring buildings.
3. Depot phase: send collectors to separate safe deposits. Have a Warrior screen the route. If behind, choose a vulnerable enemy hold where the team can collect the drop. If ahead, secure current income and deny pickups.
4. Closing: compare time left with travel plus control time. A target 45 seconds away with 30 seconds left cannot help. Use the live timer.`,
      bodyAr: `### العب على مراحل الفتح
1. البداية: اتقسموا بين الـIronholds اللي في الشرق والغرب والـCrystal Prisons القريبة. خدوا الـRefinement Center بدري لو ينفع، عشان يسرّع السيطرة ويساعد في الجمع. الـEnergy Hub بيخلّي النقلات المجانية للنقاط الثابتة ترجع أسرع.
2. فتح الوسط: استكشف الـCrystal Ironprison اللي في النص. استخدم الـPillbox للدعم في القتال أو نسّق ضرب الـBomber Command Center مع وصول الرالي. سيبوا مدافعين كفاية على المباني اللي بتجيب نقاط.
3. مرحلة المخازن: ابعت الجامعين لمخازن آمنة ومنفصلة. خلّي Warrior يأمّن الطريق. لو متأخرين، اختاروا مبنى للعدو سهل الضرب الفريق يقدر يلم اللي يقع منه. لو متقدمين، أمّنوا الدخل الحالي وامنعوا الخصم من اللمّ.
4. الختام: قارن الوقت الباقي بوقت المشوار زائد وقت السيطرة. هدف بعيد 45 ثانية والباقي 30 ثانية مش هيفيد. استخدم العدّاد المباشر.`,
    },
    {
      kind: "SCORING",
      confidence: "REPORTED",
      sourceUrls: ["https://guideloj.com/en/events/alliance/crystal-clash"],
      body: `### Crystal collection example
> [rule] Once a stronghold is over its supply limit, the referenced rules split additional points evenly into permanent and temporary portions. When control changes, eligible crystals can scatter.

> [example] If the excess is 10,000, only 5,000 are temporary.`,
      bodyAr: `### مثال جمع الكريستال
> [rule] لما المعقل يعدّي حد الإمداد بتاعه، القواعد في المصدر بتقسم النقاط الزيادة بالنص: جزء دائم وجزء مؤقت. ولما السيطرة تتغير، الكريستال المستحق ممكن يتناثر.

> [example] لو الزيادة 10,000، يبقى 5,000 بس هي المؤقتة.`,
    },
    {
      kind: "MISTAKES",
      confidence: "COMMUNITY",
      body: `- Taking the building does not award the whole displayed score. The attacker has to pick the scattered crystals up.
- If everyone goes to the center, we can lose both flanks.`,
      bodyAr: `- الاستيلاء على المبنى مش بيدّيك كل النقاط اللي ظاهرة. المهاجم لازم يلم الكريستال المتناثر بنفسه.
- لو كله راح النص ممكن نخسر الجنبين.`,
    },
    {
      kind: "COORDINATION",
      confidence: "COMMUNITY",
      body: `- Assign people to capture, hold and collect. Send collectors with the strike team.
- Before attacking a building, decide who will hold it and who will collect the crystals that drop.`,
      bodyAr: `- وزّعوا الناس على الاستيلاء والمسك والجمع. ابعتوا الجامعين مع فريق الهجوم.
- قبل ما تهاجم مبنى، حدّد مين هيمسكه ومين هيلم الكريستال اللي يقع.`,
    },
    { kind: "SOURCES", confidence: "COMMUNITY", body: crystalSrc.en, bodyAr: crystalSrc.ar, sourceUrls: crystalSrc.urls },
  ],
};

/* ----------------------------------------------------- 05 Alliance Brawl */

const brawlSrc = src([["Alliance Brawl rules and tactics", "قواعد وتكتيكات Alliance Brawl", "https://guideloj.com/en/events/alliance/alliance-brawl"]]);

const brawl: GuideInput = {
  slug: "alliance-brawl",
  summary: "Plan to win two of three battlefields. Spend both challenges where they can change the outcome.",
  summaryAr: "لو ضامنين ملعب وخسرانين التاني بفارق كبير، ركّزوا محاولات الملعب المتقارب على الخصوم اللي نقدر نغلبهم. استخدم الطبلة قبل المواجهة المهمة.",
  sources: brawlSrc.urls,
  sections: [
    {
      kind: "PREPARATION",
      confidence: "COMMUNITY",
      sourceUrls: brawlSrc.urls,
      body: `### Set up
Register the strongest Arrest squad available and check Felon bonuses.`,
      bodyAr: `### التجهيز
سجّل أقوى Arrest squad متاح عندك وراجع بونصات الـFelon.`,
    },
    {
      kind: "STRATEGY",
      confidence: "COMMUNITY",
      sourceUrls: brawlSrc.urls,
      body: `### Pick the fight
| Zone | Merits per win | Practical call |
|---|---:|---|
| Inner, level 3 | 5 | Take a favorable matchup or use Motivation |
| Middle, level 2 | 2 | A strong second choice when center is risky |
| Outer, level 1 | 1 | Secure a close field with a likely win |

Scout two different targets before committing.

> [example] Example: a reliable middle and outer win gives three Merits. If the center matchup looks unwinnable, that route can decide a close field.`,
      bodyAr: `### اختار معركتك
| المنطقة | Merits لكل فوز | القرار العملي |
|---|---:|---|
| الداخلية، مستوى 3 | 5 | خد مواجهة في صالحك أو استخدم Motivation |
| الوسطى، مستوى 2 | 2 | اختيار تاني قوي لما الوسط يبقى خطر |
| الخارجية، مستوى 1 | 1 | أمّن ملعب متقارب بفوز شبه مضمون |

استكشف هدفين مختلفين قبل ما تلتزم.

> [example] مثال: فوز مضمون في الوسطى والخارجية بيدّي 3 Merits. لو مواجهة الوسط شكلها مستحيلة، الطريق ده ممكن يحسم ملعب متقارب.`,
    },
    {
      kind: "SCORING",
      confidence: "REPORTED",
      sourceUrls: brawlSrc.urls,
      body: `> [rule] Each 24-hour round allows two challenges and two lives per player. You cannot beat the same opponent twice. Winning more fields gives three group points, a draw gives one each. After three rounds, Merits break ties in group points.`,
      bodyAr: `> [rule] كل جولة 24 ساعة فيها تحديين وروحين لكل لاعب. مينفعش تغلب نفس الخصم مرتين. اللي يكسب ملاعب أكتر ياخد 3 نقاط مجموعة، والتعادل بيدّي كل طرف نقطة. بعد 3 جولات، الـMerits بتفصل التعادل في نقاط المجموعة.`,
    },
    {
      kind: "ADVANCED",
      confidence: "REPORTED",
      sourceUrls: brawlSrc.urls,
      body: `### War Drum and Motivation
A lost challenge gives a War Drum. Apply it to yourself or a teammate just before their next challenge. Motivation can stack twice and expires after that fight.`,
      bodyAr: `### الـWar Drum والـMotivation
التحدي اللي بتخسره بيدّيك War Drum. استخدمها على نفسك أو على زميل قبل تحديه الجاي على طول. الـMotivation ممكن تتجمع مرتين وبتخلص بعد المعركة دي.`,
    },
    {
      kind: "MISTAKES",
      confidence: "COMMUNITY",
      body: `- Avoid throwing away a winnable attempt just to get a drum.`,
      bodyAr: `- متضيّعش محاولة تقدر تكسبها عشان بس تاخد طبلة.`,
    },
    {
      kind: "COORDINATION",
      confidence: "COMMUNITY",
      sourceUrls: brawlSrc.urls,
      body: `- During preparation R4/R5 review automatic assignments by Arrest power. Spread reliable scorers across two competitive battlefields. Once fighting begins, each player can only challenge on their assigned field.
- If one field is secured and another is lost by a wide margin, focus the close field's attempts on opponents we can beat. Use the drum before the important matchup.`,
      bodyAr: `- أثناء التحضير، الـR4/R5 بيراجعوا التوزيع التلقائي حسب قوة الـArrest. وزّعوا اللي بيجيبوا نقاط مضمونة على ملعبين متنافسين. أول ما القتال يبدأ، كل لاعب يقدر يتحدى في الملعب المخصص له بس.
- لو ضامنين ملعب وخسرانين التاني بفارق كبير، ركّزوا محاولات الملعب المتقارب على الخصوم اللي نقدر نغلبهم. استخدم الطبلة قبل المواجهة المهمة.`,
    },
    { kind: "SOURCES", confidence: "COMMUNITY", body: brawlSrc.en, bodyAr: brawlSrc.ar, sourceUrls: brawlSrc.urls },
  ],
};

/* ------------------------------------------------------- 06 Gold Hunter */

const goldSrc = src([
  ["Gold Hunter tactics and observed routes", "تكتيكات Gold Hunter والمسارات المرصودة", "https://lojwiki.com/guides/gold-hunter/"],
  ["Island rules and equipment", "قواعد الجزيرة والمعدات", "https://lojwiki.com/events/gold-hunter/"],
]);

const gold: GuideInput = {
  slug: "gold-hunter",
  summary: "Watch the Underground Trove countdown. Relocate close, gather fast, then get back to mines.",
  summaryAr: "قبل موجة الكنوز بدقيقة، فضّي مسيرة قريبة. لو الكنوز بعيدة انقل جنبها بدل ما تضيع الموجة في الطريق. متسيبش كل المسيرات مستنية النص.",
  sources: goldSrc.urls,
  sections: [
    {
      kind: "STRATEGY",
      confidence: "COMMUNITY",
      sourceUrls: ["https://lojwiki.com/guides/gold-hunter/"],
      body: `### Volcano Island route
[timeline]
| Battle clock, elapsed | Action |
|---|---|
| Preparation, first 3 minutes | Inspect clusters of mines and Greedy Miners. Locate relocation controls and select gear |
| After preparation | Run one march on a mine and use others on nearby miners or open targets. If using six marches, give each a separate destination |
| Minutes 10, 11, 12 | Switch to nearby Underground Troves as the one-minute alerts appear |
| Between waves | Resume mining and check for dropped minecarts near captured mines |
| Minutes 20, 21, 22 | Repeat the trove route. Keep a relocation available when possible |
| Last 7 minutes | One march may contest the Legendary Treasury. Take a brief hold if feasible and keep other marches working |

Use the island countdown if it differs.

> [tip] A minute before the trove wave, free up a nearby march. If the troves are far away, relocate next to them instead of losing the wave on the road.`,
      bodyAr: `### مسار Volcano Island
[timeline]
| ساعة المعركة، الوقت اللي فات | تعمل إيه |
|---|---|
| التحضير، أول 3 دقايق | افحص تجمعات المناجم والـGreedy Miners. اعرف مكان أزرار النقل واختار المعدات |
| بعد التحضير | شغّل مسيرة على منجم واستخدم الباقي على الـminers القريبين أو الأهداف الفاضية. لو بتستخدم 6 مسيرات، ادّي كل واحدة وجهة مختلفة |
| الدقايق 10 و11 و12 | اتحوّل للـUnderground Troves القريبة لما تنبيهات الدقيقة تظهر |
| بين الموجات | ارجع للتعدين وشوف لو فيه minecarts وقعت جنب المناجم اللي اتاخدت |
| الدقايق 20 و21 و22 | كرر مسار الكنوز. خلّي معاك نقلة متاحة لو ينفع |
| آخر 7 دقايق | مسيرة واحدة ممكن تنافس على الـLegendary Treasury. امسكها شوية لو ينفع وخلّي باقي المسيرات شغالة |

لو عدّاد الجزيرة مختلف، امشي عليه.

> [tip] قبل موجة الكنوز بدقيقة، فضّي مسيرة قريبة. لو الكنوز بعيدة انقل جنبها بدل ما تضيع الموجة في الطريق.`,
    },
    {
      kind: "PREPARATION",
      confidence: "COMMUNITY",
      sourceUrls: ["https://lojwiki.com/events/gold-hunter/"],
      body: `### Suggested Jungle gear path
Supply Cart → Lava Waders → Miner's Toolkit → Time Shifter → Radiant Minecart → Infinity Chest. Buy as tiers unlock. Time Shifter helps frequent relocation. Radiant Minecart rewards successful occupations with a cooldown, so check the timer before expecting repeated bonuses.`,
      bodyAr: `### مسار معدات Jungle المقترح
Supply Cart ← Lava Waders ← Miner's Toolkit ← Time Shifter ← Radiant Minecart ← Infinity Chest. اشتري كل مستوى أول ما يتفتح. الـTime Shifter بيساعد لو بتنقل كتير. الـRadiant Minecart بيكافئ الاحتلال الناجح بس ليه وقت انتظار (cooldown)، فراجع العدّاد قبل ما تستنى البونص يتكرر.`,
    },
    {
      kind: "SCORING",
      confidence: "REPORTED",
      sourceUrls: ["https://lojwiki.com/events/gold-hunter/"],
      body: `> [rule] In the referenced version a trove gathers 4,000 gold/sec against 200–800 at a mine.

> [example] Ten seconds gathering at a trove yields 40,000 before other effects. That is 50 seconds at an 800/sec mine. Travel and fighting can erase the advantage.`,
      bodyAr: `> [rule] في النسخة اللي في المصدر، الكنز بيجمع 4,000 ذهب في الثانية، مقابل 200–800 في المنجم.

> [example] 10 ثواني جمع من كنز بيدّوك 40,000 قبل أي تأثيرات تانية. ده يساوي 50 ثانية في منجم بيدّي 800 في الثانية. المشوار والقتال ممكن يضيّعوا الميزة دي.`,
    },
    {
      kind: "ADVANCED",
      confidence: "COMMUNITY",
      sourceUrls: ["https://lojwiki.com/guides/gold-hunter/"],
      body: `- When carts drop, take the biggest reachable one first.`,
      bodyAr: `- لما الـcarts تقع، خد أكبر واحدة تقدر توصلها الأول.`,
    },
    {
      kind: "MISTAKES",
      confidence: "COMMUNITY",
      sourceUrls: ["https://lojwiki.com/guides/gold-hunter/"],
      body: `- If stronger players repeatedly push you out, move to a quiet cluster rather than losing another march to healing.
- Don't leave all your marches waiting in the middle.`,
      bodyAr: `- لو لاعبين أقوى بيطردوك كل شوية، روح لتجمع هادي بدل ما تخسر مسيرة كمان في العلاج.
- متسيبش كل المسيرات مستنية النص.`,
    },
    { kind: "SOURCES", confidence: "COMMUNITY", body: goldSrc.en, bodyAr: goldSrc.ar, sourceUrls: goldSrc.urls },
  ],
};

/* ------------------------------------------------------ 07 Kill Event */

const keSrc = src([
  ["Flames of Conflict scoring", "نقاط Flames of Conflict", "https://lojwiki.com/events/flames-of-conflict/"],
  ["PvP test ratios", "نسب تجارب الـPvP", "https://guideloj.com/en/tips/fight/troop-guide-shieldbearer-bombardiers-shooters"],
  ["KE terminology", "مصطلحات KE", "https://jailofturan.com/en/guides/gameplay?rehber_ac=4"],
]);

const ke: GuideInput = {
  slug: "flames-of-conflict",
  aliases: "Kill Event, KE",
  summary: "Check server rules, scout a permitted target, and compare hospital cost with the next chest.",
  summaryAr: "راجع NAP 7 وأوامر القيادة قبل أي هجوم. لو مش هتلعب، رجّع مسيرات الجمع وراجع مدة الشيلد قبل ما تقفل.",
  sources: keSrc.urls,
  sections: [
    {
      kind: "SCORING",
      confidence: "REPORTED",
      sourceUrls: ["https://lojwiki.com/events/flames-of-conflict/"],
      body: `### What scores
The referenced points table rewards defeating another Warden's soldiers by tier. Confirm the values on your event panel. Do not count your own losses toward this example.

| Enemy tier | Points each | Points for 1,000 credited defeats |
|---|---:|---:|
| T1 or T2 | 3 | 3,000 |
| T3 | 6 | 6,000 |
| T4 | 9 | 9,000 |
| T5 | 12 | 12,000 |
| T6 | 15 | 15,000 |
| T7 | 21 | 21,000 |
| T8 | 27 | 27,000 |
| T9 | 33 | 33,000 |
| T10 | 39 | 39,000 |

> [example] **Example** — Need 54,000 more points? At 27 per T8 that takes 2,000 credited defeats. At 33 per T9 it takes 1,637 rounded up. One more tier is pointless if the target costs much more to fight. Verify one report against your actual score change.`,
      bodyAr: `### إيه اللي بيجيب نقاط
جدول النقاط في المصدر بيكافئ هزيمة جنود Warden تاني حسب الـtier. راجع القيم على لوحة الإيفنت عندك. ومتحسبش خسايرك انت في المثال ده.

| tier العدو | النقاط لكل جندي | النقاط لـ1,000 هزيمة محسوبة |
|---|---:|---:|
| T1 أو T2 | 3 | 3,000 |
| T3 | 6 | 6,000 |
| T4 | 9 | 9,000 |
| T5 | 12 | 12,000 |
| T6 | 15 | 15,000 |
| T7 | 21 | 21,000 |
| T8 | 27 | 27,000 |
| T9 | 33 | 33,000 |
| T10 | 39 | 39,000 |

> [example] **مثال** — محتاج 54,000 نقطة كمان؟ بـ27 لكل T8 محتاج 2,000 هزيمة محسوبة. وبـ33 لكل T9 محتاج 1,637 بعد التقريب لفوق. الـtier الأعلى ملوش لازمة لو الهدف بيكلفك أكتر بكتير في القتال. اتأكد من تقرير واحد قصاد التغيير الفعلي في نقاطك.`,
    },
    {
      kind: "STRATEGY",
      confidence: "COMMUNITY",
      sourceUrls: ["https://lojwiki.com/events/flames-of-conflict/", "https://jailofturan.com/en/guides/gameplay?rehber_ac=4"],
      body: `### Choose a route
- **Participating** — Scout only where allowed. Check reinforcements, troop tier, buffs, march return time and free hospital beds.
- **Sitting out** — Recall exposed marches, check protection duration and any action that cancels protection. Do not assume a shield covers troops outside the prison. Stop when the next fight risks overflowing your hospital.`,
      bodyAr: `### اختار طريقك
- **لو هتشارك** — استكشف بس في الأماكن المسموحة. راجع التعزيزات والـtier بتاع الجنود والبفات ووقت رجوع المسيرة والسراير الفاضية في المستشفى.
- **لو مش هتلعب** — رجّع المسيرات المكشوفة، وراجع مدة الحماية وأي حركة بتلغي الحماية. متفترضش إن الشيلد بيحمي الجنود اللي برة السجن. ووقّف لما المعركة الجاية تكون هتملا المستشفى زيادة.`,
    },
    {
      kind: "FORMATIONS",
      confidence: "COMMUNITY",
      sourceUrls: ["https://guideloj.com/en/tips/fight/troop-guide-shieldbearer-bombardiers-shooters"],
      body: `> [community] **Formation test** — For an ordinary mixed PvP march, 20/30/50 is a community starting test in Shield/Bomber/Shooter order. If the frontline disappears early, move some capacity into Shields and retest. A 40/30/30 defense is another test, not a guaranteed counter.`,
      bodyAr: `> [community] **تجربة التشكيلة** — لمسيرة PvP مختلطة عادية، 20/30/50 نسبة بداية للتجربة من المجتمع بترتيب دروع/قاذفون/رماة. لو الصف الأمامي اختفى بدري، انقل جزء من السعة للدروع وجرّب تاني. دفاع 40/30/30 تجربة تانية، مش رد مضمون.`,
    },
    {
      kind: "MISTAKES",
      confidence: "COMMUNITY",
      body: `- Never copy the zero-Shield Gorilla preset into PvP by default.
- Never infer permission from the power ranking.`,
      bodyAr: `- متنقلش تشكيلة الجوريلا اللي من غير دروع للـPvP كإعداد افتراضي.
- عمرك ما تستنتج إن الهجوم مسموح من ترتيب القوة.`,
    },
    {
      kind: "COORDINATION",
      confidence: "COMMUNITY",
      body: `- Check the [NAP 7 rules](/nap-7) and leadership orders before any attack.
- Check the current protected tags, farms, gathering rules and event exceptions with leadership.`,
      bodyAr: `- راجع [قواعد NAP 7](/nap-7) وأوامر القيادة قبل أي هجوم.
- راجع مع القيادة التاجات المحمية الحالية والفارمات وقواعد الجمع واستثناءات الإيفنت.`,
    },
    { kind: "SOURCES", confidence: "COMMUNITY", body: keSrc.en, bodyAr: keSrc.ar, sourceUrls: keSrc.urls },
  ],
};

/* -------------------------------------------------------------- 08 SVS */

const svsSrc = src([
  ["Five-day point guide", "دليل نقاط الخمس أيام", "https://lojstrats.com/svs-preparation"],
  ["Supreme Honor rules and recovery", "قواعد Supreme Honor والإحياء", "https://lojwiki.com/ar/events/supreme-honor/"],
  ["SVS overview", "نظرة عامة على SVS", "https://lojxlab.com/blog/lands-of-jail-svs-guide-server-vs-server-strategy-phases-how-to-win/"],
  ["Clash for Supremacy rules", "قواعد Clash for Supremacy", "https://lojwiki.com/events/clash-for-supremacy/"],
]);

const svs: GuideInput = {
  slug: "svs",
  aliases: "Supreme Honor",
  summary: "Keep separate reserves for each preparation day. In war, follow the server objective and keep a recovery plan.",
  summaryAr: "أهم فرق في التحضير إن يوم التدريب بيتحسب على الجنود اللي خلصت، ودقايق التسريع نفسها ممكن ما تجيبش نقاط. بعد الحرب اطلب مساعدة الإحياء قبل انتهاء المهلة.",
  sources: svsSrc.urls,
  sections: [
    {
      kind: "PREPARATION",
      confidence: "COMMUNITY",
      sourceUrls: ["https://lojstrats.com/svs-preparation"],
      body: `### Preparation
Check the current scoring action before spending. Skip items that your season has not unlocked.

[timeline]
| Day | Reserve | How to spend |
|---|---|---|
| 1 | Building and tech materials, Tomes, eligible speedups | Set bonuses before starting. Check Forticlad and Satellite only if available |
| 2 | Gathering marches, hero shards, spins and eligible speedups | Gather on the map. Resource packs do not count as field gathering. Test one return before recalling the rest |
| 3 | Stamina and module chests | Hunt fugitives, initiate eligible beast rallies and open listed chests. Joining may not satisfy a start-rally task |
| 4 | Training and promotion queues | Activate training capacity and speed bonuses before starting. Complete eligible batches in the window |
| 5 | Collection rating and remaining listed materials | Compare your next milestone against qualifying items. Some earlier tasks disappear |`,
      bodyAr: `### التحضير
راجع الحركة اللي بتجيب نقاط دلوقتي قبل ما تصرف. وسيب أي حاجة موسمك لسه مفتحهاش.

[timeline]
| اليوم | خزّن إيه | تصرف إزاي |
|---|---|---|
| 1 | خامات البناء والتكنولوجيا، الـTomes، التسريعات المؤهلة | شغّل البونصات قبل ما تبدأ. راجع Forticlad وSatellite بس لو متاحين |
| 2 | مسيرات الجمع، شظايا الأبطال، اللفات والتسريعات المؤهلة | اجمع من الخريطة. صناديق الموارد مش بتتحسب جمع من الأرض. جرّب رجوع مسيرة واحدة قبل ما تسحب الباقي |
| 3 | الـStamina وصناديق الـmodules | اصطاد الهاربين، ابدأ رالي الوحوش المؤهلة وافتح الصناديق المذكورة. الانضمام ممكن ميحققش مهمة «ابدأ رالي» |
| 4 | طوابير التدريب والترقية | شغّل سعة التدريب وبونصات السرعة قبل ما تبدأ. خلّص الدفعات المؤهلة جوه الفترة |
| 5 | تقييم المجموعة والخامات المذكورة الباقية | قارن الهدف الجاي بالحاجات المؤهلة. بعض المهام اللي قبل كده بتختفي |`,
    },
    {
      kind: "SCORING",
      confidence: "REPORTED",
      sourceUrls: ["https://lojstrats.com/svs-preparation", "https://lojwiki.com/ar/events/supreme-honor/"],
      body: `> [example] **Promotion math** — In the example table, a trained T9 is 135 points and a T8 is 105. Promoting 1,000 T8 to T9 earns 30,000 points. Training 1,000 new T9 earns 135,000. Compare points per minute in your queue before choosing.

> [rule] Speedup minutes themselves score on days 1, 2 and 5 in this version. Day 4 speedups can help finish troops without earning a separate minute bonus.

> [rule] War point eligibility in the referenced version requires a Warden's Office level difference of at most three. A level-28 office has a 25–31 range subject to server limits. For rallies check the leader's level and for reinforcements check the defended prison's level. This is about scoring, not target permission.`,
      bodyAr: `> [example] **حسبة الترقية** — في جدول المثال، الـT9 المتدرب بـ135 نقطة والـT8 بـ105. ترقية 1,000 T8 لـT9 بتجيب 30,000 نقطة. تدريب 1,000 T9 جداد بيجيب 135,000. قارن النقاط لكل دقيقة في الطابور بتاعك قبل ما تختار.

> [rule] دقايق التسريع نفسها بتجيب نقاط في الأيام 1 و2 و5 في النسخة دي. تسريعات اليوم 4 ممكن تساعدك تخلّص الجنود من غير ما تاخد بونص منفصل على الدقايق.

> [rule] عشان تاخد نقاط حرب في النسخة اللي في المصدر، لازم الفرق في مستوى الـWarden's Office ميزيدش عن 3. مكتب مستوى 28 مداه 25–31 حسب حدود السيرفر. في الراليات راجع مستوى القائد، وفي التعزيز راجع مستوى السجن اللي بتدافع عنه. ده عن احتساب النقاط، مش عن إذن الهجوم.`,
    },
    {
      kind: "STRATEGY",
      confidence: "COMMUNITY",
      sourceUrls: ["https://lojwiki.com/ar/events/supreme-honor/", "https://lojxlab.com/blog/lands-of-jail-svs-guide-server-vs-server-strategy-phases-how-to-win/"],
      body: `### Battle and recovery
1. Before crossing, confirm target server, rally leaders, turret teams, teleport reserves and the return plan. Nonparticipants should verify protection. Do not assume the local Kill Event rules apply.
2. If the war panel includes a cross-server Clash, use the occupation plan in Advanced tactics. Allocate fresh defenders before a rally arrives. Do not empty the center to chase individual points.
3. After war, check eligible losses immediately. The referenced recovery window is three days, with a base 35% revival and a ceiling of 95%. Request ally assistance, send help back and check any remaining gap before spending diamonds. Do not guarantee full revival or count losses outside the eligible phase.`,
      bodyAr: `### الحرب والتعافي
1. قبل ما تعدّي، اتأكد من السيرفر المستهدف وقادة الراليات وفرق الأبراج واحتياطي النقل وخطة الرجوع. اللي مش هيشارك يتأكد من الحماية بتاعته. متفترضش إن قواعد الـKill Event المحلية بتنطبق.
2. لو لوحة الحرب فيها Clash بين السيرفرات، استخدم خطة الاحتلال اللي في «تكتيكات متقدمة». جهّز مدافعين جداد قبل ما الرالي يوصل. متفضّيش الوسط عشان تجري ورا نقاط فردية.
3. بعد الحرب، راجع الخساير المؤهلة على طول. مهلة التعافي في المصدر 3 أيام، بإحياء أساسي 35% وحد أقصى 95%. اطلب مساعدة الحلفاء، ورجّع لهم المساعدة، وراجع أي فرق باقي قبل ما تصرف دايموند. متضمنش إحياء كامل ومتحسبش خساير برة المرحلة المؤهلة.`,
    },
    {
      kind: "ADVANCED",
      confidence: "REPORTED",
      sourceUrls: ["https://lojwiki.com/events/clash-for-supremacy/"],
      body: `### Clash for Supremacy · Supreme Prison occupation plan
Track the uninterrupted hold and the cumulative clock separately. This plan applies to the cross-server Clash on the war panel. Check whether your panel shows a local or a cross-server objective.

> [rule] The standard four-hour rule awards immediate victory after two continuous hours of occupation. Otherwise the longest accumulated occupation wins at the end. Check which alliance or side is credited on your panel.

- Assign one lead to the prison, one to turrets and one to track both timers. Keep replacement marches ready. Turret pressure grows with occupation time and holders receive combat bonuses inside the prison.
- After a successful capture, refresh the garrison and contest hostile turrets. In cross-server play, turret admins should check whether combat bonuses are shared with allied alliances on their server. Keep reporting cumulative time even after a reset of the continuous timer.

> [example] If the enemy is at 1h52 uninterrupted, there are eight minutes to break the hold. A rally requiring nine minutes to arrive is too late. Compare rally preparation and travel before committing.

> [tip] Record both the continuous and the total hold time. If the enemy is close to completing two hours, the priority is to break their hold before the clock runs out.

Source: [Clash for Supremacy rules](https://lojwiki.com/events/clash-for-supremacy/)`,
      bodyAr: `### Clash for Supremacy · خطة احتلال الـSupreme Prison
تابع وقت السيطرة المتواصل والعدّاد الإجمالي كل واحد لوحده. الخطة دي للـClash بين السيرفرات اللي على لوحة الحرب. راجع لو اللوحة عندك بتوضح هدف محلي ولا بين السيرفرات.

> [rule] قاعدة الأربع ساعات العادية بتدّي فوز فوري بعد ساعتين احتلال متواصل. غير كده، اللي عنده أطول احتلال متجمع بيكسب في الآخر. راجع على لوحتك أي تحالف أو جانب بيتحسب له.

- حدّدوا قائد للسجن، وقائد للأبراج، وحد يتابع العدّادين. خلّوا مسيرات بديلة جاهزة. ضغط الأبراج بيزيد مع وقت الاحتلال، واللي ماسكين السجن بياخدوا بونصات قتال جواه.
- بعد استيلاء ناجح، جدّدوا الحامية ونافسوا على أبراج العدو. في اللعب بين السيرفرات، مسؤولين الأبراج يراجعوا لو بونصات القتال بتتشارك مع التحالفات الحليفة على سيرفرهم. وكمّلوا تبليغ الوقت الإجمالي حتى بعد ما العدّاد المتواصل يتصفّر.

> [example] لو العدو عند 1h52 متواصل، يبقى قدامك 8 دقايق تكسر سيطرته. رالي محتاج 9 دقايق عشان يوصل يبقى متأخر. قارن وقت تجهيز الرالي والمشوار قبل ما تلتزم.

> [tip] سجّل وقت السيطرة المتواصل والإجمالي. لو الخصم قرب يكمّل ساعتين، الأولوية إنك تقطع سيطرته قبل ما العداد يخلص.

المصدر: [قواعد Clash for Supremacy](https://lojwiki.com/events/clash-for-supremacy/)`,
    },
    {
      kind: "MISTAKES",
      confidence: "COMMUNITY",
      body: `- On training day the score counts troops that finished. Speedup minutes themselves may not give points that day.
- After the war, request revival assistance before the window ends.`,
      bodyAr: `- أهم فرق في التحضير إن يوم التدريب بيتحسب على الجنود اللي خلصت، ودقايق التسريع نفسها ممكن ما تجيبش نقاط.
- بعد الحرب اطلب مساعدة الإحياء قبل انتهاء المهلة.`,
    },
    { kind: "SOURCES", confidence: "COMMUNITY", body: svsSrc.en, bodyAr: svsSrc.ar, sourceUrls: svsSrc.urls },
  ],
};

/* ----------------------------------------------------- 09 Alliance Duel */

const duelSrc = src([
  ["Golden Cup themes", "مواضيع Golden Cup", "https://lojwiki.com/events/alliance-golden-cup/"],
  ["Eligibility and registration", "الأهلية والتسجيل", "https://lojwiki.com/ar/events/alliance-golden-cup/"],
  ["Example day-six values", "قيم مثال اليوم السادس", "https://loj.dookee.ru/en/knowledge/alliance-duel/"],
]);

const duel: GuideInput = {
  slug: "alliance-duel",
  aliases: "Alliance Golden Cup",
  summary: "Save materials by theme, verify a small action and register combat teams while buffs are active.",
  summaryAr: "راجع موضوع اليوم قبل الصرف. جرّب وحدة واحدة وشوف عدّاد النقاط اتحرّك بكام. قبل تسجيل الفرق شغّل البفات، ولو زوّدت قوتك سجّل تاني قبل القفل.",
  sources: duelSrc.urls,
  sections: [
    {
      kind: "DESCRIPTION",
      confidence: "REPORTED",
      sourceUrls: ["https://lojwiki.com/ar/events/alliance-golden-cup/"],
      body: `### Matchmaking and daily play
> [rule] The referenced Golden Cup admits the top 20 alliances at matchmaking. Late arrivals may earn personal points only and miss final registration. Confirm eligibility before moving alliances. The themed duel and the final team clash are separate steps.`,
      bodyAr: `### المطابقة واللعب اليومي
> [rule] الـGolden Cup في المصدر بيدخّل أول 20 تحالف وقت المطابقة. اللي يدخل متأخر ممكن ياخد نقاط شخصية بس ويفوته التسجيل النهائي. اتأكد من الأهلية قبل ما تنقل تحالف. المبارزة بالمواضيع والمواجهة النهائية للفرق خطوتين منفصلين.`,
    },
    {
      kind: "PREPARATION",
      confidence: "COMMUNITY",
      sourceUrls: ["https://lojwiki.com/events/alliance-golden-cup/"],
      body: `[timeline]
| Theme | What to set aside | Decision when it opens |
|---|---|---|
| 1 · Prison Construction | Building materials, speedups, gathering | Check the counted unit. If construction speedups pay 40 per minute, one hour earns 2,400 |
| 2 · Hero Enhancement | Hero shards and relevant hero items | Check the required action and rarity. Use a small amount before committing to a full upgrade |
| 3 · Armor Upgrade | Power Armor modules and chests | Verify whether opening a chest or spending parts is scored. Do one separately and read the change |
| 4 · Equipment Enhancement | Eligible gear upgrades and parts | Identify the exact equipment category. Compare points for the next upgrade with your chest gap |
| 5 · Intelligence Gathering | Available intelligence missions | Check which rarities count and whether completion or collection triggers credit. Avoid losing refreshes to a full queue |
| 6 · Ultimate Test | Leftover eligible items | Recheck the mixed list and remaining time. Use the smallest qualifying spend that reaches the next useful chest |

These are saving suggestions. An item's presence in your inventory does not guarantee points that day.`,
      bodyAr: `[timeline]
| الموضوع | خزّن إيه | تقرر إيه لما يفتح |
|---|---|---|
| 1 · Prison Construction (بناء السجن) | خامات البناء، التسريعات، الجمع | راجع الوحدة اللي بتتحسب. لو تسريعات البناء بتدّي 40 لكل دقيقة، الساعة بتجيب 2,400 |
| 2 · Hero Enhancement (تطوير الأبطال) | شظايا الأبطال وحاجات الأبطال المرتبطة | راجع الحركة المطلوبة والندرة. استخدم كمية صغيرة قبل ما تلتزم بتطوير كامل |
| 3 · Armor Upgrade (تطوير الدروع) | modules وصناديق الـPower Armor | اتأكد هل فتح الصندوق ولا صرف القطع هو اللي بيتحسب. اعمل واحدة لوحدها واقرا التغيير |
| 4 · Equipment Enhancement (تطوير المعدات) | تطويرات وقطع المعدات المؤهلة | حدّد نوع المعدات بالظبط. قارن نقاط التطوير الجاي بالفرق اللي ناقصك للصندوق |
| 5 · Intelligence Gathering (جمع المعلومات) | مهام الاستخبارات المتاحة | راجع أي ندرة بتتحسب، وهل الإنهاء ولا الاستلام هو اللي بيدّي النقاط. متضيّعش التحديثات بسبب طابور مليان |
| 6 · Ultimate Test (الاختبار النهائي) | الحاجات المؤهلة اللي فاضلة | راجع القائمة المختلطة والوقت الباقي تاني. اصرف أقل كمية مؤهلة توصّلك للصندوق المفيد الجاي |

دي اقتراحات للتخزين. وجود الحاجة في مخزنك مش ضمان إنها هتجيب نقاط اليوم ده.`,
    },
    {
      kind: "SCORING",
      confidence: "REPORTED",
      sourceUrls: ["https://loj.dookee.ru/en/knowledge/alliance-duel/"],
      body: `> [example] In one published day-six configuration, 4 legendary hero shards at 4,500 each close an 18,000-point gap. If your panel differs, divide the remaining points by your displayed rate and round up.

> [tip] Try one unit and see how much the points counter moved before spending in bulk.`,
      bodyAr: `> [example] في إعداد منشور لليوم السادس، 4 شظايا أبطال أسطورية بـ4,500 للواحدة بيقفلوا فرق 18,000 نقطة. لو لوحتك مختلفة، اقسم النقاط الباقية على المعدل اللي ظاهر عندك وقرّب لفوق.

> [tip] جرّب وحدة واحدة وشوف عدّاد النقاط اتحرّك بكام قبل ما تصرف كتير.`,
    },
    {
      kind: "STRATEGY",
      confidence: "COMMUNITY",
      sourceUrls: ["https://lojwiki.com/ar/events/alliance-golden-cup/"],
      body: `### Final clash
Spend Duel Cards in the clash shop for bonuses that benefit registered teams. Prepare two squads or three when unlocked. Check temporary prison buffs, armor skills and duty bonuses before registering.

> [rule] Registration snapshots active effects. Re-register before lock if a better combination becomes available. Verify the final saved lineup.`,
      bodyAr: `### المواجهة النهائية
اصرف الـDuel Cards في متجر المواجهة على البونصات اللي بتفيد الفرق المسجلة. جهّز فريقين، أو 3 لما يتفتحوا. راجع بفات السجن المؤقتة ومهارات الدروع وبونصات المهام قبل التسجيل.

> [rule] التسجيل بياخد صورة من التأثيرات الشغالة وقتها. سجّل تاني قبل القفل لو فيه تركيبة أحسن بقت متاحة. اتأكد من التشكيلة النهائية المحفوظة.`,
    },
    {
      kind: "COORDINATION",
      confidence: "COMMUNITY",
      body: `- Agree with R4/R5 before spending a reserve intended for SVS.
- Remind teammates who have scored but have not registered.`,
      bodyAr: `- اتفق مع الـR4/R5 قبل ما تصرف احتياطي متخزّن للـSVS.
- فكّر زمايلك اللي جابوا نقاط ولسه متسجلوش.`,
    },
    { kind: "SOURCES", confidence: "COMMUNITY", body: duelSrc.en, bodyAr: duelSrc.ar, sourceUrls: duelSrc.urls },
  ],
};

export const GUIDES: GuideInput[] = [gorilla, cage, turmoil, crystal, brawl, gold, ke, svs, duel];
