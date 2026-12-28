"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { eventTypeColor } from "@/lib/event-colors";
import {
  formatCurrency,
  formatCurrencyShort,
  toDateInput,
  todayInput,
} from "@/lib/format";
import {
  addMonths,
  eventStartMinutes,
  formatDayLong,
  formatMonth,
  monthWeeks,
} from "@/lib/month-grid";
import { cn } from "@/lib/utils";
import type { CalendarEvent } from "./types";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const COLUMNS = "grid grid-cols-7 lg:grid-cols-[repeat(7,minmax(0,1fr))_5.5rem]";
const noSubscribe = () => () => {};

function sumSpend(events: CalendarEvent[]) {
  return events.reduce((s, e) => s + e.total, 0);
}

export function MonthView({
  events,
  weeks,
  serverToday,
  onSelect,
}: {
  events: CalendarEvent[];
  weeks: { weekNumber: number; startDate: Date }[];
  /** Today as the server saw it, so the first client render matches its HTML. */
  serverToday: string;
  onSelect: (event: CalendarEvent) => void;
}) {
  const today = useSyncExternalStore(noSubscribe, todayInput, () => serverToday);
  const [pickedMonth, setPickedMonth] = useState<string | null>(null);
  const [pickedDay, setPickedDay] = useState<string | null>(null);

  const byDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const e of events) {
      const day = toDateInput(e.date);
      const list = map.get(day);
      if (list) list.push(e);
      else map.set(day, [e]);
    }
    for (const list of map.values()) {
      list.sort((a, b) => eventStartMinutes(a.time) - eventStartMinutes(b.time));
    }
    return map;
  }, [events]);

  const weekNumbers = useMemo(
    () => new Map(weeks.map((w) => [toDateInput(w.startDate), w.weekNumber])),
    [weeks]
  );

  // Browsing covers the semester's weeks plus any event dated outside them.
  const months = [...weekNumbers.keys(), ...byDay.keys()]
    .map((d) => d.slice(0, 7))
    .sort();
  const thisMonth = today.slice(0, 7);
  const firstMonth = months[0] ?? thisMonth;
  const lastMonth = months[months.length - 1] ?? thisMonth;
  const clamp = (m: string) =>
    m < firstMonth ? firstMonth : m > lastMonth ? lastMonth : m;
  const month = clamp(pickedMonth ?? thisMonth);

  const monthDays = [...byDay.keys()].filter((d) => d.startsWith(month)).sort();
  const monthEvents = monthDays.flatMap((d) => byDay.get(d) ?? []);

  // Small screens list one day's events under the grid.
  const selectedDay = pickedDay?.startsWith(month)
    ? pickedDay
    : month === thisMonth
      ? today
      : (monthDays[0] ?? `${month}-01`);
  const selectedEvents = byDay.get(selectedDay) ?? [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Previous month"
            disabled={month <= firstMonth}
            onClick={() => setPickedMonth(addMonths(month, -1))}
          >
            <ChevronLeft />
          </Button>
          <Button
            variant="outline"
            size="icon-sm"
            aria-label="Next month"
            disabled={month >= lastMonth}
            onClick={() => setPickedMonth(addMonths(month, 1))}
          >
            <ChevronRight />
          </Button>
        </div>
        <h3 aria-live="polite" className="text-lg font-medium">
          {formatMonth(month)}
        </h3>
        {clamp(thisMonth) === thisMonth && month !== thisMonth && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setPickedMonth(thisMonth);
              setPickedDay(today);
            }}
          >
            Today
          </Button>
        )}
        <p className="ml-auto text-sm text-muted-foreground">
          {monthEvents.length} {monthEvents.length === 1 ? "event" : "events"} ·{" "}
          <span className="font-medium tabular-nums text-foreground">
            {formatCurrency(sumSpend(monthEvents))}
          </span>{" "}
          spent
        </p>
      </div>

      <div className="surface overflow-hidden">
        <div className={cn(COLUMNS, "border-b")}>
          {WEEKDAYS.map((d) => (
            <div key={d} className="eyebrow px-2 py-2 text-center lg:text-left">
              {d}
            </div>
          ))}
          <div className="eyebrow hidden border-l px-2 py-2 text-right lg:block">
            Week
          </div>
        </div>
        {monthWeeks(month).map((week) => {
          const weekSpend = sumSpend(week.flatMap((d) => byDay.get(d) ?? []));
          const weekNumber = weekNumbers.get(week[0]);
          return (
            <div key={week[0]} className={cn(COLUMNS, "border-b last:border-b-0")}>
              {week.map((day) => (
                <DayCell
                  key={day}
                  day={day}
                  events={byDay.get(day) ?? []}
                  inMonth={day.startsWith(month)}
                  isToday={day === today}
                  isSelected={day === selectedDay}
                  onPickDay={() => {
                    setPickedDay(day);
                    setPickedMonth(day.slice(0, 7));
                  }}
                  onSelect={onSelect}
                />
              ))}
              <div className="hidden border-l bg-muted/40 p-2 text-right lg:block">
                {weekNumber != null && (
                  <p className="text-xs text-muted-foreground">Wk {weekNumber}</p>
                )}
                {weekSpend > 0 && (
                  <p
                    className="mt-1 text-sm font-medium tabular-nums"
                    title={formatCurrency(weekSpend)}
                  >
                    {formatCurrencyShort(weekSpend)}
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <section className="surface p-4 lg:hidden">
        <div className="mb-3 flex items-baseline justify-between gap-3">
          <h4 className="text-sm font-medium">{formatDayLong(selectedDay)}</h4>
          {sumSpend(selectedEvents) > 0 && (
            <span className="text-sm font-medium tabular-nums">
              {formatCurrency(sumSpend(selectedEvents))}
            </span>
          )}
        </div>
        {selectedEvents.length === 0 ? (
          <p className="text-sm text-muted-foreground">Nothing on this day.</p>
        ) : (
          <div className="space-y-1.5">
            {selectedEvents.map((e) => (
              <EventChip key={e.id} event={e} onSelect={onSelect} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function DayCell({
  day,
  events,
  inMonth,
  isToday,
  isSelected,
  onPickDay,
  onSelect,
}: {
  day: string;
  events: CalendarEvent[];
  inMonth: boolean;
  isToday: boolean;
  isSelected: boolean;
  onPickDay: () => void;
  onSelect: (event: CalendarEvent) => void;
}) {
  const spend = sumSpend(events);
  const dayNumber = (
    <span
      className={cn(
        "inline-flex size-6 items-center justify-center rounded-full text-xs tabular-nums",
        isToday
          ? "bg-primary font-medium text-primary-foreground"
          : !inMonth && "text-muted-foreground"
      )}
    >
      {Number(day.slice(8))}
    </span>
  );

  return (
    <div
      className={cn(
        "min-w-0 border-l first:border-l-0",
        !inMonth && "bg-muted/40"
      )}
    >
      <button
        type="button"
        aria-pressed={isSelected}
        aria-label={`${formatDayLong(day)}, ${events.length} ${
          events.length === 1 ? "event" : "events"
        }${spend > 0 ? `, ${formatCurrency(spend)} spent` : ""}`}
        onClick={onPickDay}
        className={cn(
          "flex min-h-16 w-full flex-col items-center gap-1 px-0.5 py-1.5 outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-ring/50 lg:hidden",
          isSelected && "bg-accent"
        )}
      >
        {dayNumber}
        <span className="flex h-1.5 gap-0.5">
          {events.slice(0, 4).map((e) => (
            <span
              key={e.id}
              className={cn(
                "size-1.5 rounded-full",
                eventTypeColor(e.eventType)?.dot ?? "bg-muted-foreground/50"
              )}
            />
          ))}
        </span>
        {spend > 0 && (
          <span className="text-[10px] tabular-nums text-muted-foreground">
            {formatCurrencyShort(spend)}
          </span>
        )}
      </button>

      <div className="hidden min-h-28 p-1 lg:block">
        <div className="mb-1 flex items-center justify-between pr-1">
          {dayNumber}
          {events.filter((e) => e.total > 0).length > 1 && (
            <span
              className="text-xs font-medium tabular-nums"
              title={`${formatCurrency(spend)} spent this day`}
            >
              {formatCurrencyShort(spend)}
            </span>
          )}
        </div>
        <div className="space-y-1">
          {events.map((e) => (
            <EventChip key={e.id} event={e} onSelect={onSelect} />
          ))}
        </div>
      </div>
    </div>
  );
}

function EventChip({
  event,
  onSelect,
}: {
  event: CalendarEvent;
  onSelect: (event: CalendarEvent) => void;
}) {
  const color = eventTypeColor(event.eventType);
  return (
    <button
      type="button"
      title={event.name}
      onClick={() => onSelect(event)}
      className={cn(
        "block w-full rounded-md px-1.5 py-1 text-left text-xs leading-tight transition-opacity outline-none hover:opacity-80 focus-visible:ring-3 focus-visible:ring-ring/50",
        color
          ? `${color.bg} ${color.text} ${color.dark}`
          : event.isInformational
            ? "text-muted-foreground ring-1 ring-inset ring-border"
            : "bg-muted text-foreground"
      )}
    >
      <span className="line-clamp-2 font-medium break-words">{event.name}</span>
      {(event.time || event.total > 0) && (
        <span className="mt-0.5 flex items-baseline justify-between gap-1">
          <span className="truncate text-[11px] opacity-75">{event.time}</span>
          {event.total > 0 && (
            <span className="shrink-0 font-semibold tabular-nums">
              {formatCurrencyShort(event.total)}
            </span>
          )}
        </span>
      )}
    </button>
  );
}
