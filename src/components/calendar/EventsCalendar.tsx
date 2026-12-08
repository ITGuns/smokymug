"use client";

import { ChevronDown, ChevronLeft, ChevronRight, X } from "lucide-react";
import Link from "next/link";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { SiteEvent } from "@/db/schema";
import { cn } from "@/lib/cn";
import type { KindOption } from "@/lib/event-kinds";
import { ClosedIcon, MarkerIcon } from "./EventKindIcon";
import { closedNote, type CalendarClosure } from "@/lib/calendar-closures";
import { calendarLegend, eventMarker, markerText } from "@/lib/event-icons";
import { longDate, parseDate, time12 } from "@/lib/format";
import { monthGridCells, type MonthRef } from "@/lib/month-grid";
import { NewTabCue } from "@/components/ui/NewTabCue";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const ease = [0.16, 1, 0.3, 1] as const;

function timeRange(e: SiteEvent): string | null {
  if (!e.startTime) return null;
  return e.endTime ? `${time12(e.startTime)} – ${time12(e.endTime)}` : time12(e.startTime);
}

/** "2026-11-14" → "Nov 14" for the list's date chip */
function monthDay(ymd: string): string {
  return parseDate(ymd).toLocaleDateString("en-US", { month: "short", day: "numeric" });
}

type ListRow = { closure: CalendarClosure } | { event: SiteEvent };

/** NW01: month grid (hover highlights the day square; clicking a day with
 *  events pops details out OVER the calendar, X to exit) beside a "List by
 *  date" panel whose rows drop open. On phones the list stacks on top.
 *  B6: every event shows an icon, with a legend (an untyped one shows a star, "Other").
 *  F10: closed dates from Admin, Hours show as closed days in both views.
 *  19 Nov 2026 (Pol: icons match the activity): an event's own icon from Admin wins
 *  over its type's; eventMarker in event-icons.ts holds the order for every view. */
export function EventsCalendar({
  month,
  label,
  prevMonth,
  nextMonth,
  today,
  events,
  kinds = {},
  icons = {},
  types,
  closures = [],
}: {
  month: MonthRef;
  label: string;
  prevMonth: string;
  nextMonth: string;
  today: string;
  events: SiteEvent[];
  kinds?: Record<number, string>;
  /** Event id to its own icon name, set in Admin (19 Nov 2026). */
  icons?: Record<number, string>;
  /** F11: the types from Admin, Calendar, in order; they fill the legend. */
  types: KindOption[];
  closures?: CalendarClosure[];
}) {
  const labelOf = useMemo(() => new Map(types.map((t) => [t.key, t.label])), [types]);
  // One marker per event for the grid, the list, the pop-out and the legend. markerText
  // keeps the icon and drops the words when the type repeats the title (Trivia once).
  const markerOf = (e: SiteEvent) => eventMarker(e.title, icons[e.id], kinds[e.id], labelOf.get(kinds[e.id] ?? ""));
  const legend = calendarLegend(events.map(markerOf), closures.length > 0);
  const [openDate, setOpenDate] = useState<string | null>(null);
  const [expanded, setExpanded] = useState<number | null>(null);
  /** NW01 sketch note: hovering a "List by date" row lights that day's square. */
  const [hoveredDate, setHoveredDate] = useState<string | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  /** The day button that opened the pop-out, so closing can hand focus back. */
  const triggerRef = useRef<HTMLButtonElement | null>(null);

  const cells = useMemo(() => monthGridCells(month), [month]);
  const byDate = useMemo(() => {
    const map = new Map<string, SiteEvent[]>();
    for (const e of events) {
      const list = map.get(e.date) ?? [];
      list.push(e);
      map.set(e.date, list);
    }
    return map;
  }, [events]);
  const closedOn = useMemo(() => new Map(closures.map((c) => [c.date, c])), [closures]);
  /** Both lists arrive sorted by date; a closure leads its day. */
  const rows = useMemo(() => {
    const out: ListRow[] = [];
    let i = 0;
    for (const e of events) {
      while (i < closures.length && closures[i].date <= e.date) out.push({ closure: closures[i++] });
      out.push({ event: e });
    }
    while (i < closures.length) out.push({ closure: closures[i++] });
    return out;
  }, [events, closures]);

  useEffect(() => {
    setOpenDate(null);
    setExpanded(null);
    setHoveredDate(null);
  }, [month.year, month.month]);

  const closePopout = useCallback(() => {
    setOpenDate(null);
    const t = triggerRef.current;
    // Next frame: the grid is still inert until this close commits, and an
    // inert button refuses focus (NW01 "x to exit" must hand focus back)
    requestAnimationFrame(() => {
      if (t?.isConnected) t.focus();
    });
  }, []);

  useEffect(() => {
    if (!openDate) return;
    requestAnimationFrame(() => closeRef.current?.focus());
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && closePopout();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openDate, closePopout]);

  const openEvents = openDate ? (byDate.get(openDate) ?? []) : [];
  const openClosure = openDate ? closedOn.get(openDate) : undefined;

  return (
    <div>
      {/* Month switcher drives both the grid and the list */}
      <div className="flex items-center justify-between gap-4">
        <h2 className="font-display text-3xl font-semibold text-ember-600 lg:text-4xl">{label}</h2>
        <div className="flex items-center gap-2">
          <Link
            href={`/calendar?month=${prevMonth}`}
            scroll={false}
            aria-label="Previous month"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-charcoal-900/15 text-charcoal-700 transition hover:border-ember-500 hover:text-ember-600"
          >
            <ChevronLeft aria-hidden className="h-4 w-4" />
          </Link>
          <Link
            href={`/calendar?month=${nextMonth}`}
            scroll={false}
            aria-label="Next month"
            className="flex h-11 w-11 items-center justify-center rounded-full border border-charcoal-900/15 text-charcoal-700 transition hover:border-ember-500 hover:text-ember-600"
          >
            <ChevronRight aria-hidden className="h-4 w-4" />
          </Link>
        </div>
      </div>

      {/* Phone stack (NW01 note): list on top, calendar below. Desktop: grid left, list right. */}
      <div className="mt-8 flex flex-col gap-10 lg:grid lg:grid-cols-12 lg:items-start lg:gap-12">
        <section aria-label="List by date" className="lg:order-2 lg:col-span-5">
          <p className="eyebrow text-teal-600">List by date</p>
          {rows.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-charcoal-900/15 p-8 text-[15px] text-charcoal-500">
              Nothing on the calendar for {label} yet. Check back soon, or follow us on Instagram for pop-ups and specials.
            </div>
          ) : (
            <ul className="mt-5 divide-y divide-charcoal-900/8">
              {rows.map((row) => {
                if ("closure" in row) {
                  const c = row.closure;
                  return (
                    <li
                      key={`closed-${c.date}`}
                      className="py-4 first:pt-0"
                      onMouseEnter={() => setHoveredDate(c.date)}
                      onMouseLeave={() => setHoveredDate(null)}
                    >
                      <div className="flex items-baseline gap-4">
                        <span className="w-16 shrink-0 font-label text-[13px] tracking-[0.14em] text-teal-600">{monthDay(c.date)}</span>
                        <span className="flex-1">
                          <span className="block font-display text-[1.15rem] font-semibold leading-tight text-charcoal-900">{c.label}</span>
                          <span className="mt-0.5 inline-flex items-center gap-1 text-[13px] text-charcoal-500">
                            <ClosedIcon />
                            {closedNote(c)}
                          </span>
                        </span>
                      </div>
                    </li>
                  );
                }
                const e = row.event;
                const open = expanded === e.id;
                const range = timeRange(e);
                const marker = markerOf(e);
                return (
                  // Handlers on the <li> so the expanded panel and its link keep the highlight
                  <li
                    key={e.id}
                    className="py-4 first:pt-0"
                    onMouseEnter={() => setHoveredDate(e.date)}
                    onMouseLeave={() => setHoveredDate(null)}
                    onFocus={() => setHoveredDate(e.date)}
                    onBlur={() => setHoveredDate(null)}
                  >
                    <button
                      type="button"
                      aria-expanded={open}
                      onClick={() => setExpanded(open ? null : e.id)}
                      className="group flex w-full items-baseline gap-4 text-left"
                    >
                      <span className="w-16 shrink-0 font-label text-[13px] tracking-[0.14em] text-teal-600">{monthDay(e.date)}</span>
                      <span className="flex-1">
                        <span className="block font-display text-[1.15rem] font-semibold leading-tight text-charcoal-900 transition-colors group-hover:text-ember-600">
                          {e.title}
                        </span>
                        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[13px] text-charcoal-500">
                          {range}
                          <span className={cn("inline-flex items-center gap-1", marker.source === "closed" ? "text-charcoal-500" : "text-ember-600")}>
                            <MarkerIcon icon={marker.icon} />
                            {markerText(marker, e.title)}
                          </span>
                        </span>
                      </span>
                      <ChevronDown aria-hidden className={cn("h-4 w-4 shrink-0 self-center text-charcoal-500 transition-transform", open && "rotate-180")} />
                    </button>
                    <AnimatePresence initial={false}>
                      {open && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.3, ease }}
                          className="overflow-hidden"
                        >
                          <div className="pl-20 pt-2">
                            <p className="text-[13px] text-charcoal-500">{longDate(e.date, { weekday: true, year: true })}</p>
                            {e.description && <p className="mt-1.5 text-[14.5px] leading-relaxed text-charcoal-700">{e.description}</p>}
                            {e.linkUrl && (
                              <a
                                href={e.linkUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-2 inline-block text-[13px] font-semibold text-ember-600 hover:underline"
                              >
                                {e.linkLabel ?? "Details"} ↗
                                <NewTabCue />
                              </a>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <div className="relative lg:order-1 lg:col-span-7">
          {/* Plain markup, not an ARIA grid: each day with events is a labelled
              button, which reads better than grid/gridcell semantics here.
              While the pop-out covers the grid, the grid goes inert so Tab
              can't land on the buttons underneath. */}
          <div role="group" aria-label={`${label} calendar`} inert={openDate ? true : undefined}>
            <div className="grid grid-cols-7 gap-1.5">
              {WEEKDAYS.map((d) => (
                <span key={d} className="pb-2 text-center font-label text-[12px] tracking-[0.18em] text-charcoal-500">
                  {d}
                </span>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {cells.map((cell) => {
                const dayEvents = cell.inMonth ? (byDate.get(cell.date) ?? []) : [];
                const closure = cell.inMonth ? closedOn.get(cell.date) : undefined;
                const has = dayEvents.length > 0 || closure !== undefined;
                const says = [
                  ...(closure ? [closure.label === "Closed" ? "closed" : `closed, ${closure.label}`] : []),
                  ...(dayEvents.length > 0 ? [`${dayEvents.length} ${dayEvents.length === 1 ? "event" : "events"}`] : []),
                ];
                const isToday = cell.date === today;
                // NW01: the hovered/focused list row lights its day square
                const lit = cell.inMonth && hoveredDate === cell.date;
                // Row 14 (Dan, 9 Nov): in-month date numbers in teal; event copy stays ink
                const dayNum = cn("font-semibold", cell.inMonth && "text-teal-600");
                const base = cn(
                  "relative flex aspect-square flex-col items-start justify-between rounded-xl border p-2 text-[14px] sm:p-2.5",
                  !cell.inMonth
                    ? // 85%: the neighbouring months' day numbers stay quieter than the teal ones but clear 4.5:1
                      // on cream (40% was 1.9:1; axe failed it in CI the first month that began mid-week, Dec 2026).
                      "border-transparent text-charcoal-500/85"
                    : lit
                      ? "border-ember-500/50 bg-ember-600/10 text-charcoal-900"
                      : "border-charcoal-900/8 bg-cream-50 text-charcoal-900",
                  // Rows 13/14 (9 Nov): date numbers turned teal, so today's ring is ember
                  isToday && "ring-1 ring-inset ring-ember-500/80",
                );
                if (!has)
                  return (
                    <div key={cell.date} className={base}>
                      <span className={dayNum}>{cell.day}</span>
                    </div>
                  );
                return (
                  <button
                    key={cell.date}
                    type="button"
                    onClick={(e) => {
                      triggerRef.current = e.currentTarget;
                      setOpenDate(cell.date);
                    }}
                    aria-label={`${longDate(cell.date, { weekday: true })}: ${says.join(", ")}`}
                    className={cn(base, "transition-colors hover:border-ember-500/50 hover:bg-ember-600/10")}
                  >
                    <span className={dayNum}>{cell.day}</span>
                    {/* B6: every event shows its icon (19 Nov, Pol: no dots, and the icon matches the activity); 16px phones, 20px from sm */}
                    <span aria-hidden className="flex flex-wrap items-center gap-1 text-ember-600">
                      {closure && <ClosedIcon size="h-4 w-4 sm:h-5 sm:w-5" className="text-charcoal-500" />}
                      {dayEvents.slice(0, 3).map((e) => {
                        const m = markerOf(e);
                        return (
                          <MarkerIcon
                            key={e.id}
                            icon={m.icon}
                            size="h-4 w-4 sm:h-5 sm:w-5"
                            className={m.source === "closed" ? "text-charcoal-500" : undefined}
                          />
                        );
                      })}
                    </span>
                  </button>
                );
              })}
            </div>
            {/* B6 legend (board L6: "Icon design legend"). 19 Nov: only the icons this month draws */}
            {legend.length > 0 && (
              <ul aria-label="Icon key" className="mt-5 flex flex-wrap gap-x-5 gap-y-2 text-[13px] text-charcoal-700">
                {legend.map((m, i) => (
                  <li key={`${i}-${m.label}`} className="inline-flex items-center gap-1.5">
                    <MarkerIcon icon={m.icon} className={m.source === "closed" ? "text-charcoal-500" : "text-ember-600"} />
                    {m.label}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* NW01: clicking a day pops details out to cover the calendar; X exits */}
          <AnimatePresence>
            {openDate && (
              <motion.div
                role="dialog"
                aria-label={`Events on ${longDate(openDate, { weekday: true, year: true })}`}
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                transition={{ duration: 0.25, ease }}
                className="absolute inset-0 z-10 overflow-y-auto rounded-2xl bg-charcoal-900 p-6 text-cream-50 shadow-lift sm:p-8"
              >
                <div className="flex items-start justify-between gap-4">
                  <p className="eyebrow text-teal-300">{longDate(openDate, { weekday: true, year: true })}</p>
                  <button
                    ref={closeRef}
                    type="button"
                    aria-label="Back to calendar view"
                    onClick={closePopout}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-cream-50/20 text-cream-50 transition hover:border-ember-300 hover:text-ember-300"
                  >
                    <X aria-hidden className="h-4 w-4" />
                  </button>
                </div>
                <ul className="mt-5 space-y-6">
                  {openClosure && (
                    <li>
                      <h3 className="font-display text-2xl font-semibold leading-tight">{openClosure.label}</h3>
                      <p className="mt-1.5 inline-flex items-center gap-1.5 text-[13px] font-semibold text-cream-100/85">
                        <ClosedIcon />
                        {closedNote(openClosure)}
                      </p>
                    </li>
                  )}
                  {openEvents.map((e) => {
                    const range = timeRange(e);
                    const marker = markerOf(e);
                    return (
                      <li key={e.id}>
                        <h3 className="font-display text-2xl font-semibold leading-tight">{e.title}</h3>
                        <p
                          className={cn(
                            "mt-1.5 inline-flex items-center gap-1.5 text-[13px] font-semibold",
                            marker.source === "closed" ? "text-cream-100/85" : "text-ember-300",
                          )}
                        >
                          <MarkerIcon icon={marker.icon} />
                          {markerText(marker, e.title)}
                        </p>
                        {range && <p className="mt-1 font-label text-[13px] tracking-[0.16em] text-teal-300">{range}</p>}
                        {e.description && <p className="mt-2 text-[14.5px] leading-relaxed text-cream-100/85">{e.description}</p>}
                        {e.linkUrl && (
                          <a
                            href={e.linkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 inline-block text-[13px] font-semibold text-ember-300 hover:text-cream-50"
                          >
                            {e.linkLabel ?? "Details"} ↗
                            <NewTabCue />
                          </a>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
