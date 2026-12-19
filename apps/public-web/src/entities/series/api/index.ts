import "server-only";

import type { components } from "@/shared/api/generated/public-api";
import { createPublicApiClient, isPublicApiNotFound, requestPublicApi } from "@/shared/api";
import type { PublicApiClient } from "@/shared/api";
import { getDataMode } from "@/shared/config";
import { assertFixtureAdapter } from "@/entities/common/api";
import { createListRequestCounter, fetchCompleteList } from "@/shared/lib/list-query";
import type { ApiListPage } from "@/shared/lib/list-query";
import type { Series, SeriesSummary } from "../model";
import { series } from "./fixture";

type SeriesSummaryDto = components["schemas"]["SeriesSummaryDto"];
type SeriesDetailDto = components["schemas"]["SeriesDetailDto"];
type SeriesListDto = components["schemas"]["SeriesListResponseDto"];

function mapSummary(dto: SeriesSummaryDto): SeriesSummary {
  return {
    publicId: dto.publicId,
    title: dto.title,
    ...(dto.summary !== undefined ? { summary: dto.summary } : {}),
    ...(dto.coverUrl !== undefined ? { coverUrl: dto.coverUrl } : {}),
    writingCount: dto.writingCount,
  };
}

function mapDetail(dto: SeriesDetailDto): Series {
  return { ...mapSummary(dto), writingIds: dto.writingIds };
}

async function fetchSeriesPage(
  client: PublicApiClient,
  request: Readonly<{ offset: number; limit: number }>,
): Promise<ApiListPage<SeriesSummary>> {
  const data = await requestPublicApi<SeriesListDto>(() => client.GET("/api/v1/series", {
    params: { query: request },
  }));
  return {
    items: data.items.map(mapSummary),
    total: data.total,
    offset: data.offset,
    limit: data.limit,
    categoryCounts: {},
  };
}

export async function getSeries(publicId: string): Promise<Series | null> {
  if (getDataMode() !== "api") {
    assertFixtureAdapter();
    return series.find((item) => item.publicId === publicId) ?? null;
  }

  const client = createPublicApiClient();
  try {
    const data = await requestPublicApi<SeriesDetailDto>(() => client.GET("/api/v1/series/{publicId}", {
      params: { path: { publicId } },
    }));
    return mapDetail(data);
  } catch (error) {
    if (isPublicApiNotFound(error)) return null;
    throw error;
  }
}

export async function listSeries(): Promise<readonly SeriesSummary[]> {
  if (getDataMode() !== "api") {
    assertFixtureAdapter();
    return series;
  }

  const client = createPublicApiClient();
  const requestCounter = createListRequestCounter();
  const result = await fetchCompleteList({ fetchPage: (request) => fetchSeriesPage(client, request), requestCounter });
  return result.items;
}
