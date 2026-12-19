import { describe, expect, it } from "vitest";
import { projectOptionLabel } from "./labels";

describe("project option labels", () => {
  it("translates participation and status values and leaves other groups as given", () => {
    expect(projectOptionLabel("participation", "individual", "individual")).toBe("개인");
    expect(projectOptionLabel("participation", "team", "team")).toBe("팀");
    expect(projectOptionLabel("status", "in_progress", "in_progress")).toBe("진행 중");
    expect(projectOptionLabel("status", "on_hold", "on_hold")).toBe("보류");
    expect(projectOptionLabel("technology", "12", "TypeScript")).toBe("TypeScript");
    expect(projectOptionLabel("status", "unknown", "unknown")).toBe("unknown");
  });
});
