// Railway IaC for the services built from this repository (Config as Code is retired on 2027-01-01).
// The Yamang_Portfolio project spans two repositories, so each owns a named partial:
// this file manages `public-api` and `public-web`; Portfolio_Admin manages `admin` and `backup`.
// Postgres is intentionally not managed by IaC, so no plan can delete or recreate it.
// Variables stay owned by Railway (secrets and environment values); this file never holds values.
// Run plan/apply against production only. Procedure: docs/dev/deploy.md#railway-iac
import { defineRailway, github, project, service } from "railway/iac";

export const partial = "public";

const REPO = "Yamang02/AI_Portfolio";
const REGION = "asia-southeast1-eqsg3a";
const WORKSPACE_FILES = ["package.json", "pnpm-lock.yaml", "pnpm-workspace.yaml"];

export default defineRailway((ctx) => {
  if (!ctx.isEnvironment("production")) {
    throw new Error("Only the production environment is managed by IaC for now.");
  }

  // Private: reachable only on Railway's internal network (no domain).
  const publicApi = service("public-api", {
    source: github(REPO, { branch: "main" }),
    build: {
      builder: "DOCKERFILE",
      dockerfilePath: "apps/public-api/Dockerfile",
      watchPatterns: ["apps/public-api/**", ...WORKSPACE_FILES],
    },
    healthcheck: "/api/v1/health/ready",
    replicas: { [REGION]: 1 },
  });

  const publicWeb = service("public-web", {
    source: github(REPO, { branch: "main" }),
    build: {
      builder: "DOCKERFILE",
      dockerfilePath: "apps/public-web/Dockerfile",
      watchPatterns: ["apps/public-web/**", ...WORKSPACE_FILES],
    },
    healthcheck: "/health",
    replicas: { [REGION]: 1 },
    networking: {
      customDomains: { "portfolio.yamang02.com": {} },
      serviceDomains: { "public-web-production-8fa45d89.up.railway.app": {} },
    },
  });

  return project("Yamang_Portfolio", {
    variables: { managed: false },
    resources: [publicApi, publicWeb],
  });
});
