import type { Link, Named, Performance, PeriodProjection, RelatedContent, Session } from "@/entities/common";
export type Activity = {
  readonly publicId: string;
  readonly title: string;
  readonly type: Named;
  readonly period: PeriodProjection;
  readonly organizations: readonly Named[];
  readonly roles: readonly string[];
  readonly performance: Performance;
  readonly coverUrl?: string;
  readonly description?: string;
  readonly sessions: readonly Session[];
  readonly resources: readonly Link[];
  readonly events: readonly Named[];
  readonly related: readonly RelatedContent[]
};
