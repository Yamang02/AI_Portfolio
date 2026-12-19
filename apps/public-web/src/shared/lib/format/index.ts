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
  if (start && end) return `${start} – ${end}`;
  if (start) return period.ongoing ? `${start} – 현재` : start;
  return end ?? "—";
}
