import type { NamedReference, PartialDate, Performance, Period } from '../../../shared/application/query';

export interface ResumeLink {
  readonly label?: string;
  readonly url: string;
}

/** A project linked from a career or education row, shown under that row in the full history. */
export interface ResumeRowProject {
  readonly publicId: string;
  readonly title: string;
  readonly period?: Period;
}

export interface ResumeRow {
  readonly kind: string;
  readonly title: string;
  readonly period?: Period;
  readonly organization?: string;
  readonly organizations?: readonly NamedReference[];
  readonly roles?: readonly string[];
  readonly publicId?: string;
  readonly reference?: NamedReference;
  readonly summary?: string;
  readonly highlights?: readonly string[];
  readonly coverUrl?: string;
  readonly technologies?: readonly NamedReference[];
  readonly publishedAt?: string;
  readonly performance?: Performance;
  readonly showPeriod?: boolean;
  readonly showCount?: boolean;
  readonly showDuration?: boolean;
  /** Timeline career and education rows: the projects linked from them (Admin related content). */
  readonly projects?: readonly ResumeRowProject[];
}

export interface ResumeSection {
  readonly id: string;
  readonly key: string | null;
  readonly type: string;
  readonly title?: string;
  readonly groupBy?: string;
  readonly layout?: string;
  readonly groups: readonly {
    readonly id?: string;
    readonly title?: string;
    readonly event?: { readonly publicId: string; readonly title: string; readonly period?: Period };
    readonly rows: readonly ResumeRow[];
  }[];
}

export interface ResumeReadModel {
  readonly name: string;
  readonly headline?: string;
  readonly summary?: string;
  readonly roleIntros?: {
    readonly developer?: string;
    readonly educator?: string;
    readonly entrepreneur?: string;
  };
  readonly links: readonly ResumeLink[];
  readonly characterAssetUrl?: string;
  /** Shown above the name on the timeline tab, where no role title applies. */
  readonly nickname?: string;
  readonly sections: readonly ResumeSection[];
  readonly timeline: readonly ResumeSection['groups'][number][];
}

export type { PartialDate };
