import type { Link, ListResult, Period, RelatedContent } from "@/entities/common";
export type Project = {
  readonly publicId: string;
  readonly title: string;
  readonly summary?: string;
  readonly overview?: string;
  readonly contributions?: string;
  readonly coverUrl?: string;
  readonly participation?: "individual" | "team";
  readonly status?: "in_progress" | "completed" | "on_hold";
  readonly period: Period;
  readonly roles: readonly string[];
  readonly technologies: readonly string[];
  readonly links: readonly Link[];
  readonly related: readonly RelatedContent[];
  readonly publishedAt: string;
  readonly order: number
};
export type ProjectQuery = {
  readonly search?: string;
  readonly participation?: readonly string[];
  readonly status?: readonly string[];
  readonly technology?: readonly string[];
  readonly sort?: "manual" | "recent" | "published";
  readonly page?: number
};
export type ProjectList = ListResult<Project>;
