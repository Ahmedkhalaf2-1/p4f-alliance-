"use client";

import { useMemo } from "react";
import Link from "next/link";
import { BookOpen, CalendarPlus, ChevronDown, Clock, Download, Globe2, Server, TriangleAlert } from "lucide-react";
import { Panel } from "@/components/ui/Panel";
import { Badge } from "@/components/ui/Badge";
import { EmptyState } from "@/components/ui/EmptyState";
import { cn } from "@/components/ui/cn";
import { Countdown } from "./Countdown";
import { useNow } from "@/hooks/useNow";
import { describeRecurrence, expandOccurrences, parseHHMM, serverDay, serverInstant, weekdayOfDay, WEEKDAYS, type Occurrence, type ScheduleEvent } from "@/lib/schedule";
import { buildIcs, cycleRrule, weeklyRrule, type IcsEvent } from "@/lib/ics";
import { formatAtOffset, formatOffset } from "@/lib/time";

const DAY = 86_400_000;
const fmtLocal = (d: Date | number, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat(undefined, o).format(d);

function download(name: string, ics: string) {
  const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function googleLink(o: Occurrence) {
  const st = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const end = o.end ?? new Date(o.start.getTime() + 30 * 60_000);
  const p = new URLSearchParams({ action: "TEMPLATE", text: o.title, dates: `${st(o.start)}/${st(end)}`, details: o.description ?? "" });
  return `https://calendar.google.com/calendar/render?${p}`;
}

function seriesIcs(e: ScheduleEvent, offset: number | null, first: Occurrence | undefined): IcsEvent | null {
  if (e.recurrence === "ONCE") return e.startsAt ? { uid: `${e.id}@p4f`, title: e.title, description: e.description ?? undefined, start: e.startsAt, end: e.endsAt } : null;
  const minutes = parseHHMM(e.startTime);
  if (offset == null || minutes == null || !first) return null;
  const rrule = e.recurrence === "WEEKLY" ? weeklyRrule(e.weekdays, minutes, offset) : e.intervalDays ? cycleRrule(e.intervalDays) : undefined;
  return { uid: `${e.id}-series@p4f`, title: e.title, description: e.description ?? undefined, start: first.start, end: first.end, rrule };
}

export function EventCalendar({ events, offset }: { events: ScheduleEvent[]; offset: number | null }) {
  const live = useNow(1000);
  if (live == null) return <CalendarSkeleton />;
  return <CalendarBody events={events} offset={offset} now={live} />;
}

function CalendarBody({ events, offset, now }: { events: ScheduleEvent[]; offset: number | null; now: number }) {
  const live = now;
  // Re-expand once a minute, not every second.
  const minute = Math.floor(now / 60_000);
  const { upcoming, week, weekStart } = useMemo(() => {
    const t = minute * 60_000;
    const from = new Date(t);
    const upcoming = expandOccurrences(events, offset, from, new Date(t + 30 * DAY));
    // Server-time week (Mon–Sun) containing today.
    const today = serverDay(from, offset ?? 0);
    const weekStart = today - ((weekdayOfDay(today) + 6) % 7);
    const start = serverInstant(weekStart, 0, offset ?? 0);
    const week = expandOccurrences(events, offset, start, new Date(start.getTime() + 7 * DAY));
    return { upcoming, week, weekStart };
  }, [events, offset, minute]);

  const next = upcoming[0];
  const recurring = events.filter((e) => e.recurrence !== "ONCE");
  const off = offset ?? 0;

  return (
    <div className="space-y-6 lg:space-y-10">
      {/* Clocks + next event */}
      <div className="grid gap-3 lg:grid-cols-[1fr_1.3fr] lg:gap-5">
        <Panel className="grid grid-cols-2 gap-3 p-4 lg:grid-cols-1 lg:gap-5 lg:p-6">
          <Clock2
            icon={<Server className="size-4" />}
            label={offset == null ? "Server time" : `Server time · ${formatOffset(offset)}`}
            time={offset == null || live == null ? null : formatAtOffset(now, offset, { hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" })}
            date={offset == null || live == null ? null : formatAtOffset(now, offset, { weekday: "long", day: "numeric", month: "short" })}
            empty={offset == null ? "Not configured" : undefined}
          />
          <Clock2
            icon={<Globe2 className="size-4" />}
            label="Your local time"
            time={live == null ? null : fmtLocal(now, { hour: "2-digit", minute: "2-digit", second: "2-digit", hourCycle: "h23" })}
            date={live == null ? null : fmtLocal(now, { weekday: "long", day: "numeric", month: "short" })}
          />
        </Panel>
        {/* With no schedule at all, phones show one empty state below instead of two. */}
        <Panel className={cn("relative overflow-hidden p-4 sm:p-8 lg:p-6 xl:p-8", !events.length && "max-lg:hidden")}>
          <div aria-hidden className="absolute inset-x-0 top-0 h-1 bg-accent" />
          <p className="font-display font-semibold mb-4 flex items-center gap-2 text-xs text-accent">
            <Clock className="size-4" /> Next event
          </p>
          {next ? (
            <>
              {next.category && <Badge tone="gold" className="mb-3">{next.category}</Badge>}
              <h2 className="esports text-4xl text-white">{next.title}</h2>
              <Times o={next} offset={offset} />
              <Countdown className="mt-5" target={next.start.toISOString()} endsAt={next.end?.toISOString() ?? null} />
            </>
          ) : (
            <EmptyState compact title="Nothing scheduled" message={events.length ? "No occurrences in the next 30 days." : "Leadership hasn't set up the event schedule yet."} />
          )}
        </Panel>
      </div>

      {offset == null && recurring.length > 0 && (
        <div role="note" className="rounded-lg flex gap-3 bg-gold/[0.06] p-4 text-sm text-muted ring-1 ring-inset ring-gold/30">
          <TriangleAlert className="mt-0.5 size-5 shrink-0 text-gold" />
          The server&apos;s time zone hasn&apos;t been set, so recurring events can&apos;t be converted to your local time yet. They are listed below in server time.
        </div>
      )}

      {/* Weekly schedule */}
      {(week.length > 0 || recurring.length > 0) && (
        <section aria-labelledby="week-h">
          <h2 id="week-h" className="mb-4 font-display text-2xl font-extrabold text-white sm:text-3xl">
            This week <span className="font-display font-semibold align-middle text-xs text-dim">server days</span>
          </h2>
          <div className="grid gap-2 sm:grid-cols-7">
            {Array.from({ length: 7 }, (_, i) => {
              const day = weekStart + i;
              const items = week.filter((o) => serverDay(o.start, off) === day);
              const isToday = day === serverDay(new Date(now), off);
              return (
                <div key={day} className={cn("min-h-24 rounded-xl border border-metal bg-surface p-3", isToday && "ring-1 ring-accent/50")}>
                  <p className={cn("font-display font-semibold mb-2 text-sm", isToday ? "text-accent" : "text-dim")}>
                    {WEEKDAYS[weekdayOfDay(day)]} {offset != null && formatAtOffset(serverInstant(day, 0, off), off, { day: "numeric", month: "short" })}
                  </p>
                  <ul className="space-y-1.5">
                    {items.map((o) => (
                      <li key={o.key} className="text-xs leading-snug">
                        <span className="font-semibold text-text">{o.title}</span>
                        <span className="block text-dim">{formatAtOffset(o.start, off, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" })} ST</span>
                      </li>
                    ))}
                    {offset == null &&
                      recurring
                        .filter((e) => e.recurrence === "WEEKLY" && e.weekdays.includes(weekdayOfDay(day)))
                        .map((e) => (
                          <li key={e.id} className="text-xs leading-snug">
                            <span className="font-semibold text-text">{e.title}</span>
                            <span className="block text-dim">{e.startTime} ST</span>
                          </li>
                        ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {!events.length && (
        <div className="lg:hidden">
          <EmptyState compact title="No events scheduled" message="The schedule will appear here once leadership configures it for our server." />
        </div>
      )}

      {/* Upcoming */}
      <section aria-labelledby="up-h" className={cn(!events.length && "max-lg:hidden")}>
        <h2 id="up-h" className="mb-3 font-display text-[1.4rem] font-extrabold text-white sm:text-3xl lg:mb-4">
          Upcoming <span className="font-display font-semibold align-middle text-xs text-dim">next 30 days</span>
        </h2>
        {upcoming.length ? (
          <ul className="space-y-2">
            {upcoming.slice(0, 40).map((o) => {
              const e = events.find((x) => x.id === o.eventId)!;
              const live = now >= o.start.getTime() && (o.end ? now < o.end.getTime() : false);
              return (
                <li key={o.key}>
                  <details className="group rounded-xl border border-metal bg-surface">
                    <summary className="flex cursor-pointer list-none items-center gap-4 p-4 [&::-webkit-details-marker]:hidden">
                      <div className="w-16 shrink-0 text-center">
                        <p className="text-xs font-semibold text-dim">{fmtLocal(o.start, { weekday: "short" })}</p>
                        <p className="font-display text-2xl leading-none font-bold text-text">{fmtLocal(o.start, { day: "numeric" })}</p>
                        <p className="text-xs font-semibold text-dim">{fmtLocal(o.start, { month: "short" })}</p>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="flex flex-wrap items-center gap-2 font-display text-lg font-bold text-text">
                          {o.title} {live && <Badge tone="ok">Live</Badge>}
                        </p>
                        <p className="text-xs text-dim">
                          {fmtLocal(o.start, { hour: "2-digit", minute: "2-digit" })} your time
                          {offset != null && ` · ${formatAtOffset(o.start, offset, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" })} server`}
                        </p>
                      </div>
                      <ChevronDown className="size-5 shrink-0 text-dim transition-transform group-open:rotate-180" />
                    </summary>
                    <div className="space-y-3 border-t border-metal p-4 text-sm text-muted">
                      {o.description && <p className="whitespace-pre-line">{o.description}</p>}
                      <p className="text-xs text-dim">{describeRecurrence(e)} (server time)</p>
                      {e.notes && <p className="text-xs text-dim">{e.notes}</p>}
                      <div className="flex flex-wrap gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => download(`${o.title.replace(/\W+/g, "-")}.ics`, buildIcs([{ uid: `${o.key}@p4f`, title: o.title, description: o.description ?? undefined, start: o.start, end: o.end }]))}
                          className="font-display font-semibold rounded-lg inline-flex h-9 items-center gap-2 bg-metal px-3 text-sm text-text hover:bg-metal-2 hover:text-accent"
                        >
                          <Download className="size-3.5" /> This date (.ics)
                        </button>
                        {e.recurrence !== "ONCE" && (
                          <button
                            type="button"
                            onClick={() => {
                              const s = seriesIcs(e, offset, upcoming.find((x) => x.eventId === e.id));
                              if (s) download(`${e.title.replace(/\W+/g, "-")}-series.ics`, buildIcs([s]));
                            }}
                            className="font-display font-semibold rounded-lg inline-flex h-9 items-center gap-2 bg-metal px-3 text-sm text-text hover:bg-metal-2 hover:text-accent"
                          >
                            <CalendarPlus className="size-3.5" /> Whole series (.ics)
                          </button>
                        )}
                        <a href={googleLink(o)} target="_blank" rel="noopener noreferrer" className="font-display font-semibold rounded-lg inline-flex h-9 items-center gap-2 bg-metal px-3 text-sm text-text hover:bg-metal-2 hover:text-accent">
                          <CalendarPlus className="size-3.5" /> Google Calendar
                        </a>
                        {o.guideSlug && (
                          <Link href={`/event-guides/${o.guideSlug}`} className="font-display font-semibold rounded-lg inline-flex h-9 items-center gap-2 bg-accent/12 px-3 text-sm text-accent hover:bg-accent/20">
                            <BookOpen className="size-3.5" /> Guide
                          </Link>
                        )}
                      </div>
                    </div>
                  </details>
                </li>
              );
            })}
          </ul>
        ) : (
          <EmptyState compact title="No upcoming events" message={events.length ? "Nothing in the next 30 days." : "The schedule will appear here once leadership configures it for our server."} />
        )}
      </section>
    </div>
  );
}

function Clock2({ icon, label, time, date, empty }: { icon: React.ReactNode; label: string; time: string | null; date: string | null; empty?: string }) {
  return (
    <div>
      <p className="font-display font-semibold mb-1 flex items-center gap-1.5 text-[0.7rem] text-muted lg:gap-2 lg:text-xs">
        {icon} {label}
      </p>
      <p className={cn("font-display font-bold text-text tabular-nums lg:text-5xl lg:leading-none", empty ? "text-[1.15rem] leading-tight sm:text-3xl" : "text-[1.7rem] min-[400px]:text-[2rem] sm:text-5xl")}>{empty ?? time ?? "--:--:--"}</p>
      <p className="text-[0.7rem] text-dim lg:text-xs">{empty ? "Set by leadership in the admin panel" : (date ?? "\u00a0")}</p>
    </div>
  );
}

function Times({ o, offset }: { o: Occurrence; offset: number | null }) {
  return (
    <p className="font-display font-semibold mt-2 text-xs text-dim">
      {fmtLocal(o.start, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} your time
      {offset != null && ` · ${formatAtOffset(o.start, offset, { hour: "2-digit", minute: "2-digit", hourCycle: "h23" })} server`}
    </p>
  );
}

function CalendarSkeleton() {
  return (
    <div className="animate-pulse space-y-6" aria-busy="true" aria-label="Loading schedule">
      <div className="grid gap-5 lg:grid-cols-[1fr_1.3fr]">
        <div className="h-56 bg-surface" />
        <div className="h-56 bg-surface" />
      </div>
      <div className="h-24 bg-surface" />
    </div>
  );
}
