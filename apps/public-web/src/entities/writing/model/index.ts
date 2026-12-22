import type { ListResult, RelatedContent } from "@/entities/common";
export type WritingType = "article" | "dev_log" | "essay" | "note";
export type SeriesMembership = {
  readonly publicId: string;
  readonly title: string;
  readonly order: number
};
export type Writing = {
  readonly publicId: string;
  readonly type: WritingType;
  readonly title?: string;
  readonly summary?: string;
  readonly body?: string;
  readonly excerpt?: string;
  readonly coverUrl?: string;
  readonly publishedAt?: string;
  readonly kdcCode?: string;
  readonly createdAt?: string;
  readonly updatedAt?: string;
  readonly technologies: readonly string[];
  readonly technologyIds: readonly string[];
  readonly tags: readonly string[];
  readonly tagIds: readonly string[];
  readonly series: readonly SeriesMembership[];
  readonly related: readonly RelatedContent[]
};
export type WritingQuery = {
  readonly search?: string;
  readonly series?: string;
  readonly type?: readonly WritingType[];
  readonly year?: readonly string[];
  readonly technology?: readonly string[];
  readonly tag?: readonly string[];
  /** Project public IDs; a post matches when it links to the project in either direction. */
  readonly project?: readonly string[];
  readonly sort?: "recent" | "oldest";
  readonly page?: number
};
export type WritingList = ListResult<Writing> & { readonly pageCount: number; readonly page: number };
