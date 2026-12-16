import "server-only";
import type { ProjectQuery } from "../model";
import { assertFixtureAdapter } from "@/entities/common/api";
import { listProjectsFixture, projects } from "./fixture";

export async function listProjects(query: ProjectQuery = {}) {
  assertFixtureAdapter();
  return listProjectsFixture(query);
}

export async function getProject(publicId: string) {
  assertFixtureAdapter();
  return projects.find(p => p.publicId === publicId) ?? null;
}
