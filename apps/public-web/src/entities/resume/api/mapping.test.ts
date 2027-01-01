import type { components } from "@/shared/api/generated/public-api";
import { describe, expect, it, vi } from "vitest";
vi.mock("server-only", () => ({}));
import { getResumeSectionOrganizations, mapApiResume } from "./mapping";

function apiDate(value: string, precision: "year" | "month" | "day"): components["schemas"]["ResumePartialDateDto"] {
  return { value, precision };
}

const readModel: components["schemas"]["ResumeReadModelDto"] = {
  name: "Public Name",
  headline: "Public headline",
  summary: "Public summary",
  roleIntros: { developer: "Developer intro" },
  links: [{ url: "https://example.org/profile" }],
  characterAssetUrl: "https://cdn.example.org/character.png",
  sections: [
    { id: "section-work", key: "work", type: "work", title: "경력", groups: [{ rows: [{ kind: "work", title: "Developer", period: { start: apiDate("2022", "year") } }] }] },
    { id: "section-projects", key: "projects", type: "project", title: "Projects", layout: "cards", groups: [{ rows: [{ kind: "project", title: "Project", publicId: "project-public", period: { end: apiDate("2024-03", "month") }, showPeriod: false, showCount: false, showDuration: true, performance: { count: 0, hours: 0 }, technologies: [{ id: "t-1", name: "TypeScript" }] }] }] },
    { id: "section-null", key: null, type: "other", title: "No stable key", groups: [{ rows: [{ kind: "work", title: "Unselected" }] }] },
    { id: "section-skills", key: "skills", type: "technology", title: "Skills", groups: [{ rows: [{ kind: "technology", title: "Should not render" }] }] },
  ],
  timeline: [
    { event: { publicId: "event-public", title: "Public Event", period: { start: apiDate("2023", "year") } }, rows: [
      { kind: "teaching", title: "Teaching", publicId: "teaching-public", period: { start: apiDate("2023-05", "month") }, organizations: [{ id: "org-1", name: "Public Org" }], roles: ["Teacher"] },
      { kind: "course", title: "Course", period: { end: apiDate("2023-06", "month") } },
      { kind: "academic", title: "Academic", period: { start: apiDate("2023", "year") } },
    ] },
    { rows: [{ kind: "project", title: "Undated project", publicId: "project-undated" }, { kind: "private-unknown", title: "Ignore unknown kind" }] },
  ],
};

describe("Resume API projection", () => {
  it("maps public fields, optional dates, display flags, course rows, safe links, and timeline groups", () => {
    const page = mapApiResume(readModel, "timeline");

    expect(page).toMatchObject({
      source: "api",
      name: "Public Name",
      headline: "Public headline",
      summary: "Public summary",
      imageUrl: "https://cdn.example.org/character.png",
      links: [{ label: "example.org", url: "https://example.org/profile" }],
    });
    expect(page.sections.map(({ title }) => title)).toEqual(["2023", "—"]);
    expect(page.sections[0]?.groups[0]).toMatchObject({
      event: { publicId: "event-public", title: "Public Event" },
      rows: [
        { kind: "teaching", href: "/teaching/teaching-public", organization: "Public Org", role: "Teacher" },
        { kind: "course", period: { end: { value: "2023-06", precision: "month" } } },
        { kind: "education", title: "Academic" },
      ],
    });
    expect(page.sections[1]?.groups[0]?.rows).toHaveLength(1);
    expect(page.sections[1]?.groups[0]?.rows[0]).toMatchObject({ kind: "project", href: "/projects/project-undated", period: {} });
    expect(page.sections.some(({ title }) => title === "Skills")).toBe(false);
    expect(JSON.stringify(page)).not.toContain("email");
  });

  it("shows the first organization and how many more on a row", () => {
    const page = mapApiResume({
      ...readModel,
      timeline: [{ rows: [{ kind: "teaching", title: "Shared", publicId: "teaching-shared", organizations: [
        { id: "org-1", name: "First Org" }, { id: "org-2", name: "Second Org" }, { id: "org-3", name: "Third Org" },
      ] }] }],
    }, "timeline");

    expect(page.sections.flatMap((section) => section.groups.flatMap((group) => group.rows))).toEqual([
      expect.objectContaining({ title: "Shared", organization: "First Org 외 2곳" }),
    ]);
  });

  it("keeps role selection unconfigured as a safe full timeline fallback", () => {
    const page = mapApiResume(readModel, "developer");

    expect(page.summary).toBe("Developer intro");
    expect(page.sections).toEqual([]);
    expect(page.timelineSections).toHaveLength(2);
    expect(page.showTimelineFallback).toBe(true);
  });

  it("passes an explicit section map to the shared selector when configured", () => {
    const page = mapApiResume(readModel, "developer", {
      developer: ["projects", "learning"],
      educator: [],
      entrepreneur: [],
    });

    expect(page.sections.map(({ key }) => key)).toEqual(["projects"]);
    expect(page.sections[0]?.groups[0]?.rows[0]).toMatchObject({
      period: { end: { value: "2024-03", precision: "month" } },
      showPeriod: false,
      showCount: false,
      showDuration: true,
      performance: { count: 0, hours: 0 },
      technologies: ["TypeScript"],
    });
    expect(page.showTimelineFallback).toBeUndefined();
  });

  it("uses only the configured organization section key and returns none when absent", () => {
    const sections = [{
      id: "section-orgs", key: "teaching-organizations", type: "organization",
      groups: [{ rows: [{ kind: "organization", title: "Org", reference: { id: "org-1", name: "Teaching Org" } }] }],
    }, ...readModel.sections];
    expect(getResumeSectionOrganizations(sections, "teaching-organizations")).toEqual([
      { id: "org-1", name: "Teaching Org" },
    ]);
    expect(getResumeSectionOrganizations(sections, "missing-key")).toEqual([]);
  });
  it("shows teaching sections newest first whatever order Admin saved", () => {
    const teaching = (title: string, start?: string) => ({
      kind: "teaching", title, ...(start ? { period: { start: apiDate(start, start.length > 7 ? "day" : "month") } } : {}),
    });
    const page = mapApiResume({
      ...readModel,
      sections: [
        { id: "section-teaching", key: "teaching", type: "teaching", title: "강의", groupBy: "event", groups: [
          { rows: [teaching("Old lecture", "2025-03")] },
          { rows: [teaching("Undated lecture")] },
          { event: { publicId: "event-a", title: "Event A", period: { start: apiDate("2026-11", "month") } },
            rows: [teaching("Event A day 1", "2026-11-02"), teaching("Event A day 2", "2026-11-20")] },
          { rows: [teaching("New lecture", "2026-12")] },
          { rows: [teaching("Mid lecture", "2026-06-15")] },
        ] },
        { id: "section-grouped", key: "teaching-career", type: "teaching", title: "그룹", groups: [
          { title: "강의", rows: [teaching("Group 1 old", "2024-01"), teaching("Group 1 new", "2026-01")] },
          { title: "멘토링", rows: [teaching("Group 2 newest", "2026-12")] },
        ] },
      ],
    }, "educator", { developer: ["work"], educator: ["teaching", "teaching-career"], entrepreneur: [] });

    const [flat, grouped] = page.sections;
    expect(flat?.groups.map((group) => group.event?.title ?? group.rows[0]?.title)).toEqual([
      "New lecture", "Event A", "Mid lecture", "Old lecture", "Undated lecture",
    ]);
    expect(grouped?.groups.map((group) => group.title)).toEqual(["강의", "멘토링"]);
    expect(grouped?.groups[0]?.rows.map(({ title }) => title)).toEqual(["Group 1 new", "Group 1 old"]);
    const developer = mapApiResume({ ...readModel, sections: [{ id: "section-work", key: "work", type: "work", title: "경력", groups: [
      { rows: [{ kind: "work", title: "Older work", period: { start: apiDate("2020", "year") } },
        { kind: "work", title: "Newer work", period: { start: apiDate("2022", "year") } }] },
    ] }] }, "developer", { developer: ["work"], educator: [], entrepreneur: [] });
    expect(developer.sections[0]?.groups[0]?.rows.map(({ title }) => title)).toEqual(["Older work", "Newer work"]);
  });
});
