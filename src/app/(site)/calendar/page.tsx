import type { Metadata } from "next";
import { PageHeader } from "@/components/site/PageHeader";
import { Section } from "@/components/ui/Section";
import { EventCalendar } from "@/components/site/EventCalendar";
import { getScheduleEvents, getSettings } from "@/lib/content";

export const metadata: Metadata = { title: "Event Calendar", description: "P4F's event schedule in server time and your local time, with countdowns and calendar export." };

export default async function CalendarPage() {
  const [events, settings] = await Promise.all([getScheduleEvents(), getSettings()]);
  return (
    <>
      <PageHeader
        kicker="Operations"
        title="Event Calendar"
        titleAr="تقويم الإيفنتات"
        description="Our server's schedule, converted to your local time. Event times differ between servers, so this calendar is configured for P4F's server only."
      />
      <Section>
        <EventCalendar events={events} offset={settings.serverUtcOffsetMinutes} />
      </Section>
    </>
  );
}
