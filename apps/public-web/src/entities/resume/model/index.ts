import type { Link, PartialDate, Performance, PeriodProjection } from "@/entities/common";

export type ResumeRowKind = "work" | "teaching" | "activity" | "project" | "course" | "certification" | "education";

export type ResumeRow = {
  readonly title: string;
  readonly kind: ResumeRowKind;
  readonly period: PeriodProjection;
  readonly organization?: string;
  readonly role?: string;
  readonly href?: string;
  readonly summary?: string;
  /** Career rows: achievements first, then responsibilities. */
  readonly highlights?: readonly string[];
  readonly coverUrl?: string;
  readonly technologies?: readonly string[];
  readonly publishedAt?: string;
  readonly performance?: Performance;
  readonly showPeriod?: boolean;
  readonly showCount?: boolean;
  readonly showDuration?: boolean;
  /** Full-history career and education rows: projects linked from the row. */
  readonly projects?: readonly { readonly title: string; readonly href: string; readonly period: PeriodProjection }[];
};

export type ResumeGroup = {
  readonly title?: string;
  readonly event?: {
    readonly publicId: string;
    readonly title: string;
    readonly period: PeriodProjection;
  };
  readonly rows: readonly ResumeRow[];
};

export type ResumeSection = {
  readonly id: string;
  readonly key?: string | null;
  readonly title?: string;
  readonly type?: string;
  readonly layout?: string;
  readonly groupBy?: string;
  readonly groups: readonly ResumeGroup[];
};

export type ResumePage = {
  readonly page: "timeline" | "developer" | "educator" | "entrepreneur";
  readonly source?: "fixture" | "api";
  readonly name: string;
  readonly imageUrl?: string;
  /** Shown above the name on the timeline tab, where no role title applies. */
  readonly nickname?: string;
  readonly headline: string;
  readonly summary: string;
  readonly links: readonly Link[];
  readonly sections: readonly ResumeSection[];
  readonly timelineSections?: readonly ResumeSection[];
  readonly showTimelineFallback?: boolean;
  readonly company?: {
    readonly name: string;
    readonly description: string;
    readonly url: string;
  };
};

export type { PartialDate };
