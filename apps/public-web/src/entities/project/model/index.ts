import type { Link, ListResult, PeriodProjection, RelatedContent } from "@/entities/common";
import type { WritingType } from "@/entities/writing/model";

/** A post featured on the project, with its own summary and the start of its body for the card. */
export type ProjectFeaturedWriting = {
  readonly publicId: string;
  readonly type: WritingType;
  readonly title?: string;
  readonly summary?: string;
  readonly excerpt?: string
};
export type Project = {
  readonly publicId: string;
  readonly title: string;
  readonly summary?: string;
  readonly overview?: string;
  readonly contributions?: string;
  readonly coverUrl?: string;
  readonly participation?: "individual" | "team";
  readonly status?: "in_progress" | "completed" | "on_hold";
  readonly period: PeriodProjection;
  readonly roles: readonly string[];
  readonly technologies: readonly string[];
  readonly technologyIds: readonly string[];
  readonly links: readonly Link[];
  readonly related: readonly RelatedContent[];
  readonly featuredWritings: readonly ProjectFeaturedWriting[];
  readonly tags: readonly string[];
  readonly tagIds: readonly string[];
  readonly publishedAt?: string;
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
