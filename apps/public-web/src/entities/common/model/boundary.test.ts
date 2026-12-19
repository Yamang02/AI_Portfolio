import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

it("keeps shared independent of entities and guards every server entry", () => {
  function files(directory: string): string[] {
    return readdirSync(directory, { withFileTypes: true }).flatMap(entry =>
      entry.isDirectory() ? files(join(directory, entry.name)) : [join(directory, entry.name)]);
  }
  for (const file of files("src/shared").filter(name => /\.[cm]?[jt]sx?$/.test(name))) {
    expect(readFileSync(file,
      "utf8")).not.toMatch(/(?:from\s*|import\s*\()\s*["'][^"']*(?:@\/entities|(?:\.\.\/)+entities)/);
  }
  for (const slice of ["project", "teaching", "activity", "event", "writing", "series", "resume"]) {
    expect(readFileSync(`src/entities/${slice}/api/index.ts`, "utf8")).toContain('import "server-only"');
  }
});
