import "server-only";
import type { ResumePage } from "../model";
import { assertFixtureAdapter } from "@/entities/common/api";
import { resumePages } from "./fixture";

export async function getResumePage(page: ResumePage["page"]) {
  assertFixtureAdapter();
  const result = resumePages.find(p => p.page === page) ?? null;
  if (!result || page !== "timeline") return result;
  const projects = resumePages.find(p => p.page === "developer")?.sections.find(s => s.id === "projects");
  return projects ? { ...result, sections: [...result.sections, projects] } : result;
}
