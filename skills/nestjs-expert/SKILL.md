---
name: nestjs-expert
description: Design, implement, refactor, and review idiomatic NestJS backends. Use for Nest modules, controllers, providers, dependency injection, DTOs, guards, pipes, interceptors, exception filters, HTTP APIs, GraphQL, gateways, microservices, queues, configuration, persistence integrations, testing, bootstrapping, and migrations. Detect framework-specific antipatterns, security bypasses, lifecycle errors, and incompatible APIs while preserving existing project conventions.
---

# NestJS Expert

## Objective

Use Nest's module graph, dependency injection, execution pipeline, and application lifecycle deliberately. Build cohesive, testable features without bypassing framework guarantees or adding architecture for its own sake.

Apply the general principles from `backend-expert`, `typescript-expert`, and `state-machine-thinking` when available. This skill adds Nest-specific rules; it does not replace general security, data integrity, concurrency, or TypeScript verification.

## 1. Inspect before changing

- Read applicable `AGENTS.md`, package manifests and lockfiles, `nest-cli.json`, TypeScript/build settings, bootstrap entry points, test configuration, and existing architecture.
- Identify installed versions of `@nestjs/core`, `@nestjs/common`, platform adapters, CLI, companion packages, Node.js, TypeScript, RxJS, ORM, and test runner.
- Identify the application type: HTTP (Express, Fastify, or another supported adapter), GraphQL, gateway, microservice, standalone worker, or hybrid.
- Trace entry point → module registration → enhancers → controller/resolver/handler → provider → persistence/external dependencies → response.
- Inspect actual configured global guards, pipes, interceptors, filters, prefixes, versioning, and adapter settings. Verify module imports, exports, provider tokens, scopes, and affected consumers.
- Consult the official docs matching the installed major and package version for APIs that are new, version-sensitive, or unfamiliar. Read [version-sensitive guidance and official references](references/framework-reference.md) when introducing Nest APIs, updating dependencies, or working with non-HTTP transports.
- Do not silently upgrade Nest, change adapters, switch ESM/CJS, replace test/lint tooling, or introduce dependencies. Use existing project scripts.

## 2. Keep module boundaries meaningful

- Organize feature modules around cohesive business capabilities rather than placing all controllers, services, or persistence classes into global folders.
- Treat each module's exports as a public DI contract. Keep internal providers private; import the owning module instead of registering the same provider in consuming modules.
- Register controllers in `controllers`, services/custom providers in `providers`, dependency modules in `imports`, and only supported public providers/tokens/modules in `exports`.
- Keep the root module focused on composition. Keep shared infrastructure modules narrowly scoped; do not turn `SharedModule` or `CommonModule` into a universal dependency dump.
- Prefer explicit imports to `@Global()`. Reserve global modules for intentional, widely used infrastructure; register/configure them once where appropriate.
- Use static modules by default. Introduce dynamic modules only for actual configurable reuse. Follow the installed package's conventions for `register`, `forRoot`, `forFeature`, and their async variants; use `ConfigurableModuleBuilder` when supported and helpful.
- Verify whether repeated dynamic registration creates separate module/provider instances. Share a configuration/module definition deliberately when a single resource is intended.
- Avoid module and provider cycles. Extract the shared responsibility, reverse an inappropriate dependency, or orchestrate the use case outside the mutually dependent modules. Treat `forwardRef()` and `ModuleRef` workarounds as exceptions, not standard design.
- Avoid same-directory barrel imports for modules/providers/tokens that create runtime import cycles. Keep tokens separate from the module files that import their implementations.
- Preserve a modular monolith unless there is a justified operational or ownership reason for distribution. Do not impose DDD, CQRS, repository wrappers, or a rigid number of layers.

## 3. Use dependency injection and scopes correctly

- Prefer constructor injection with explicit dependencies. Avoid manually constructing container-managed providers, property injection as a default, service locators, hidden global state, and dependencies retrieved from the app instance throughout business code.
- Register providers under runtime class tokens or stable explicit tokens. Interfaces, type aliases, and type-only imports disappear at runtime: inject them with an explicit `@Inject(TOKEN)` binding. Keep runtime imports for DI classes and reflected DTO classes.
- Use `useValue` for values, `useClass` for a managed implementation, `useFactory` for computed/dependency-driven initialization, and `useExisting` to alias an already registered instance. Match factory arguments to `inject` order. Export the token when consumers live outside the module.
- Mark a dependency optional only when absence has a meaningful, tested fallback. Do not hide misconfiguration with `@Optional()`.
- Prefer singleton/default scope. Keep per-request data in method arguments or an established request context; never store identity, tenant, transaction, or mutable request data in shared provider fields.
- Request scope can propagate to consumers and controllers and increase allocation/latency. Use it only for a demonstrated per-request lifetime requirement. Transient scope is per consumer, not automatically per call or request.
- Keep long-lived connection pools, clients, scheduled handlers, and other infrastructure on the lifetime required by their integration. Check adapter/version restrictions before scoping gateways, strategies, or workers.
- On DI errors, inspect the missing token, registering module, export/import chain, actual runtime imports, provider scope, and circular file imports. Do not fix resolution by adding duplicate providers or making unrelated modules global.

## 4. Map responsibilities to the Nest execution pipeline

For HTTP, reason about this normal path:

`middleware → guards → inbound interceptors → pipes → controller/handler → called providers → outbound interceptors`

Uncaught failures can short-circuit to the exception layer. Guards, pipes, and incoming interceptors run broadly from global to controller to route scope; outgoing interceptors unwind from route to global scope. Exception filters are selected from the closest applicable scope outward, not chained. Parameter-pipe order differs from method-level ordering; verify exact ordering when relevant.

| Mechanism | Appropriate responsibility | Avoid |
|---|---|---|
| Middleware | Early adapter/request processing, request IDs | Route-metadata-dependent authorization or domain workflows |
| Guard | Authentication and access decision with execution context | DTO transformation, business mutation, trusting unvalidated input |
| Pipe | Boundary parsing and validation | Business authorization or persistence side effects |
| Interceptor | Around-handler telemetry, response mapping, scoped cross-cutting behavior | Hidden business operations, blanket retries, detached subscriptions |
| Exception filter | Translate uncaught failures to a transport-appropriate response | Turning errors into success, exposing internals, relying on filter chaining |
| Controller / resolver / message handler | Transport contract, invoke use case, return result | Embedding complex domain rules, transactions, or many unrelated responsibilities |
| Provider | Application orchestration, domain policies, infrastructure integration | Transport response manipulation throughout application logic |

- Guards run before pipes: if a guard depends on path/body input, explicitly validate/narrow it or move resource-level decisions into the validated use case.
- Use `ExecutionContext`/`ArgumentsHost` and select the appropriate transport context. Do not call `switchToHttp()` unconditionally in a cross-transport enhancer.
- Register global enhancers requiring DI as providers with the appropriate `APP_GUARD`, `APP_PIPE`, `APP_INTERCEPTOR`, or `APP_FILTER` token. Use imperative registration for deliberately constructed dependencies-free instances or explicitly resolved instances. Avoid duplicate registration.
- Keep custom decorators focused on metadata or extracting input. Decorators are not a replacement for validation or authorization.
- Verify that class-level and method-level metadata combine or override intentionally; encapsulate metadata via a typed decorator/token and inspect it through `Reflector`.

## 5. Write thin transport handlers and focused providers

- Prefer Nest's normal return-value response handling. Use decorators for status codes, parameters, headers, and other simple transport concerns.
- Use `@Res()`/`@Next()` and native request/response handling only for justified adapter-specific functionality. Taking over the response can bypass Nest's response mapping and serialization; ensure exactly one response, including error handling. Use `@Res({ passthrough: true })` when only native header/cookie operations are needed and this is supported.
- Use specific parameter decorators rather than passing entire request/response objects into services. Pass verified actor, command, query, or resource identifiers explicitly.
- Keep a provider cohesive; extract use cases or domain logic when a service grows across unrelated concerns. Do not require one provider per trivial method.
- Keep reusable business rules callable from controllers, jobs, and message handlers without routing through other controllers.
- Do not expose persistence entities or arbitrary internal objects as public response models. Keep request, response, persistence, and domain contracts distinct where their semantics differ.
- Use normal promises for ordinary async use cases. Preserve RxJS contracts where Nest or the transport expects observables. Await or return async work; do not call `subscribe()` just to make a request handler or client call execute in the background. Prevent multiple subscriptions from repeating side effects.

## 6. Validate runtime contracts and serialize safely

- Validate body, route params, query, headers, webhook/event payloads and other untrusted inputs with the project's established runtime validation mechanism.
- For class-validator, use concrete DTO classes with runtime value imports plus configured `ValidationPipe`. Interfaces, TypeScript utility types, type-only DTO imports, and type assertions do not validate inputs.
- Enable `whitelist` and consider `forbidNonWhitelisted` for strict public write contracts. Recognize that whitelisting removes fields without validation decorators; explicitly validate or allow intended fields.
- Enable transformation intentionally. Prefer explicit parse pipes or validated coercion for ambiguous input. Test numeric boundaries, boolean strings, malformed UUIDs, arrays, nested DTOs, unknown properties, and null versus missing values.
- Validate nested objects and array elements explicitly (including concrete nested metadata/types when using class-transformer). Do not assume a DTO annotation, array element type, or Swagger decorator is sufficient.
- Use Nest's version-appropriate runtime mapped types rather than TypeScript-only `Partial<T>` for validated DTO variants. Select the mapped-type implementation corresponding to the project's Swagger/GraphQL integration. Define exactly which fields an update may change; verify null/undefined handling.
- On versions supporting Standard Schema, use the project's schema approach with the appropriate configured validation pipe and parameter schema binding. Infer static types from the actual schema input/output according to transformation. Do not force a schema migration on an existing class-based application.
- Separate structural validation from business invariants and permissions. Never spread arbitrary client DTO fields into ORM create/update operations; allowlist writable fields.
- Return intentionally mapped response DTOs or use the configured response serializer. Verify class serializer behavior with actual returned class instances or supported explicit target types; plain objects or wrappers may not follow the expected exclusions.
- Treat OpenAPI/GraphQL metadata as contract documentation, not authorization or runtime validation. Keep generated request/response definitions, status codes, error shapes, pagination, and actual runtime behavior consistent.
- Test that credentials, tokens, internal metadata and unauthorized properties cannot appear in responses, including nested data, errors, and alternate routes.

## 7. Enforce authentication and authorization

- Prefer deny-by-default authentication for protected APIs. When appropriate, register an app-wide authentication guard and explicitly declare intentionally public endpoints; test both the default and the exceptions.
- Verify guard ordering and actual execution on each relevant transport. Authentication establishes the actor before authorization evaluates permissions.
- Use route metadata for coarse permissions, but enforce object ownership, tenant isolation, resource state, and property-level permissions at the authoritative use-case/data boundary as well. Protect non-HTTP entry points independently.
- Do not trust client-provided identity, roles, tenant IDs, or ownership. Resolve permissions from verified identity and server-side policies.
- Use supported authentication packages and maintained token/password libraries already selected by the project. Validate signature, expiry, and applicable issuer/audience; never accept decoded claims as verified.
- Use route-aware guard/policy logic rather than scattered inline permission checks. When newer official auth packages are available, check version compatibility and existing strategy before adopting them.
- Configure CORS, cookies, CSRF protection, Helmet/security headers, parser limits, proxy trust, and rate limiting according to adapter, deployment, exposure, and authentication mechanism. CORS is not authorization.
- Verify rate-limiter accounting and storage across replicas; do not trust spoofable forwarding headers. For signed webhooks, verify against the actual raw bytes and replay rules, not reserialized JSON.
- Do not weaken protective enhancers in production to make tests or integration work.

## 8. Handle errors, effects, and transactions explicitly

- Preserve the existing error contract. Use Nest HTTP exceptions in transport-aware code when appropriate; keep reusable domain failures transport-neutral when used by multiple entry points. Map domain errors centrally at appropriate HTTP, RPC, or WebSocket boundaries.
- Avoid repeated catch-and-rethrow blocks, catch-all 400 mappings, blanket 200 responses, stack leaks, repeated error logging, and suppression of unexpected exceptions.
- Scope filters deliberately. Use `HttpAdapterHost` when an HTTP filter should remain adapter-neutral. Handle expected exceptions and let unrelated exceptions reach the appropriate default mechanism.
- Return Nest's handler stream from interceptors. Preserve errors unless intentionally translating them. Do not confuse RxJS timeout/unsubscription with guaranteed cancellation of an already running promise, database query, or external side effect.
- Keep transaction ownership at an explicit application/use-case boundary. Use the installed ORM's transaction-scoped client/manager consistently. Do not escape a transaction through a singleton repository using the ordinary client.
- Enforce unique constraints, atomic state changes, idempotency, and concurrency safety at durable boundaries. Do not use in-memory singleton state as a distributed lock or source of truth.
- Use `state-machine-thinking` for meaningful lifecycles. Move effects behind valid transitions and handle partial failures.
- Bound external calls with actual deadlines/cancellation where available. Retry only safe, bounded operations; avoid blanket retry interceptors around business mutations.
- Keep database and broker consistency explicit; use an outbox or equivalent only when requirements justify it. Do not substitute in-process event emitters for durable messaging.

## 9. Manage configuration, lifecycle, and platform behavior

- Use established typed, validated application configuration (e.g. `@nestjs/config`). Parse required environment settings at startup; avoid scattered `process.env`, unchecked casts, and permissive fallback secrets.
- Use async module registration with injected configuration for clients that need it. Create shared infrastructure resources once per intended lifecycle, not per request or service.
- Keep bootstrap focused on application composition: adapter, global prefix/versioning, security integration, enhancers, observability, configuration, and startup.
- Share production application configuration with end-to-end tests so tests exercise the same global enhancers and adapter.
- Use `onModuleInit` or `onApplicationBootstrap` for appropriate initialization that depends on the module graph. Keep constructors focused; do not start unawaited async work from constructors.
- Use appropriate shutdown hooks and explicitly enable signal-triggered shutdown with `enableShutdownHooks()` when the deployment requires it. Await cleanup, drain in-flight work, and release pools, workers, timers and sockets in the correct order.
- Do not assume app lifecycle hooks run on request-scoped classes. Do not rely on undocumented provider creation/hook order for business logic.
- Preserve adapter compatibility. Express-specific response methods, middleware, upload handling, proxy configuration, Fastify plugin registration, and native adapter APIs are not interchangeable.
- Use existing structured logging and telemetry; include request/correlation context, useful error causes and operational signals, without leaking secrets or personal data. Do not add external telemetry/export services without authorization.

## 10. Handle optional integrations according to their semantics

Only apply relevant guidance; inspect the installed integration and read its official documentation.

- **Persistence:** Reuse the selected ORM/database integration; verify provider registration and connection names, transactions, constraints, query shape, and migrations. Never enable unsafe production schema synchronization as a shortcut.
- **GraphQL:** Use resolver-appropriate execution context, authorization and errors. Explicitly verify field resolver enhancer configuration; guard assumptions from HTTP do not automatically hold. Prevent N+1 with measured, correctly scoped batching; do not cache across actors.
- **Microservices/hybrid:** Route via documented message/event handlers, use transport-specific exception and response semantics, and configure/verify enhancer inheritance per connected service. Distinguish observable request/response calls from event delivery; examine ack, retry, ordering, and duplicate delivery semantics per transport.
- **WebSockets:** Validate connection and message identity/permissions, distinguish connection context from individual message context, enforce subscription/resource access, and bound message size/concurrency. Use appropriate websocket error contracts. Test disconnect and cleanup.
- **Queues/scheduling:** Register and inject workers/queues via the selected Nest integration. Do not mix Bull with BullMQ worker APIs. Await processing, make retryable handlers idempotent, bound concurrency, and account for duplicate jobs and multiple scheduler replicas. Do not treat cron decorators as distributed coordination.
- **Caching:** Prefer explicit caching with safe keys, tenant/actor scoping, TTL and invalidation. Response auto-caching is not universal; check method/adapter/GraphQL limitations before enabling it. Avoid global caching of private responses.
- **File uploads/streaming:** Use supported adapter-specific mechanisms, enforce limits before expensive work, validate file contents when necessary, and handle stream errors/disconnects. Never assume Express/Multer integration works unchanged with Fastify.

## 11. Verify Nest wiring and behavior

- For isolated deterministic logic, use simple unit tests with explicit dependencies. For provider wiring/enhancers, use `Test.createTestingModule()` with real module metadata and targeted overrides.
- Test integration and real HTTP/messaging behavior where module registration, validation, serialization, auth, transactions, or adapter semantics matter. Test real database guarantees where mocks cannot establish them.
- In E2E tests, create the same application type/adapter as production, apply the same global settings, initialize the app and adapter as required, and close app/module/resources afterward.
- Override only the dependency necessary to isolate the test. Avoid over-mocking the module graph or disabling the very guard/pipe/filter being verified.
- When overriding an app-wide enhancer in testing, prefer a separately registered provider aliased under the `APP_*` token via `useExisting` when supported. Test real protective behavior separately.
- Test allowed and forbidden access, untrusted/malformed data, extra writable properties, cross-tenant reads/writes, response redaction, error/status contracts, concurrent requests and failure paths as applicable.
- Test module bootstrap to detect missing/duplicate providers, circular imports, invalid config, adapter mismatches, and lifecycle failures. Test shutdown where managing persistent connections/worker resources.
- Run the project's existing type-check, lint/format checks, targeted unit/integration/e2e tests, build, and applicable migration/contract checks. Confirm the production entry point starts with a safe test configuration when relevant.
- Do not claim any check passed without running it. Report unavailable, pre-existing failing, and skipped checks separately.

## 12. Review and completion gate

Treat these as high-priority review signals, not automatic style violations:

- Re-registering exported providers to satisfy DI; excessive globals; cyclic modules masked with `forwardRef`; class/token imports erased at runtime.
- Shared singleton request/tenant data; indiscriminate request scope; async initialization not awaited; missing resource cleanup.
- Misordered enhancers; guard relying on post-pipe data; global enhancer constructed outside DI; hybrid transport left unprotected.
- Fat controllers/god services; calling controllers from services; raw transport objects propagated through business logic.
- Untyped/unvalidated DTOs; accidental mass assignment; unsafe serialization; Swagger used as validation; unsafe assertions or casts.
- Blanket exception catching; native response handling that hangs/bypasses serialization; unbounded retries or subscriptions; transaction context lost.
- Cross-tenant access/cache keys; client-trusted authorization; insecure proxy trust; sensitive logs.
- Adapter/major-version-incompatible APIs; blanket framework upgrades; invalid provider/test wiring; tests that bypass actual production behavior.

When reviewing, report confirmed findings in severity order with location (`file:line`), framework mechanism, concrete failure scenario, minimal correction, and verification. Distinguish correctness/security defects from design preferences. When implementing, fix issues inside the authorized scope; report unrelated existing issues separately.

Complete work only when the intended behavior is implemented, module and DI wiring are sound, relevant transport/security/validation/error boundaries are enforced, state/data invariants are protected, affected tests and checks have been run, and remaining risks/justified exceptions are documented.

Integrate with `writing-plans` by planning affected modules, tokens, routes, enhancer registration, DTOs, provider lifetimes, persistence, version-sensitive changes and checks. Integrate with `implement` by executing approved steps, verifying real framework wiring, and recording blockers and remaining work.
