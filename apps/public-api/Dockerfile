# Public API image. Build from the repository root: docker build -f apps/public-api/Dockerfile .
FROM node:24-slim AS base
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH COREPACK_ENABLE_DOWNLOAD_PROMPT=0
RUN corepack enable
WORKDIR /app

FROM base AS build
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/public-api/package.json apps/public-api/
RUN pnpm install --frozen-lockfile --filter public-api...
COPY apps/public-api apps/public-api
RUN pnpm --filter public-api run build

FROM base AS production-deps
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/public-api/package.json apps/public-api/
RUN pnpm install --frozen-lockfile --prod --filter public-api...

FROM node:24-slim AS runtime
ENV NODE_ENV=production
WORKDIR /app/apps/public-api
COPY --from=production-deps /app/node_modules /app/node_modules
COPY --from=production-deps /app/apps/public-api/node_modules ./node_modules
COPY apps/public-api/package.json ./
COPY --from=build /app/apps/public-api/dist ./dist
USER node
EXPOSE 43101
CMD ["node", "dist/main.js"]
