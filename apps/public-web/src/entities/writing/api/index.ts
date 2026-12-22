import "server-only";
import { cache } from "react";

import type { components } from "@/shared/api/generated/public-api";
import { createPublicApiClient, isPublicApiNotFound, requestPublicApi } from "@/shared/api";
import type { PublicApiClient } from "@/shared/api";
import { getDataMode } from "@/shared/config";
import { assertFixtureAdapter, mapApiCategoryCounts, mapApiRelatedContent } from "@/entities/common/api";
import { mapListQueryToApiParams } from "@/features/list-query";
import { createListRequestCounter, fetchClampedListPage } from "@/shared/lib/list-query";
import type { ApiListPage, ListRequestCounter } from "@/shared/lib/list-query";
import type { Writing, WritingList, WritingQuery, WritingType } from "../model";
import { listWritingFixture, writings } from "./fixture";

type WritingSummaryDto = components["schemas"]["WritingSummaryDto"];
type WritingDetailDto = components["schemas"]["WritingDetailDto"];
type WritingListDto = components["schemas"]["WritingListResponseDto"];
type WritingCategoryCounts = Readonly<Record<string, readonly { readonly id: string; readonly name: string; readonly count: number }[]>>;

const SORTS = {
  recent: { by: "publishedAt", order: "desc" },
  oldest: { by: "publishedAt", order: "asc" },
} as const;

function mapWriting(dto: WritingSummaryDto | WritingDetailDto): Writing {
  const detail = "related" in dto ? dto : undefined;
  const excerpt = dto.excerpt;
  const body = detail?.body;
  return {
    publicId: dto.publicId,
    type: dto.type as WritingType,
    ...(dto.title !== undefined ? { title: dto.title } : {}),
    ...(dto.summary !== undefined ? { summary: dto.summary } : {}),
    ...(body !== undefined ? { body } : {}),
    ...(excerpt !== undefined ? { excerpt } : {}),
    ...(dto.coverUrl !== undefined ? { coverUrl: dto.coverUrl } : {}),
    ...(dto.publishedAt !== undefined ? { publishedAt: dto.publishedAt.slice(0, 10) } : {}),
    ...(detail?.kdcCode !== undefined ? { kdcCode: detail.kdcCode } : {}),
    ...(detail?.createdAt !== undefined ? { createdAt: detail.createdAt.slice(0, 10) } : {}),
    ...(detail?.updatedAt !== undefined ? { updatedAt: detail.updatedAt.slice(0, 10) } : {}),
    technologies: dto.technologies.map((technology) => technology.name),
    technologyIds: dto.technologies.map((technology) => technology.id),
    tags: dto.tags.map((tag) => tag.name),
    tagIds: dto.tags.map((tag) => tag.id),
    series: dto.series.map((membership) => ({
      publicId: membership.publicId,
      title: membership.title,
      order: membership.order,
    })),
    related: detail ? detail.related.map(mapApiRelatedContent) : [],
  };
}

function mapWritingList(data: WritingListDto): ApiListPage<Writing> {
  return {
    items: data.items.map(mapWriting),
    total: data.total,
    offset: data.offset,
    limit: data.limit,
    categoryCounts: data.categoryCounts as WritingCategoryCounts,
  };
}

function writingBaseParams(query: WritingQuery) {
  const params = mapListQueryToApiParams({
    search: query.search,
    sort: query.sort,
    selections: {
      type: query.type ?? [],
      year: query.year ?? [],
      technology: query.technology ?? [],
      tag: query.tag ?? [],
      project: query.project ?? [],
    },
  }, {
    selectionParameters: {
      type: "types",
      year: "years",
      technology: "technologyIds",
      tag: "tagIds",
      project: "projectIds",
    },
    searchParameter: "search",
    sortByParameter: "sortBy",
    sortOrderParameter: "sortOrder",
    sortValues: SORTS,
  });
  return {
    ...(params.has("search") ? { search: params.get("search")! } : {}),
    ...(params.getAll("types").length ? { types: params.getAll("types") as WritingType[] } : {}),
    ...(query.series ? { seriesId: query.series } : {}),
    ...(params.getAll("years").length ? { years: params.getAll("years") } : {}),
    ...(params.getAll("technologyIds").length ? { technologyIds: params.getAll("technologyIds") } : {}),
    ...(params.getAll("tagIds").length ? { tagIds: params.getAll("tagIds") } : {}),
    ...(params.getAll("projectIds").length ? { projectIds: params.getAll("projectIds") } : {}),
    sortBy: "publishedAt" as const,
    sortOrder: (params.get("sortOrder") ?? "desc") as "asc" | "desc",
  };
}

async function fetchWritingPage(
  client: PublicApiClient,
  query: WritingQuery,
  request: Readonly<{ offset: number; limit: number }>,
): Promise<ApiListPage<Writing>> {
  const data = await requestPublicApi<WritingListDto>(() => client.GET("/api/v1/writings", {
    params: { query: { ...writingBaseParams(query), ...request } },
  }));
  return mapWritingList(data);
}

async function listWritingApi(query: WritingQuery = {}, requestCounter?: ListRequestCounter): Promise<WritingList> {
  const client = createPublicApiClient();
  const counter = requestCounter ?? createListRequestCounter();
  const result = await fetchClampedListPage({
    fetchPage: (request) => fetchWritingPage(client, query, request),
    page: query.page ?? 1,
    pageSize: 12,
    requestCounter: counter,
  });
  return {
    items: result.items,
    total: result.total,
    page: result.page,
    pageCount: result.pageCount,
    categoryCounts: mapApiCategoryCounts(result.categoryCounts as WritingCategoryCounts),
  };
}

export async function listWriting(query: WritingQuery = {}): Promise<WritingList> {
  if (getDataMode() === "api") return listWritingApi(query);
  assertFixtureAdapter();
  return listWritingFixture(query);
}

async function loadWriting(publicId: string): Promise<Writing | null> {
  if (getDataMode() !== "api") {
    assertFixtureAdapter();
    return writings.find((writing) => writing.publicId === publicId) ?? null;
  }

  const client = createPublicApiClient();
  try {
    const data = await requestPublicApi<WritingDetailDto>(() => client.GET("/api/v1/writings/{publicId}", {
      params: { path: { publicId } },
    }));
    return mapWriting(data);
  } catch (error) {
    if (isPublicApiNotFound(error)) return null;
    throw error;
  }
}

/** Cached per request, so a detail page's metadata and body share one API call. */
export const getWriting = cache(loadWriting);
