export type PartialDate = {
  readonly value: string;
  readonly precision: "year" | "month" | "day"
};
export type Period = {
  readonly start: PartialDate;
  readonly end?: PartialDate;
  readonly ongoing?: boolean
};
export type Named = {
  readonly id: string;
  readonly name: string
};
export type Link = {
  readonly label: string;
  readonly url: string
};
export type RelatedContent = {
  readonly kind: "project" | "teaching" | "activity" | "writing";
  readonly publicId: string;
  readonly title: string;
  readonly date?: PartialDate
};
export type Session = {
  readonly date: PartialDate;
  readonly topic: string;
  readonly summary?: string;
  readonly minutes?: number;
  readonly content?: string;
  readonly result?: string;
  readonly reflection?: string;
  readonly resources: readonly Link[]
};
export type Performance = {
  readonly count?: number;
  readonly hours?: number
};
export type CategoryCount = Named & {
  readonly count: number
};
export type ListResult<T> = {
  readonly items: readonly T[];
  readonly total: number;
  readonly categoryCounts: Readonly<Record<string, readonly CategoryCount[]>>
};
