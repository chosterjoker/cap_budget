import { toDateInput } from "@/lib/format";

// Days are `YYYY-MM-DD` and months `YYYY-MM` strings here, and all arithmetic
// is in UTC, matching how calendar dates are stored (see lib/format). Both
// formats sort correctly as plain strings.

function addDays(day: string, n: number) {
  const d = new Date(`${day}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return toDateInput(d);
}

export function addMonths(month: string, n: number) {
  const d = new Date(`${month}-01T00:00:00Z`);
  d.setUTCMonth(d.getUTCMonth() + n);
  return toDateInput(d).slice(0, 7);
}

export function formatMonth(month: string) {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${month}-01T00:00:00Z`));
}

export function formatDayLong(day: string) {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  }).format(new Date(`${day}T00:00:00Z`));
}

/** The Sunday-to-Saturday weeks that cover a month, padded with its neighbours' days. */
export function monthWeeks(month: string): string[][] {
  const first = `${month}-01`;
  let day = addDays(first, -new Date(`${first}T00:00:00Z`).getUTCDay());
  const weeks: string[][] = [];
  while (day.slice(0, 7) <= month) {
    const start = day;
    weeks.push(Array.from({ length: 7 }, (_, i) => addDays(start, i)));
    day = addDays(day, 7);
  }
  return weeks;
}

/**
 * Minutes after midnight that a free-text event time starts at, for ordering a
 * day's events. Handles what the social calendar sheet contains: "6 PM",
 * "8-9PM", "3:00 - 6:00 PM", "11:30 - 1:00 PM", "11 PM - Close". Anything
 * without a clock time ("All Day!", blank) sorts first.
 */
export function eventStartMinutes(time: string | null): number {
  const m = time?.match(
    /(\d{1,2})(?::(\d{2}))?\s*([ap]m)?(?:\s*[-–—]\s*(\d{1,2})(?::\d{2})?\s*([ap]m)?)?/i
  );
  if (!m) return -1;
  const hour = Number(m[1]) % 12;
  let pm = m[3]?.toLowerCase() === "pm";
  if (!m[3] && m[5]) {
    // "3:00 - 6:00 PM" shares the ending's half of the day, unless that would
    // put the start after the end ("11:30 - 1:00 PM").
    const endPm = m[5].toLowerCase() === "pm";
    pm = hour > Number(m[4]) % 12 ? !endPm : endPm;
  }
  return (hour + (pm ? 12 : 0)) * 60 + Number(m[2] ?? 0);
}
