import "server-only";
import type { WritingQuery } from "../model";
import { assertFixtureAdapter } from "@/entities/common/api";
import { listWritingFixture, writings } from "./fixture";

export async function listWriting(query: WritingQuery = {}) {
  assertFixtureAdapter();
  return listWritingFixture(query);
}

export async function getWriting(publicId: string) {
  assertFixtureAdapter();
  return writings.find(w => w.publicId === publicId) ?? null;
}
