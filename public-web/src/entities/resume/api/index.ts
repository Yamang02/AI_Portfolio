import "server-only";
import type { ResumePage } from "../model";
import { assertFixtureAdapter } from "@/entities/common/api";
import { resumePages } from "./fixture";

export async function getResumePage(page: ResumePage["page"]) {
  assertFixtureAdapter();
  return resumePages.find(p => p.page === page) ?? null;
}
