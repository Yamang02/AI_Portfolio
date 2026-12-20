import "server-only";
import { cache } from "react";
import type { components } from "@/shared/api/generated/public-api";
import { assertFixtureAdapter } from "@/entities/common/api";
import { createPublicApiClient, isPublicApiNotFound, requestPublicApi } from "@/shared/api";
import { getDataMode } from "@/shared/config";
import { RESUME_ROLE_SECTION_CONFIG } from "@/shared/config/resume-section-keys";
import { TEACHING_REPRESENTATIVE_ORGANIZATION_SECTION_KEY } from "@/shared/config/resume-section-keys";
import type { ResumePage } from "../model";
import { resumePages } from "./fixture";
import { getResumeSectionOrganizations, mapApiResume } from "./mapping";

const getResumeReadModel = cache(async () => {
  const client = createPublicApiClient();
  return requestPublicApi<components["schemas"]["ResumeReadModelDto"]>(
    () => client.GET("/api/v1/resume", {}),
  );
});

function getFixtureResumePage(page: ResumePage["page"]): ResumePage | null {
  assertFixtureAdapter();
  const result = resumePages.find((resumePage) => resumePage.page === page) ?? null;
  if (!result || page !== "timeline") return result;
  const projects = resumePages.find((resumePage) => resumePage.page === "developer")?.sections.find((section) => section.id === "projects");
  return projects ? { ...result, sections: [...result.sections, projects] } : result;
}

export async function getResumePage(page: ResumePage["page"]): Promise<ResumePage | null> {
  if (getDataMode() === "fixture") return getFixtureResumePage(page);
  try {
    const readModel = await getResumeReadModel();
    return mapApiResume(readModel, page, RESUME_ROLE_SECTION_CONFIG);
  } catch (error) {
    if (isPublicApiNotFound(error)) return null;
    throw error;
  }
}

export async function getTeachingRepresentativeOrganizations() {
  if (getDataMode() === "fixture") return [];
  try {
    const readModel = await getResumeReadModel();
    return getResumeSectionOrganizations(readModel.sections, TEACHING_REPRESENTATIVE_ORGANIZATION_SECTION_KEY);
  } catch (error) {
    // No public Resume means no representative organizations; Teaching itself still renders.
    if (isPublicApiNotFound(error)) return [];
    throw error;
  }
}
