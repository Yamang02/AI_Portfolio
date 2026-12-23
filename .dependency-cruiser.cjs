const API = 'apps/public-api/src';
const WEB = 'apps/public-web/src';
const APP = 'apps/public-web/app';

const FRAMEWORK =
  '(^(@nestjs|express|drizzle-orm|pg|class-validator|class-transformer)(/|$)|' +
  'node_modules/(@nestjs|express|drizzle-orm|pg|class-validator|class-transformer)(/|$))';
const DB = `(^${API}/database/|(^|node_modules/)(drizzle-orm|pg)(/|$))`;

module.exports = {
  forbidden: [
    {
      name: 'b1-read-port-no-framework',
      severity: 'error',
      from: { path: `^${API}/modules/[^/]+/[^/]+/[^/]+\\.read-port\\.ts$` },
      to: { path: `(${FRAMEWORK}|^${API}/(database|http)/)` },
    },
    {
      name: 'b1-types-no-framework',
      severity: 'error',
      from: {
        path: `^${API}/modules/([^/]+/[^/]+/[^/]+\\.(types|read-model)|[^/]+/[^/]+\\.types)\\.ts$`,
      },
      to: { path: `(${FRAMEWORK}|^${API}/(database|http)/)` },
    },

    {
      name: 'b2-queries-no-adapter',
      severity: 'error',
      from: { path: `^${API}/modules/[^/]+/[^/]+/[^/]+\\.queries\\.ts$` },
      to: { path: `(${DB}|drizzle-[^/]+\\.adapter\\.ts$)` },
    },
    {
      name: 'b2-shared-application-no-persistence',
      severity: 'error',
      from: { path: `^${API}/shared/application/` },
      to: { path: DB },
    },

    {
      name: 'b3-module-cross-import-index-only',
      severity: 'error',
      from: { path: `^${API}/modules/([^/]+)/([^/]+)/` },
      to: {
        path: `^${API}/modules/[^/]+/[^/]+/.+`,
        pathNot: [
          `^${API}/modules/$1/$2/`,
          `^${API}/modules/[^/]+/shared/`,
          `^${API}/modules/[^/]+/[^/]+/index\\.ts$`,
          '\\.module\\.ts$',
        ],
      },
    },
    {
      name: 'b3-outside-module-internal',
      severity: 'error',
      from: { path: `^${API}/`, pathNot: [`^${API}/modules/`, `^${API}/shared/`] },
      to: {
        path: `^${API}/modules/[^/]+/[^/]+/.+`,
        pathNot: [
          `^${API}/modules/[^/]+/shared/`,
          `^${API}/modules/[^/]+/[^/]+/index\\.ts$`,
          '\\.module\\.ts$',
        ],
      },
    },
    {
      name: 'b3-shared-no-modules',
      severity: 'error',
      from: { path: `^${API}/shared/` },
      to: { path: `^${API}/modules/` },
    },
    {
      name: 'b3-infra-no-modules',
      severity: 'error',
      from: { path: `^${API}/(database|http|config)/` },
      to: { path: `^${API}/modules/` },
    },

    {
      name: 'b4-group-shared-within-group',
      severity: 'error',
      from: { path: `^${API}/modules/([^/]+)/` },
      to: {
        path: `^${API}/modules/[^/]+/shared/`,
        pathNot: `^${API}/modules/$1/shared/`,
      },
    },
    {
      name: 'b4-group-shared-outside-modules',
      severity: 'error',
      from: { path: `^${API}/`, pathNot: `^${API}/modules/` },
      to: { path: `^${API}/modules/[^/]+/shared/` },
    },

    {
      name: 'b5-controller-no-db',
      severity: 'error',
      from: { path: `^${API}/modules/[^/]+/[^/]+/[^/]+\\.controller\\.ts$` },
      to: { path: `(${DB}|drizzle-[^/]+\\.adapter\\.ts$)` },
    },

    {
      name: 'f3-shared-no-domain',
      severity: 'error',
      from: { path: `^${WEB}/shared/` },
      to: { path: `(^${WEB}/(entities|features|widgets|views)/|^${APP}/)` },
    },
    {
      name: 'f1-entities-no-upper-layers',
      severity: 'error',
      from: { path: `^${WEB}/entities/` },
      to: { path: `(^${WEB}/(features|widgets|views)/|^${APP}/)` },
    },
    {
      name: 'f1-features-no-upper-layers',
      severity: 'error',
      from: { path: `^${WEB}/features/` },
      to: { path: `(^${WEB}/(widgets|views)/|^${APP}/)` },
    },
    {
      name: 'f1-widgets-no-upper-layers',
      severity: 'error',
      from: { path: `^${WEB}/widgets/` },
      to: { path: `(^${WEB}/views/|^${APP}/)` },
    },
    {
      name: 'f1-views-no-app',
      severity: 'error',
      from: { path: `^${WEB}/views/` },
      to: { path: `^${APP}/` },
    },

    {
      name: 'f2-slice-index-only',
      severity: 'error',
      from: { path: `^${WEB}/(views|widgets|features|entities)/([^/]+)/` },
      to: {
        path: `^${WEB}/(views|widgets|features|entities|shared)/[^/]+/.+`,
        pathNot: [
          `^${WEB}/$1/$2/`,
          `^${WEB}/(views|widgets|features|entities|shared)/[^/]+/index\\.tsx?$`,
          `^${WEB}/(views|widgets|features|entities)/[^/]+/(api|model|ui)/index\\.tsx?$`,
          `^${WEB}/shared/lib/[^/]+/index\\.tsx?$`,
        ],
      },
    },
    {
      name: 'f2-app-slice-index-only',
      severity: 'error',
      from: { path: `^${APP}/` },
      to: {
        path: `^${WEB}/(views|widgets|features|entities|shared)/[^/]+/.+`,
        pathNot: [
          `^${WEB}/(views|widgets|features|entities|shared)/[^/]+/index\\.tsx?$`,
          `^${WEB}/(views|widgets|features|entities)/[^/]+/(api|model|ui)/index\\.tsx?$`,
          `^${WEB}/shared/lib/[^/]+/index\\.tsx?$`,
        ],
      },
    },

    {
      name: 'no-cross-app-imports-web-to-api',
      severity: 'error',
      from: { path: '^apps/public-web/' },
      to: { path: '^apps/public-api/' },
    },
    {
      name: 'no-cross-app-imports-api-to-web',
      severity: 'error',
      from: { path: '^apps/public-api/' },
      to: { path: '^apps/public-web/' },
    },
    {
      name: 'no-circular',
      severity: 'error',
      from: {},
      to: { circular: true },
    },
  ],
  options: {
    doNotFollow: { path: 'node_modules' },
    exclude: {
      path: '(\\.(spec|test)\\.tsx?$|\\.css$|\\.(png|jpe?g|gif|svg|webp|ico)$|shared/api/generated/)',
    },
    tsPreCompilationDeps: true,
    skipAnalysisNotInRules: true,
    preserveSymlinks: true,
    tsConfig: { fileName: 'apps/public-web/tsconfig.json' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types', 'react-server'],
    },
  },
};
