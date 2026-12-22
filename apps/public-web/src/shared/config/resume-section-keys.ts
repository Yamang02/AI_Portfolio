// These are environment independent Web composition keys supplied by Admin.
export const RESUME_ROLE_SECTION_CONFIG = {
  developer: ["work", "projects", "learning", "certifications"],
  // Educator shows only the teaching licences, not the developer certificates (2026-12-20 JJ).
  educator: ["instructor-career", "teaching", "teaching-career", "teaching-certifications"],
  entrepreneur: ["entrepreneur-work", "entrepreneur-projects"],
} as const satisfies Readonly<Record<"developer" | "educator" | "entrepreneur", readonly string[]>>;

export const TEACHING_REPRESENTATIVE_ORGANIZATION_SECTION_KEY = "teaching-organizations";
