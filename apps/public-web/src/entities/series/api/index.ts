import "server-only";
import { assertFixtureAdapter } from "@/entities/common/api";
import { series } from "./fixture";

export async function getSeries(publicId: string) {
  assertFixtureAdapter();
  return series.find(s => s.publicId === publicId) ?? null;
}

export async function listSeries() {
  assertFixtureAdapter();
  return series;
}
