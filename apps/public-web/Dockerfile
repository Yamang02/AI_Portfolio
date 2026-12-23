# Public Web image (Next.js standalone). Build from the repository root: docker build -f apps/public-web/Dockerfile .
# PUBLIC_WEB_SITE_ORIGIN is read at build time too (prerendered pages, robots), so it is a build argument as well.
FROM node:24-slim AS base
ENV PNPM_HOME=/pnpm PATH=/pnpm:$PATH COREPACK_ENABLE_DOWNLOAD_PROMPT=0 NEXT_TELEMETRY_DISABLED=1
RUN corepack enable
WORKDIR /app

FROM base AS build
ARG PUBLIC_WEB_SITE_ORIGIN
# Where the licensed REATIC font files live (see docs/dev/deploy.md). Rewrites are fixed at build time.
ARG PUBLIC_WEB_REATIC_FONT_ORIGIN
ARG NEXT_PUBLIC_GA_MEASUREMENT_ID
ENV PUBLIC_WEB_SITE_ORIGIN=$PUBLIC_WEB_SITE_ORIGIN PUBLIC_WEB_REATIC_FONT_ORIGIN=$PUBLIC_WEB_REATIC_FONT_ORIGIN \
  NEXT_PUBLIC_GA_MEASUREMENT_ID=$NEXT_PUBLIC_GA_MEASUREMENT_ID \
  PUBLIC_WEB_STANDALONE=1 NODE_ENV=production
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./
COPY apps/public-web/package.json apps/public-web/
RUN pnpm install --frozen-lockfile --filter public-web... --prod=false
COPY apps/public-web apps/public-web
RUN pnpm --filter public-web run build

FROM node:24-slim AS runtime
ARG PUBLIC_WEB_SITE_ORIGIN
ENV NODE_ENV=production NEXT_TELEMETRY_DISABLED=1 HOSTNAME=0.0.0.0 PORT=3000 \
  PUBLIC_WEB_SITE_ORIGIN=$PUBLIC_WEB_SITE_ORIGIN PUBLIC_WEB_DATA_ADAPTER=api
WORKDIR /app
COPY --from=build --chown=node:node /app/apps/public-web/.next/standalone ./
COPY --from=build --chown=node:node /app/apps/public-web/.next/static ./apps/public-web/.next/static
COPY --from=build --chown=node:node /app/apps/public-web/public ./apps/public-web/public
USER node
EXPOSE 3000
CMD ["node", "apps/public-web/server.js"]
