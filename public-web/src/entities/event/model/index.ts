import type { Named, Period } from "@/entities/common";
export type EventActivity = {
  readonly kind: "teaching" | "activity";
  readonly publicId: string;
  readonly title: string;
  readonly period: Period;
  readonly organizations: readonly Named[];
  readonly roles: readonly string[]
};
export type Event = {
  readonly publicId: string;
  readonly title: string;
  readonly period: Period;
  readonly organizations: readonly Named[];
  readonly description?: string;
  readonly activities: readonly EventActivity[];
  readonly relatedEvents: readonly Named[]
};
