import type { Metadata } from "next";
import { BookOpen, CalendarDays } from "lucide-react";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/ui/Section";
import { EmptyState } from "@/components/ui/EmptyState";
import { ButtonLink } from "@/components/ui/Button";
import { EventsBrowser } from "@/components/site/EventsBrowser";
import { getGuides } from "@/lib/content";

export const metadata: Metadata = { title: "Event Guides", description: "Bilingual (English / Arabic) guides for Lands of Jail events, with sources." };

export default async function EventGuidesPage() {
  const guides = await getGuides();
  return (
    <>
      <PageHeader title="Event guides" titleAr="أدلة الإيفنتات" description="How to approach each event, in English and Arabic, with a source for every guide." descriptionAr="إزاي تلعب كل إيفنت، بالإنجليزي والعربي، ومع مصدر لكل دليل." image="/images/events-banner.webp" showcase imagePosition="60% 30%" heightClass="min-h-[150px] sm:min-h-[240px] lg:min-h-[360px]">
        <ButtonLink href="/calendar" variant="outline" icon={<CalendarDays className="size-4" />} className="max-lg:hidden">
          Event calendar
        </ButtonLink>
      </PageHeader>
      <Section className="pt-3 sm:pt-7">
        {guides.length ? (
          <EventsBrowser guides={guides.map((g) => ({ id: g.id, slug: g.slug, title: g.title, titleAr: g.titleAr, image: g.image, summary: g.summary, summaryAr: g.summaryAr }))} />
        ) : (
          <EmptyState icon={<BookOpen className="size-5" />} title="Guides coming soon" message="Event guides are published here by leadership." />
        )}
      </Section>
    </>
  );
}
