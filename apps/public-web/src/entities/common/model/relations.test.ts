import { expect, it } from "vitest";
import { activities } from "../../activity/api/fixture";
import { projects } from "../../project/api/fixture";
import { teachings } from "../../teaching/api/fixture";
import { writings } from "../../writing/api/fixture";
import { series } from "../../series/api/fixture";
import { events } from "../../event/api/fixture";

it("resolves every Related Content reference in both directions", () => {
  const groups = { project: projects, teaching: teachings, activity: activities, writing: writings };
  for (const [kind, items] of Object.entries(groups)) {
    for (const item of items) {
      for (const relation of item.related) {
        if (relation.kind === "event") {
          expect(events.some((candidate) => candidate.publicId === relation.publicId),
            `${kind}/${item.publicId} -> event/${relation.publicId}`).toBe(true);
          continue;
        }
        const target = groups[relation.kind].find((candidate) => candidate.publicId === relation.publicId);
        expect(target, `${kind}/${item.publicId} -> ${relation.kind}/${relation.publicId}`).toBeDefined();
        expect(target?.related.some((back) => back.kind === kind && back.publicId === item.publicId)).toBe(true);
      }
    }
  }
});

it("keeps Series order and membership consistent in both directions", () => {
  for (const collection of series) {
    collection.writingIds.forEach((id, index) => {
      const writing = writings.find((item) => item.publicId === id);
      expect(writing?.series.find((item) => item.publicId === collection.publicId)?.order).toBe(index + 1);
    });
  }
  for (const writing of writings) {
    for (const membership of writing.series) {
      expect(series.find((item) => item.publicId === membership.publicId)?.writingIds[membership.order - 1])
        .toBe(writing.publicId);
    }
  }
});
