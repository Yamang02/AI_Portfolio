import { readFileSync } from "node:fs";
import { expect, it } from "vitest";

it("keeps API configuration and client modules behind the server-only import guard", () => {
  for (const file of ["src/shared/config/index.ts", "src/shared/api/index.ts", "src/shared/api/client.ts"]) {
    expect(readFileSync(file, "utf8"), file).toContain('import "server-only"');
  }
  expect(readFileSync("src/shared/api/generated/public-api.d.ts", "utf8"))
    .not.toContain("PUBLIC_API_BASE_URL");
});
