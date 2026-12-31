import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { BannerHero } from "@/components/site/BannerHero";
import { Section } from "@/components/ui/Section";
import { GiftCodeCenter } from "@/components/site/GiftCodeCenter";
import { RedeemDialog } from "@/components/site/RedeemDialog";
import { Bi } from "@/components/site/LangScope";
import { formatDate } from "@/lib/format";
import { BANNERS, firstAsset, rewardArt } from "@/lib/images";
import { getGiftCodes, getSettings } from "@/lib/content";

export const metadata: Metadata = {
  title: "Gift Codes",
  description: "Lands of Jail gift codes grouped by how well they are sourced, with copy buttons and redeem help.",
};

export default async function GiftCodesPage() {
  const [{ codes, computedAt }, settings] = await Promise.all([getGiftCodes(), getSettings()]);
  const banner = firstAsset(BANNERS.giftCodes) ?? "/images/gift-codes-banner.webp";
  const reviewed = settings.codesReviewedOn ? formatDate(settings.codesReviewedOn) : null;
  const noticeEn = [settings.codesNoticeEn, reviewed && `Sources reviewed ${reviewed}.`].filter(Boolean).join(" ");
  const noticeAr = [settings.codesNoticeAr, reviewed && `اتراجعت المصادر ${reviewed}.`].filter(Boolean).join(" ");

  return (
    <>
      <BannerHero title="Gift Codes" titleAr="أكواد الهدايا" image={banner} position="80% 50%">
        {settings.redeemUrl && (
          <a href={settings.redeemUrl} target="_blank" rel="noopener noreferrer" className="press inline-flex h-11 items-center gap-2 rounded-[10px] bg-accent px-4 font-display text-[0.95rem] font-bold text-[#001314] shadow-[0_10px_30px_-12px_rgb(0_229_212/0.8)] hover:bg-accent-2 lg:h-12 lg:rounded-lg lg:px-5 lg:text-[1.05rem]">
            <Bi as="span" en="Redeem codes" ar="استرداد الأكواد" /> <ArrowUpRight className="size-[18px] rtl:-scale-x-100 lg:size-5" />
          </a>
        )}
        <RedeemDialog helpEn={settings.redeemHelpEn} helpAr={settings.redeemHelpAr} redeemUrl={settings.redeemUrl} verified={settings.redeemUrlVerified} />
      </BannerHero>
      <Section className="pt-1 pb-8 sm:pt-3">
        <GiftCodeCenter codes={codes} computedAt={computedAt.getTime()} art={rewardArt("diamonds")} notice={noticeEn ? { en: noticeEn, ar: noticeAr } : null} />
      </Section>
    </>
  );
}
