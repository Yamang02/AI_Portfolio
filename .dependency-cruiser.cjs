// Boundary enforcement for AI_Portfolio (macro architecture design §3).
//
// Rules B1-B5 (public-api modules), F1-F3 (public-web FSD) and
// no-circular are checked by `pnpm run boundaries:check` in CI. Existing
// violations are frozen in .dependency-cruiser-known-violations.json
// (baseline); CI fails only on violations that are not in the baseline.
// The baseline must only shrink: regenerate it with
// `pnpm run boundaries:baseline` after fixing violations, and justify any
// growth in the PR description.
//
// Scope notes:
// - public-api modules are flat (controller / queries / read-port /
//   drizzle adapter / dto in one folder), so B1/B2/B5 map onto file
//   kinds instead of layer folders: read-ports and type files are the
//   pure layer (B1), *.queries.ts is the application layer (B2), and
//   controllers are the inbound adapters (B5).
// - public-web slices have index.ts public APIs, so F2 covers every
//   cross-slice import, including from the Next.js app/ routes (the
//   layer above views). Segment indexes (entities/<slice>/api/index.ts
//   etc.) also count as public APIs: with RSC, importing the slice
//   index from a client component would pull the server-only api
//   segment in. shared/lib/<name>/index.ts counts as well: shared is
//   segments, and each lib is its own library.
// - apps/profile is a separate non-FSD site and is not cruised.
// - Test files (*.spec.ts, *.test.ts(x)) and generated API types are
//   excluded: tests may reach module internals.

const API = 'apps/public-api/src';
const WEB = 'apps/public-web/src';
const APP = 'apps/public-web/app';

// Framework / infrastructure packages a pure layer must not depend on.
// Matches both the unresolved specifier and the pnpm-resolved path.
const FRAMEWORK =
  '(^(@nestjs|express|drizzle-orm|pg|class-validator|class-transformer)(/|$)|' +
  'node_modules/(@nestjs|express|drizzle-orm|pg|class-validator|class-transformer)(/|$))';
const DB = `(^${API}/database/|(^|node_modules/)(drizzle-orm|pg)(/|$))`;

/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    // ---- B1: read-ports / type files are pure ----
    {
      name: 'b1-read-port-no-framework',
      severity: 'error',
      comment: 'B1: read-port interfaces must not depend on frameworks or the DB layer.',
      from: { path: `^${API}/modules/[^/]+/[^/]+/[^/]+\\.read-port\\.ts$` },
      to: { path: `(${FRAMEWORK}|^${API}/(database|http)/)` },
    },
    {
      name: 'b1-types-no-framework',
      severity: 'error',
      comment: 'B1: module type/read-model files must not depend on frameworks or the DB layer.',
      from: {
        path: `^${API}/modules/([^/]+/[^/]+/[^/]+\\.(types|read-model)|[^/]+/[^/]+\\.types)\\.ts$`,
      },
      to: { path: `(${FRAMEWORK}|^${API}/(database|http)/)` },
    },

    // ---- B2: queries (application) depend on the read-port, not the adapter ----
    {
      name: 'b2-queries-no-adapter',
      severity: 'error',
      comment: 'B2: *.queries.ts must not import the drizzle adapter or DB directly.',
      from: { path: `^${API}/modules/[^/]+/[^/]+/[^/]+\\.queries\\.ts$` },
      to: { path: `(${DB}|drizzle-[^/]+\\.adapter\\.ts$)` },
    },
    {
      name: 'b2-shared-application-no-persistence',
      severity: 'error',
      comment:
        'B2: shared/application must not depend on persistence (database/, drizzle-orm, pg). SQL-builder helpers are the known baseline debt.',
      from: { path: `^${API}/shared/application/` },
      to: { path: DB },
    },

    // ---- B3: cross-module imports only through the module root index.ts ----
    {
      name: 'b3-module-cross-import-index-only',
      severity: 'error',
      comment:
        'B3: import another module only through its root index.ts. Group-shared targets are governed by B4; *.module.ts wiring is composition, not a boundary crossing.',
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
      comment: 'B3: code outside modules/ must not reach module internals.',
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
      comment: 'Shared code must not depend on feature modules at all (not even their index.ts).',
      from: { path: `^${API}/shared/` },
      to: { path: `^${API}/modules/` },
    },
    {
      name: 'b3-infra-no-modules',
      severity: 'error',
      comment: 'Database/http/config must not depend on feature modules.',
      from: { path: `^${API}/(database|http|config)/` },
      to: { path: `^${API}/modules/` },
    },

    // ---- B4: group shared only within its group ----
    {
      name: 'b4-group-shared-within-group',
      severity: 'error',
      comment: 'B4: modules/<group>/shared may be used only inside that group.',
      from: { path: `^${API}/modules/([^/]+)/` },
      to: {
        path: `^${API}/modules/[^/]+/shared/`,
        pathNot: `^${API}/modules/$1/shared/`,
      },
    },
    {
      name: 'b4-group-shared-outside-modules',
      severity: 'error',
      comment: 'B4: code outside modules/ must not use a group shared.',
      from: { path: `^${API}/`, pathNot: `^${API}/modules/` },
      to: { path: `^${API}/modules/[^/]+/shared/` },
    },

    // ---- B5: controllers call queries, never the DB directly ----
    {
      name: 'b5-controller-no-db',
      severity: 'error',
      comment: 'B5: controllers must not query the DB directly (database/, drizzle-orm, pg, drizzle adapter).',
      from: { path: `^${API}/modules/[^/]+/[^/]+/[^/]+\\.controller\\.ts$` },
      to: { path: `(${DB}|drizzle-[^/]+\\.adapter\\.ts$)` },
    },

    // ---- F1/F3: FSD layer direction (app > views > widgets > features > entities > shared) ----
    {
      name: 'f3-shared-no-domain',
      severity: 'error',
      comment: 'F3: shared must not know domain layers (entities/features/widgets/views/app).',
      from: { path: `^${WEB}/shared/` },
      to: { path: `(^${WEB}/(entities|features|widgets|views)/|^${APP}/)` },
    },
    {
      name: 'f1-entities-no-upper-layers',
      severity: 'error',
      comment: 'F1: entities may depend only on shared.',
      from: { path: `^${WEB}/entities/` },
      to: { path: `(^${WEB}/(features|widgets|views)/|^${APP}/)` },
    },
    {
      name: 'f1-features-no-upper-layers',
      severity: 'error',
      comment: 'F1: features may depend only on entities and shared.',
      from: { path: `^${WEB}/features/` },
      to: { path: `(^${WEB}/(widgets|views)/|^${APP}/)` },
    },
    {
      name: 'f1-widgets-no-upper-layers',
      severity: 'error',
      comment: 'F1: widgets may depend only on features, entities and shared.',
      from: { path: `^${WEB}/widgets/` },
      to: { path: `(^${WEB}/views/|^${APP}/)` },
    },
    {
      name: 'f1-views-no-app',
      severity: 'error',
      comment: 'F1: views must not depend on the Next.js app layer.',
      from: { path: `^${WEB}/views/` },
      to: { path: `^${APP}/` },
    },

    // ---- F2: cross-slice imports only through slice index ----
    {
      name: 'f2-slice-index-only',
      severity: 'error',
      comment:
        'F2: cross-slice imports only through the target slice index.ts(x) (shared/lib/<name>/index.ts counts as a public API).',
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
      comment: 'F2: Next.js app routes import slices only through their index.ts(x).',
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

    // ---- Cross-app and cycles ----
    {
      name: 'no-cross-app-imports-web-to-api',
      severity: 'error',
      comment: 'public-web must not import public-api source (generated API types are the contract).',
      from: { path: '^apps/public-web/' },
      to: { path: '^apps/public-api/' },
    },
    {
      name: 'no-cross-app-imports-api-to-web',
      severity: 'error',
      comment: 'public-api must not import public-web source.',
      from: { path: '^apps/public-api/' },
      to: { path: '^apps/public-web/' },
    },
    {
      name: 'no-circular',
      severity: 'error',
      comment: 'No circular dependencies (type-only cycles included via tsPreCompilationDeps).',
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
    // Keep pnpm symlinks unresolved so baseline entries for node_modules
    // targets stay stable across installs (no .pnpm store hash paths).
    preserveSymlinks: true,
    // @/* path alias lives in the public-web tsconfig; public-api uses
    // relative imports only, so one tsconfig covers both apps.
    tsConfig: { fileName: 'apps/public-web/tsconfig.json' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types', 'react-server'],
    },
  },
};
