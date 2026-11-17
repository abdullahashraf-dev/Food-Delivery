/** @type {import('dependency-cruiser').IConfiguration} */
module.exports = {
  forbidden: [
    {
      name: 'no-circular',
      comment: 'Circular imports hide layer violations and make changes unsafe.',
      severity: 'error',
      from: { pathNot: '^src/models' },
      to: { circular: true, pathNot: '^src/models' },
    },
    {
      name: 'controllers-stay-thin',
      comment:
        'Controllers call one service and return a response. They do not touch the database, repositories, or entities.',
      severity: 'error',
      from: { path: '^src/controllers' },
      to: { path: '^src/(repositories|database|models)' },
    },
    {
      name: 'routes-only-wire-http',
      comment: 'Routes wire middleware and controllers. They do not call services or the database.',
      severity: 'error',
      from: { path: '^src/routes' },
      to: { path: '^src/(services|repositories|database|models)' },
    },
    {
      name: 'middlewares-no-data-access',
      comment:
        'Middleware authenticates through services. It does not import repositories, models, or the database.',
      severity: 'error',
      from: { path: '^src/middlewares' },
      to: { path: '^src/(repositories|database|models)' },
    },
    {
      name: 'mappers-no-data-access',
      comment:
        'Mappers format data. They read src/types/<module>, not repositories, services, or the database.',
      severity: 'error',
      from: { path: '^src/mappers' },
      to: { path: '^src/(database|services|controllers|routes|repositories)' },
    },
    {
      name: 'no-orm-outside-repositories',
      comment:
        'Only repositories talk to TypeORM at runtime. Other layers may import type-only EntityManager or entity types.',
      severity: 'error',
      from: { path: '^src/(controllers|services|routes|mappers|middlewares|types)' },
      to: {
        path: 'node_modules/typeorm',
        dependencyTypesNot: ['type-only'],
      },
    },
    {
      name: 'no-database-outside-repositories',
      comment: 'AppDataSource and query runners live in repositories (and database bootstrap).',
      severity: 'error',
      from: { path: '^src/(controllers|services|routes|mappers|middlewares|types)' },
      to: { path: '^src/database' },
    },
    {
      name: 'services-own-repository-only',
      comment:
        'A service uses only the repository file with the same name, in any folder. To read or change another module, call that module’s service, which calls its own repository. Do not import the repositories barrel.',
      severity: 'error',
      from: { path: '^src/services/([^/]+)\\.service\\.ts$' },
      to: {
        path: '^src/repositories',
        pathNot: '^src/repositories/$1\\.repository\\.ts$',
      },
    },
    {
      name: 'nested-services-own-repository-only',
      comment:
        'The same boundary for a service grouped in a folder. The file name is the module name, and that is the only repository file the service may import.',
      severity: 'error',
      from: { path: '^src/services/[^/]+/([^/]+)\\.service\\.ts$' },
      to: {
        path: '^src/repositories',
        pathNot: '^src/repositories/$1\\.repository\\.ts$',
      },
    },
    {
      name: 'repositories-own-types-only',
      comment: 'A repository may import only its own module types from src/types/<module> or src/types/shared.',
      severity: 'error',
      from: { path: '^src/repositories/([^/]+)\\.repository\\.ts$' },
      to: {
        path: '^src/types',
        pathNot: '^src/types/($1|shared)(?:/|$)',
      },
    },
    {
      name: 'types-stay-pure',
      comment:
        'Module types do not import repositories, services, controllers, routes, mappers, or middleware.',
      severity: 'error',
      from: { path: '^src/types' },
      to: { path: '^src/(repositories|services|controllers|routes|mappers|middlewares)' },
    },
    {
      name: 'services-do-not-skip-layers',
      comment: 'Services do not import controllers, routes, or middleware.',
      severity: 'error',
      from: { path: '^src/services' },
      to: { path: '^src/(controllers|routes|middlewares)' },
    },
    {
      name: 'repositories-do-not-import-upward',
      comment: 'Repositories do not import services, controllers, routes, mappers, or middleware.',
      severity: 'error',
      from: { path: '^src/repositories' },
      to: { path: '^src/(services|controllers|routes|mappers|middlewares)' },
    },
  ],
  options: {
    doNotFollow: {
      path: 'node_modules',
    },
    includeOnly: '^(src|node_modules/typeorm)',
    tsPreCompilationDeps: true,
    tsConfig: {
      fileName: 'tsconfig.json',
    },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default'],
      extensions: ['.ts', '.js', '.d.ts'],
    },
    reporterOptions: {
      text: {
        highlightFocused: true,
      },
    },
  },
};
