import type {
  ContentReference,
  DatePrecision,
  NamedReference,
  PartialDate,
  Performance,
  Period,
} from './query-types';

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function mapPublication(value: Date | null): { readonly publishedAt?: string } {
  return value === null ? {} : { publishedAt: value.toISOString() };
}

export function mapPartialDate(
  value: string | null,
  precision: string | null,
): PartialDate | undefined {
  if (value === null && precision === null) return undefined;
  if (value === null || precision === null || !isDatePrecision(precision)) {
    throw new Error('Database partial-date columns are inconsistent.');
  }

  const match = DATE_PATTERN.exec(value);
  if (!match) throw new Error('Database partial-date value is invalid.');
  const year = match[1];
  const month = match[2];
  if (year === undefined || month === undefined) {
    throw new Error('Database partial-date value is invalid.');
  }

  const partialValue = precision === 'year'
    ? year
    : precision === 'month'
      ? `${year}-${month}`
      : value;

  return { value: partialValue, precision };
}

export function mapPeriod(input: {
  readonly startDate: string | null;
  readonly startDatePrecision: string | null;
  readonly endDate: string | null;
  readonly endDatePrecision: string | null;
  readonly isEndDateUndetermined: boolean;
}): Period | undefined {
  const start = mapPartialDate(input.startDate, input.startDatePrecision);
  const end = mapPartialDate(input.endDate, input.endDatePrecision);
  if (!start && !end && !input.isEndDateUndetermined) return undefined;

  return {
    ...(start ? { start } : {}),
    ...(end ? { end } : {}),
    ...(input.isEndDateUndetermined ? { ongoing: true } : {}),
  };
}

export function mapNamedReference(
  id: number | string | null,
  name: string | null,
): NamedReference | undefined {
  if (id === null || name === null) return undefined;
  return { id: String(id), name };
}

export function mapContentReference(
  publicId: string | null,
  title: string | null,
): ContentReference | undefined {
  if (publicId === null || title === null) return undefined;
  return { publicId, title };
}

export function mapPerformance(
  count: number | null,
  durationMinutes: number | null,
): Performance | undefined {
  if (count === null && durationMinutes === null) return undefined;
  return {
    ...(count !== null ? { count } : {}),
    ...(durationMinutes !== null ? { hours: durationMinutes / 60 } : {}),
  };
}

function isDatePrecision(value: string): value is DatePrecision {
  return value === 'year' || value === 'month' || value === 'day';
}
