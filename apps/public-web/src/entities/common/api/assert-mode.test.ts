import { describe, expect, it } from "vitest";
import { assertFixtureMode } from "./assert-mode";

describe("fixture adapter mode boundary", () => {
  it("fails explicitly in API mode instead of substituting fixture data", () => {
    expect(() => assertFixtureMode("fixture")).not.toThrow();
    expect(() => assertFixtureMode("api")).toThrow(/cannot serve data/i);
  });
});
