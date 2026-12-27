# NestJS framework reference

Documentation reviewed 2026-12-27. Official release notes at that date listed Nest v12.7.6. Use this file as a navigation and compatibility aid, not as a requirement to upgrade existing projects.

## Version and tooling gate

- Check installed packages and lockfile first. v12 framework packages are ESM; a CommonJS application may continue on a compatible Node.js runtime with `require(esm)`. The runtime requirements differ from the CLI/schematics requirements. Verify exact Node.js and compiler compatibility against migration guide and deployment runtime.
- v12-generated projects can use ESM or CommonJS; generated ESM projects default to Vitest, CommonJS to Jest, and generated projects use oxlint. Existing test runners, lint tools and application module formats may remain valid. Do not assume a repository uses the current scaffold's defaults.
- v12 includes Standard Schema request validation and response serialization support, alongside class-based validation. Confirm the installed exports before using `StandardSchemaValidationPipe`, parameter `schema` options, or `StandardSchemaSerializerInterceptor`. Use compatible custom pipes/schema integration or class-validator when working on older applications.
- For migration tasks inspect the official guide and release notes for Node/TS/toolchain, module identity and lifecycle changes, HTTP routing and adapter-specific behavior, config and companion package compatibility. Prefer an authorized dry-run before approved migrations where the installed tooling supports it. Do not use `nest upgrade` as part of ordinary feature development.
- For v11 migration, Express 5 and Fastify 5 changes may require route-pattern, middleware, query parsing, and plugin review. Confirm actual adapter versions rather than inferring behavior from Nest major alone.
- Dynamic module identity/configuration can differ between versions; inspect behavior and avoid repeated initialization of a singleton resource. Do not change module-ID algorithms solely to hide duplicate registration.
- Hybrid microservices do not inherit the HTTP application's global enhancer configuration by default. Verify `inheritAppConfig` and registration timing. Current v12 documents deferred initialization of connected microservices; do not assume it exists in prior releases. Verify shutdown coordination if HTTP handlers call the application's own connected transports.
- v12 adds support for request-scoped websocket gateways; semantics are connection-scoped rather than per incoming message. Previous majors have different restrictions. Keep shared resources singleton where possible.
- Test production-relevant adapter behavior and current patch-specific changes before a migration.

Sources:
- [Official migration documentation (source repository)](https://github.com/nestjs/docs.nestjs.com/blob/master/content/migration.md)
- [Official release notes](https://github.com/nestjs/nest/releases)
- [Nest documentation](https://docs.nestjs.com/)
- [Dynamic modules](https://docs.nestjs.com/fundamentals/dynamic-modules)
- [Hybrid applications](https://docs.nestjs.com/faq/hybrid-application)
- [Injection scopes](https://docs.nestjs.com/fundamentals/injection-scopes)

## Framework API references by concern

Consult the chapter that matches the change. Use versioned docs or the official repository at the relevant release when current documentation describes unavailable APIs.

- Module graph, DI, runtime metadata and circular imports: [Modules](https://docs.nestjs.com/modules), [Providers](https://docs.nestjs.com/providers), [Custom providers](https://docs.nestjs.com/fundamentals/custom-providers), [Circular dependencies](https://docs.nestjs.com/fundamentals/circular-dependency), [Common errors](https://docs.nestjs.com/faq/common-errors).
- HTTP response and pipeline: [Controllers](https://docs.nestjs.com/controllers), [Request lifecycle](https://docs.nestjs.com/faq/request-lifecycle), [Execution context](https://docs.nestjs.com/fundamentals/execution-context), [Guards](https://docs.nestjs.com/guards), [Pipes](https://docs.nestjs.com/pipes), [Interceptors](https://docs.nestjs.com/interceptors), [Exception filters](https://docs.nestjs.com/exception-filters).
- Runtime validation and API contracts: [Validation](https://docs.nestjs.com/techniques/validation), [Serialization](https://docs.nestjs.com/techniques/serialization), [Swagger/OpenAPI](https://docs.nestjs.com/openapi/introduction), [Swagger CLI plugin](https://docs.nestjs.com/openapi/cli-plugin).
- Security: [Authentication](https://docs.nestjs.com/security/authentication), [Authorization](https://docs.nestjs.com/security/authorization), [Passport](https://docs.nestjs.com/recipes/passport), [Rate limiting](https://docs.nestjs.com/security/rate-limiting), [Raw body](https://docs.nestjs.com/faq/raw-body). Read the relevant adapter's documentation for proxy, CORS, cookies and parsing behavior.
- Operations: [Configuration](https://docs.nestjs.com/techniques/configuration), [Lifecycle events](https://docs.nestjs.com/fundamentals/lifecycle-events), [Observability](https://docs.nestjs.com/observability/overview).
- Optional integrations: [Caching](https://docs.nestjs.com/techniques/caching), [Queues](https://docs.nestjs.com/techniques/queues), [GraphQL](https://docs.nestjs.com/graphql/quick-start), [Microservices](https://docs.nestjs.com/microservices/basics), [WebSocket gateways](https://docs.nestjs.com/websockets/gateways).
- [Testing](https://docs.nestjs.com/fundamentals/testing): provider overrides, initialized E2E application, scoped resolution, matching platform adapter, and global enhancer overrides.

## Practical examples of review decisions

- A service is registered in both its owning feature module and consumers. Keep it registered in its owner, export its intended token, and import the owner from consumers. Verify shared instance and successful bootstrap.
- A guard checks an unparsed request body before validation. Validate the security-critical inputs before use, or enforce the resource-level decision in the use case after pipes run.
- A DTO is passed to an ORM update unchanged. Explicitly select mutable fields, prevent role/tenant/membership updates through unwanted properties, test extra and unauthorized fields.
- A singleton service writes `this.currentUser` during handling. Pass actor through the call or use established request-context plumbing; test overlapping requests.
- A filter returns 200 on all exceptions. Preserve documented domain/transport error mapping and default unexpected-failure handling; test public error payload and status.
- A hybrid service inherits no HTTP enhancers. Verify installed version's registration behavior, register transport-appropriate guards and validation, and test each entry point.
