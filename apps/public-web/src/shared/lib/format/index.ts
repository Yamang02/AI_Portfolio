export type DatePrecision = "year" | "month" | "day";
export type DisplayDate = { readonly value: string; readonly precision: DatePrecision };
export type DisplayPeriod = { readonly start?: DisplayDate; readonly end?: DisplayDate; readonly ongoing?: boolean };
export function formatDate(date: DisplayDate): string {
  const length = date.precision === "year" ? 4 : date.precision === "month" ? 7 : 10;
  return date.value.slice(0, length).replaceAll("-", ".");
}
const PRECISION_ORDER: readonly DatePrecision[] = ["year", "month", "day"];
function capped(date: DisplayDate, max: DatePrecision): DisplayDate {
  return PRECISION_ORDER.indexOf(date.precision) > PRECISION_ORDER.indexOf(max) ? { ...date, precision: max } : date;
}
/** Period display for list rows and cards: month precision. */
export const LIST_PERIOD = { maxPrecision: "month" } as const;
/** Lists pass `{ maxPrecision: "month" }` so every row reads YYYY.MM; detail pages keep the stored day precision. */
export function formatPeriod(period: DisplayPeriod, options: { readonly maxPrecision?: DatePrecision } = {}): string {
  const max = options.maxPrecision ?? "day";
  const start = period.start ? formatDate(capped(period.start, max)) : undefined;
  const end = period.end ? formatDate(capped(period.end, max)) : undefined;
  if (start && end) return start === end ? start : `${start} – ${end}`;
  if (start) return period.ongoing ? `${start} – 현재` : start;
  return end ?? "—";
}

function nearlySame(left: string, right: string): boolean {
  const a = left.replaceAll(/\s/gu, '');
  const b = right.replaceAll(/\s/gu, '');
  if (!a || !b) return false;
  if (a === b) return true;
  let shared = 0;
  while (shared < a.length && shared < b.length && a[shared] === b[shared]) shared += 1;
  return Math.abs(a.length - b.length) <= 1 && shared >= Math.min(a.length, b.length) - 1;
}

export function titleWithinEvent(title: string, eventTitle: string, roles: readonly string[] = []): string {
  if (!title.startsWith(eventTitle)) return title;
  const rest = title.slice(eventTitle.length).replace(/^[\s:·–-]+/u, '');
  if (!rest || roles.some((role) => nearlySame(rest, role))) return title;
  return rest;
}

export function byStartAscending<T extends { readonly period: DisplayPeriod }>(items: readonly T[]): T[] {
  const key = (item: T) => item.period.start?.value ?? item.period.end?.value ?? '';
  return [...items].sort((left, right) => key(left).localeCompare(key(right)));
}
