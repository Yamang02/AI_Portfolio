import { describe, expect, it } from "vitest";
import { selectRepresentativeTeachingOrganizations, selectResumeRoleSections } from "./index";

describe("Resume composition helpers", () => {
  it("selects configured keys in setting order, silently skipping missing and NULL keys", () => {
    const keysByRole = {
      developer: ["projects", "learning", "work"],
      educator: ["teaching"],
      entrepreneur: ["ventures"],
    } as const;
    const sections = [
      { id: "section-work", key: "work", title: "Work" },
      { id: "section-projects", key: "projects", title: "Projects" },
      { id: "section-ventures", key: "ventures", title: "Ventures" },
      { id: "section-no-key", key: null, title: "No key" },
    ];
    expect(selectResumeRoleSections(sections, "developer", keysByRole))
      .toEqual([sections[1], sections[0]]);
  });

  it("intersects saved organization references with public Teaching statistics in saved order", () => {
    const publicOrganizations = [
      { id: "2", name: "Teaching Org B" },
      { id: "1", name: "Teaching Org A" },
    ];
    const resumeReferences = [
      { id: "1", name: "Resume Org A" },
      { id: "3", name: "Resume Only Org" },
      { id: "2", name: "Resume Org B" },
      { id: "1", name: "Duplicate Org A" },
    ];
    expect(selectRepresentativeTeachingOrganizations(publicOrganizations, resumeReferences)).toEqual([
      publicOrganizations[1], publicOrganizations[0],
    ]);
  });
});
