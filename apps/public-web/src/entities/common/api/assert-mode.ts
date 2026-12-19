export function assertFixtureMode(mode: "fixture" | "api"): void {
  if (mode !== "fixture") {
    throw new Error(`Fixture adapter cannot serve data while PUBLIC_WEB_DATA_ADAPTER=${mode}.`);
  }
}
