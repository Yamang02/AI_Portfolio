export type DatePrecision = "year" | "month" | "day";
export type DisplayDate = { readonly value: string; readonly precision: DatePrecision };
export type DisplayPeriod = { readonly start?: DisplayDate; readonly end?: DisplayDate; readonly ongoing?: boolean };
export function formatDate(date: DisplayDate): string {
  const length = date.precision === "year" ? 4 : date.precision === "month" ? 7 : 10;
  return date.value.slice(0, length).replaceAll("-", ".");
}
export function formatPeriod(period: DisplayPeriod): string {
  const start = period.start ? formatDate(period.start) : undefined;
  const end = period.end ? formatDate(period.end) : undefined;
  if (start && end) return start === end ? start : `${start} – ${end}`;
  if (start) return period.ongoing ? `${start} – 현재` : start;
  return end ?? "—";
}

/** Same word, or one that differs only in its last letter ("코칭" and "코치"), ignoring spaces. */
function nearlySame(left: string, right: string): boolean {
  const a = left.replaceAll(/\s/gu, '');
  const b = right.replaceAll(/\s/gu, '');
  if (!a || !b) return false;
  if (a === b) return true;
  let shared = 0;
  while (shared < a.length && shared < b.length && a[shared] === b[shared]) shared += 1;
  return Math.abs(a.length - b.length) <= 1 && shared >= Math.min(a.length, b.length) - 1;
}

/**
 * A record listed under its event repeats the event's name ("행사 본선 멘토링"); under the event, show only the rest.
 * When the rest would only repeat the record's role ("행사 보조강사" for a 보조강사), the full title stays.
 */
export function titleWithinEvent(title: string, eventTitle: string, roles: readonly string[] = []): string {
  if (!title.startsWith(eventTitle)) return title;
  const rest = title.slice(eventTitle.length).replace(/^[\s:·–-]+/u, '');
  if (!rest || roles.some((role) => nearlySame(rest, role))) return title;
  return rest;
}

/** Records inside one event read in the order they happened. */
export function byStartAscending<T extends { readonly period: DisplayPeriod }>(items: readonly T[]): T[] {
  const key = (item: T) => item.period.start?.value ?? item.period.end?.value ?? '';
  return [...items].sort((left, right) => key(left).localeCompare(key(right)));
}
