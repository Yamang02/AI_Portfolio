import "server-only";
import { assertFixtureAdapter } from "@/entities/common/api";
import { events } from "./fixture";

export async function getEvent(publicId: string) {
  assertFixtureAdapter();
  return events.find(e => e.publicId === publicId) ?? null;
}
