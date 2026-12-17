import type { Link, Period } from "@/entities/common";
export type ResumeRow = {
  readonly title: string;
  readonly kind: "work" | "teaching" | "activity" | "project" | "course" | "certification" | "education";
  readonly period: Period;
  readonly organization?: string;
  readonly role?: string;
  readonly href?: string;
  readonly summary?: string;
  readonly coverUrl?: string;
  readonly technologies?: readonly string[]
  readonly publishedAt?: string
};
export type ResumeGroup = {
  readonly title?: string;
  readonly event?: {
    readonly publicId: string;
    readonly title: string;
    readonly period: Period
  };
  readonly rows: readonly ResumeRow[]
};
export type ResumeSection = {
  readonly id: string;
  readonly title: string;
  readonly groups: readonly ResumeGroup[]
};
export type ResumePage = {
  readonly page: "timeline" | "developer" | "educator" | "entrepreneur";
  readonly name: string;
  readonly imageUrl?: string;
  readonly headline: string;
  readonly summary: string;
  readonly links: readonly Link[];
  readonly email?: string;
  readonly sections: readonly ResumeSection[];
  readonly company?: {
    readonly name: string;
    readonly description: string;
    readonly url: string
  }
};
