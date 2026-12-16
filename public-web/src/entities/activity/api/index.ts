import "server-only";
import { assertFixtureAdapter } from "@/entities/common/api";
import { activities } from "./fixture";

export async function getActivity(publicId: string) {
  assertFixtureAdapter();
  return activities.find(a => a.publicId === publicId) ?? null;
}
