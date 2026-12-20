import "server-only";
import { cache } from "react";

import type { components } from "@/shared/api/generated/public-api";
import { createPublicApiClient, isPublicApiNotFound, requestPublicApi } from "@/shared/api";
import type { PublicApiClient } from "@/shared/api";
import { getDataMode } from "@/shared/config";
import { assertFixtureAdapter, mapApiCategoryCounts, mapApiLink, mapApiPeriod, mapApiRelatedContent } from "@/entities/common/api";
import { mapListQueryToApiParams } from "@/features/list-query";
import {
  createListRequestCounter,
  fetchCompleteList,
  fetchListMetadata,
} from "@/shared/lib/list-query";
import type { ApiListPage, ListRequestCounter } from "@/shared/lib/list-query";
import type { Project, ProjectList, ProjectQuery } from "../model";
import { listProjectsFixture, projects } from "./fixture";

type ProjectSummaryDto = components["schemas"]["ProjectSummaryDto"];
type ProjectDetailDto = components["schemas"]["ProjectDetailDto"];
type ProjectListDto = components["schemas"]["ProjectListResponseDto"];
type ProjectFeaturedDto = components["schemas"]["ProjectFeaturedResponseDto"];
type ProjectCategoryCounts = Readonly<Record<string, readonly { readonly id: string; readonly name: string; readonly count: number }[]>>;

const SORTS = {
  manual: { by: "order", order: "asc" },
  recent: { by: "startDate", order: "desc" },
  published: { by: "publishedAt", order: "desc" },
} as const;

function mapProject(dto: ProjectSummaryDto | ProjectDetailDto): Project {
  const detail = "links" in dto;
  return {
    publicId: dto.publicId,
    title: dto.title,
    ...(dto.summary !== undefined ? { summary: dto.summary } : {}),
    ...(detail && dto.overview !== undefined ? { overview: dto.overview } : {}),
    ...(detail && dto.contributions !== undefined ? { contributions: dto.contributions } : {}),
    ...(dto.coverUrl !== undefined ? { coverUrl: dto.coverUrl } : {}),
    ...(dto.participation !== undefined ? { participation: dto.participation } : {}),
    ...(dto.status !== undefined ? { status: dto.status } : {}),
    period: mapApiPeriod(dto.period) ?? {},
    roles: dto.roles,
    technologies: dto.technologies.map((technology) => technology.name),
    technologyIds: dto.technologies.map((technology) => technology.id),
    links: detail ? dto.links.map(mapApiLink) : [],
    related: detail ? dto.related.map(mapApiRelatedContent) : [],
    featuredWritings: detail ? (dto.featuredWritings ?? []).map((item) => ({
      publicId: item.publicId,
      type: item.type,
      ...(item.title !== undefined ? { title: item.title } : {}),
      ...(item.summary !== undefined ? { summary: item.summary } : {}),
      ...(item.excerpt !== undefined ? { excerpt: item.excerpt } : {}),
    })) : [],
    tags: detail ? (dto.tags ?? []).map((tag) => tag.name) : [],
    tagIds: detail ? (dto.tags ?? []).map((tag) => tag.id) : [],
    ...(dto.publishedAt !== undefined ? { publishedAt: dto.publishedAt } : {}),
    order: dto.order,
  };
}

function mapProjectList(data: ProjectListDto): ApiListPage<Project> {
  return {
    items: data.items.map(mapProject),
    total: data.total,
    offset: data.offset,
    limit: data.limit,
    categoryCounts: data.categoryCounts as ProjectCategoryCounts,
  };
}

function projectBaseParams(query: ProjectQuery) {
  const params = mapListQueryToApiParams({
    search: query.search,
    sort: query.sort,
    selections: {
      participation: query.participation ?? [],
      status: query.status ?? [],
      technology: query.technology ?? [],
    },
  }, {
    selectionParameters: {
      participation: "participations",
      status: "statuses",
      technology: "technologyIds",
    },
    searchParameter: "search",
    sortByParameter: "sortBy",
    sortOrderParameter: "sortOrder",
    sortValues: SORTS,
  });
  return {
    ...(params.has("search") ? { search: params.get("search")! } : {}),
    ...(params.getAll("participations").length ? { participations: params.getAll("participations") as ("individual" | "team")[] } : {}),
    ...(params.getAll("statuses").length ? { statuses: params.getAll("statuses") as ("in_progress" | "completed" | "on_hold")[] } : {}),
    ...(params.getAll("technologyIds").length ? { technologyIds: params.getAll("technologyIds") } : {}),
    sortBy: (params.get("sortBy") ?? "order") as "order" | "startDate" | "publishedAt",
    sortOrder: (params.get("sortOrder") ?? "asc") as "asc" | "desc",
  };
}

async function fetchProjectPage(
  client: PublicApiClient,
  query: ProjectQuery,
  request: Readonly<{ offset: number; limit: number }>,
): Promise<ApiListPage<Project>> {
  const data = await requestPublicApi<ProjectListDto>(() => client.GET("/api/v1/projects", {
    params: { query: { ...projectBaseParams(query), ...request } },
  }));
  return mapProjectList(data);
}

async function listProjectsApi(query: ProjectQuery = {}, requestCounter?: ListRequestCounter): Promise<ProjectList> {
  const client = createPublicApiClient();
  const counter = requestCounter ?? createListRequestCounter();
  const result = await fetchCompleteList({
    fetchPage: (request) => fetchProjectPage(client, query, request),
    requestCounter: counter,
  });
  return { items: result.items, total: result.total, categoryCounts: mapApiCategoryCounts(result.categoryCounts as ProjectCategoryCounts) };
}

async function getProjectMetadataApi(): Promise<ProjectList> {
  const client = createPublicApiClient();
  const requestCounter = createListRequestCounter();
  const page = await fetchListMetadata({
    fetchPage: (request) => fetchProjectPage(client, {}, request),
    unfiltered: false,
    requestCounter,
  });
  return {
    items: [],
    total: page.total,
    categoryCounts: mapApiCategoryCounts(page.categoryCounts as ProjectCategoryCounts),
  };
}

export async function listProjectMetadata(): Promise<ProjectList> {
  if (getDataMode() === "api") return getProjectMetadataApi();
  assertFixtureAdapter();
  return listProjectsFixture();
}

export async function listProjects(query: ProjectQuery = {}): Promise<ProjectList> {
  if (getDataMode() === "api") return listProjectsApi(query);
  assertFixtureAdapter();
  return listProjectsFixture(query);
}

const FEATURED_PROJECT_LIMIT = 3;

/** Published Home featured projects in Admin order, at most three. */
export async function listFeaturedProjects(): Promise<readonly Project[]> {
  if (getDataMode() !== "api") {
    assertFixtureAdapter();
    return [...projects].sort((left, right) => left.order - right.order).slice(0, FEATURED_PROJECT_LIMIT);
  }
  const client = createPublicApiClient();
  const data = await requestPublicApi<ProjectFeaturedDto>(() => client.GET("/api/v1/projects/featured", {}));
  return data.items.map(mapProject).slice(0, FEATURED_PROJECT_LIMIT);
}

/**
 * Featured projects for an optional page section. Any failure (an API that predates the route, a transport
 * error, bad configuration) is logged on the server and yields no section, so the page itself still renders.
 */
export async function listFeaturedProjectsOrEmpty(): Promise<readonly Project[]> {
  try {
    return await listFeaturedProjects();
  } catch (error) {
    // One plain line: the dev overlay and server logs show an object of undefined fields as `{}`.
    const fields = error instanceof Error ? error as Error & { kind?: unknown; status?: unknown; code?: unknown } : undefined;
    const detail = fields
      ? `${fields.name} kind=${String(fields.kind)} status=${String(fields.status)} code=${String(fields.code)}: ${fields.message}`
      : `non-error ${typeof error}`;
    console.error(`Featured projects unavailable; hiding the section. ${detail}`);
    return [];
  }
}

async function loadProject(publicId: string): Promise<Project | null> {
  if (getDataMode() !== "api") {
    assertFixtureAdapter();
    return projects.find((project) => project.publicId === publicId) ?? null;
  }

  const client = createPublicApiClient();
  try {
    const data = await requestPublicApi<ProjectDetailDto>(() => client.GET("/api/v1/projects/{publicId}", {
      params: { path: { publicId } },
    }));
    return mapProject(data);
  } catch (error) {
    if (isPublicApiNotFound(error)) return null;
    throw error;
  }
}

/** Cached per request, so a detail page's metadata and body share one API call. */
export const getProject = cache(loadProject);
