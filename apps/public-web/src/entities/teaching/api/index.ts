import "server-only";
import type { TeachingQuery } from "../model";
import { assertFixtureAdapter } from "@/entities/common/api";
import { listTeachingFixture, teachings } from "./fixture";

export async function listTeaching(query: TeachingQuery = {}) {
  assertFixtureAdapter();
  return listTeachingFixture(query);
}

export async function getTeaching(publicId: string) {
  assertFixtureAdapter();
  return teachings.find(t => t.publicId === publicId) ?? null;
}
