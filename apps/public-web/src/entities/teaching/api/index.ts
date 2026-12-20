import "server-only";
import { cache } from "react";
import type { components } from "@/shared/api/generated/public-api";
import { assertFixtureAdapter } from "@/entities/common/api";
import {
  createPublicApiClient,
  isPublicApiNotFound as isApiNotFound,
  requestPublicApi,
} from "@/shared/api";
import { getDataMode } from "@/shared/config";
import { fetchCumulativeList, fetchListMetadata, createListRequestCounter } from "@/shared/lib/list-query";
import type { ApiListPage } from "@/shared/lib/list-query";
import { mapListQueryToApiParams, parseListQuery } from "@/features/list-query";
import type { RawSearchParams } from "@/features/list-query";
import type { CategoryCount } from "@/entities/common";
import type { TeachingQuery } from "../model";
import { listTeachingFixture, teachings } from "./fixture";
import { expandTypeSelection, groupTeachingTypes, regroupCounts } from "./type-groups";
import { mapApiCategoryCounts, mapApiTeachingDetail, mapApiTeachingListItem, mapApiTeachingStatistics } from "./mapping";

type ApiTeachingList = components["schemas"]["TeachingListResponseDto"];

const teachingQueryMapping = {
  selectionParameters: { type: "typeIds", year: "years", organization: "organizationIds", role: "roles" },
  searchParameter: "search",
  sortByParameter: "sortBy",
  sortOrderParameter: "sortOrder",
  sortValues: {
    recent: { by: "startDate", order: "desc" as const },
    oldest: { by: "startDate", order: "asc" as const },
  },
};

function teachingListConfig(groups: Readonly<Record<string, readonly CategoryCount[]>>) {
  return {
    groups,
    sorts: { recent: "최근 수행", oldest: "오래된 수행" },
    legacyNameGroups: ["type", "organization"],
  };
}

export async function listTeaching(query: TeachingQuery = {}) {
  assertFixtureAdapter();
  return listTeachingFixture(query);
}

export async function getTeachingStatistics() {
  if (getDataMode() === "fixture") {
    assertFixtureAdapter();
    return listTeachingFixture().summary;
  }
  const client = createPublicApiClient();
  const data = await requestPublicApi<components["schemas"]["TeachingStatisticsResponseDto"]>(
    () => client.GET("/api/v1/teachings/statistics", {}),
  );
  return mapApiTeachingStatistics(data);
}

async function loadTeaching(publicId: string) {
  if (getDataMode() === "fixture") {
    assertFixtureAdapter();
    return teachings.find((teaching) => teaching.publicId === publicId) ?? null;
  }
  const client = createPublicApiClient();
  try {
    const data = await requestPublicApi<components["schemas"]["TeachingDetailResponseDto"]>(
      () => client.GET("/api/v1/teachings/{publicId}", { params: { path: { publicId } } }),
    );
    return mapApiTeachingDetail(data);
  } catch (error) {
    if (isApiNotFound(error)) return null;
    throw error;
  }
}

/** Loads URL state, one metadata row, one bounded filtered list, and the independent statistics projection. */
export async function loadTeachingList(rawSearchParams: RawSearchParams) {
  if (getDataMode() === "fixture") {
    assertFixtureAdapter();
    const all = listTeachingFixture();
    const typeGroups = groupTeachingTypes(all.categoryCounts.type ?? []);
    const query = parseListQuery(rawSearchParams, teachingListConfig({ ...all.categoryCounts, type: typeGroups.options }));
    const list = listTeachingFixture({
      ...query.selections,
      type: expandTypeSelection(query.selections.type, typeGroups),
      search: query.search,
      page: query.page,
      sort: query.sort === "oldest" ? "oldest" : "recent",
    });
    const categoryCounts: Readonly<Record<string, readonly CategoryCount[]>> = { ...list.categoryCounts, type: regroupCounts(list.categoryCounts.type ?? [], typeGroups) };
    return { query, list: { ...list, categoryCounts }, overallTotal: all.total };
  }

  const client = createPublicApiClient();
  const requestCounter = createListRequestCounter();
  const fetchPage = async ({ offset, limit }: Readonly<{ offset: number; limit: number }>): Promise<ApiListPage<components["schemas"]["TeachingSummaryResponseDto"]>> => {
    const response = await requestPublicApi<ApiTeachingList>(() => client.GET("/api/v1/teachings", {
      params: { query: { offset, limit } },
    }));
    return {
      items: response.items,
      total: response.total,
      offset: response.offset,
      limit: response.limit,
      categoryCounts: mapApiCategoryCounts(response.categoryCounts),
    };
  };
  const metadata = await fetchListMetadata({ fetchPage, unfiltered: false, requestCounter });
  const metadataCounts = metadata.categoryCounts as Readonly<Record<string, readonly CategoryCount[]>>;
  const typeGroups = groupTeachingTypes(metadataCounts.type ?? []);
  const query = parseListQuery(rawSearchParams, teachingListConfig({ ...metadataCounts, type: typeGroups.options }));
  const apiParams = mapListQueryToApiParams({
    ...query,
    selections: { ...query.selections, type: expandTypeSelection(query.selections.type, typeGroups) },
  }, teachingQueryMapping);
  const apiSelections = Object.fromEntries(["typeIds", "years", "organizationIds", "roles"]
    .map((key) => [key, apiParams.getAll(key)]).filter(([, values]) => (values as string[]).length > 0));
  const search = apiParams.get("search");
  const sortBy = apiParams.get("sortBy") as "startDate" | null;
  const sortOrder = apiParams.get("sortOrder") as "asc" | "desc" | null;
  const fetchFilteredPage = async ({ offset, limit }: Readonly<{ offset: number; limit: number }>) => {
    const response = await requestPublicApi<ApiTeachingList>(() => client.GET("/api/v1/teachings", {
      params: { query: {
        ...apiSelections,
        ...(search ? { search } : {}),
        ...(sortBy ? { sortBy } : {}),
        ...(sortOrder ? { sortOrder } : {}),
        offset,
        limit,
      } },
    }));
    return {
      items: response.items,
      total: response.total,
      offset: response.offset,
      limit: response.limit,
      categoryCounts: mapApiCategoryCounts(response.categoryCounts),
    };
  };
  const result = await fetchCumulativeList({
    fetchPage: fetchFilteredPage,
    page: query.page ?? 1,
    pageSize: 24,
    requestCounter,
  });
  const summary = await getTeachingStatistics();
  return {
    query: { ...query, page: result.page },
    overallTotal: metadata.total,
    list: {
      items: result.items.map(mapApiTeachingListItem),
      total: result.total,
      categoryCounts: ((): Readonly<Record<string, readonly CategoryCount[]>> => {
        const counts: Readonly<Record<string, readonly CategoryCount[]>> = mapApiCategoryCounts(result.categoryCounts as ApiTeachingList["categoryCounts"]);
        return { ...counts, type: regroupCounts(counts.type ?? [], typeGroups) };
      })(),
      summary,
    },
  };
}

/** Cached per request, so a detail page's metadata and body share one API call. */
export const getTeaching = cache(loadTeaching);
