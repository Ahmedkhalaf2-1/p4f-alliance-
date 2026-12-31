import { SiteHeader } from "@/components/site/SiteHeader";
import { SiteFooter } from "@/components/site/SiteFooter";
import { MobileNav } from "@/components/site/MobileNav";
import { Logo } from "@/components/site/Logo";
import { LangScope } from "@/components/site/LangScope";
import { getGallery, getGuides, getScheduleEvents, getSettings } from "@/lib/content";
import { slot } from "@/lib/images";

export default async function SiteLayout({ children }: LayoutProps<"/">) {
  const [settings, guides, gallery, schedule] = await Promise.all([getSettings(), getGuides(), getGallery(), getScheduleEvents()]);
  const logo = <Logo tag={settings.allianceTag} logoUrl={settings.logoUrl} className="size-full" />;
  // Optional destinations without content stay reachable by URL (and from the desktop menu) but are left out of the mobile More sheet.
  const hidden = [!gallery.length && "/gallery", !schedule.length && "/calendar"].filter((x): x is string => !!x);
  return (
    <LangScope className="flex min-h-dvh flex-col pb-(--nav-h)">
      <a href="#main" className="sr-only z-[60] rounded-lg bg-accent px-4 py-2 font-bold text-[#001314] focus:not-sr-only focus:fixed focus:top-4 focus:left-4">
        Skip to content
      </a>
      <SiteHeader tag={settings.allianceTag} discordUrl={settings.discordUrl} telegramUrl={settings.telegramUrl} logo={logo} />
      <main id="main" className="flex-1">
        {children}
      </main>
      <SiteFooter settings={settings} logo={logo} guides={guides.map((g) => ({ slug: g.slug, title: g.title, titleAr: g.titleAr }))} background={slot("footer")} />
      <MobileNav hidden={hidden} discordUrl={settings.discordUrl} telegramUrl={settings.telegramUrl} />
    </LangScope>
  );
}
