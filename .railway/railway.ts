import { defineRailway, github, project, service } from "railway/iac";

export const partial = "public";

const REPO = "Yamang02/AI_Portfolio";
const REGION = "asia-southeast1-eqsg3a";
const WORKSPACE_FILES = ["package.json", "pnpm-lock.yaml", "pnpm-workspace.yaml"];

export default defineRailway((ctx) => {
  if (!ctx.isEnvironment("production")) {
    throw new Error("Only the production environment is managed by IaC for now.");
  }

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
