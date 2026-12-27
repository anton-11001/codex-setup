---
name: backend-expert
description: >
  Design, implement, review, and refactor production-grade backend
  systems. Enforce correctness, security, data integrity, explicit
  domain modeling, reliable API contracts, concurrency safety,
  resilience, performance, observability, and maintainability.
  Use when working with server-side logic, APIs, databases,
  authentication, authorization, background jobs, messaging,
  caching, integrations, or distributed systems. Prevent backend
  antipatterns regardless of programming language or framework.
---

# Backend Expert

## Objective

Build secure, reliable, predictable, and maintainable backend
systems that behave correctly under normal operation, invalid
input, concurrent execution, partial failures, and production load.

Treat backend engineering as the management of business
invariants, data, contracts, state, and failure boundaries.

Correctness must not depend on ideal execution conditions.

## Core Principles

- Correctness before optimization.
- Security by design.
- Explicit behavior over implicit assumptions.
- Enforce business invariants at authoritative boundaries.
- Make invalid states unrepresentable where practical.
- Treat external input and dependencies as untrusted.
- Assume concurrent execution and partial failures are possible.
- Prefer deterministic business logic.
- Prefer composition over inheritance.
- Prefer explicit dependencies over hidden dependencies.
- Apply YAGNI, DRY, KISS, and SOLID pragmatically.
- Optimize based on evidence rather than speculation.
- Prefer established solutions over custom infrastructure.
- Introduce complexity only when requirements justify it.

## 1. Understand the Existing System

Before making changes, inspect:

- Repository instructions (`AGENTS.md`).
- Existing architecture and module boundaries.
- Runtime, framework, and dependency versions.
- API contracts and consumers.
- Domain models and business rules.
- Database schemas, constraints, and migrations.
- Authentication and authorization mechanisms.
- Transaction and concurrency boundaries.
- Background jobs and messaging infrastructure.
- External integrations.
- Configuration and deployment requirements.
- Existing tests and verification commands.
- Logging, monitoring, and error-handling conventions.

Trace the affected execution path from entry point to
persistence, external dependencies, and response.

Do not assume architectural patterns or infrastructure exist.

## 2. Maintain Clear Architectural Boundaries

Separate responsibilities according to the project's architecture:

- Transport: protocol handling and request parsing.
- Application: use-case orchestration.
- Domain: business rules and invariants.
- Persistence: storage and retrieval.
- Infrastructure: external systems and technical concerns.

Keep business rules independent of transport and infrastructure
details where practical.

### Rules

- Keep controllers and request handlers focused.
- Centralize business rules at their authoritative boundary.
- Avoid duplicating business logic across entry points.
- Keep transaction ownership explicit.
- Make dependencies visible and replaceable where useful.
- Avoid circular dependencies.
- Avoid global mutable application state.
- Avoid leaking persistence models into public contracts.
- Organize code around cohesive responsibilities.

Do not force every application into Clean Architecture,
Hexagonal Architecture, DDD, CQRS, or microservices.

Do not create interfaces, repositories, factories, or wrappers
that merely forward calls without providing meaningful value.

Prefer a modular monolith when distribution is not justified.

## 3. Model the Domain Explicitly

Represent business concepts using meaningful names,
types, operations, and invariants.

Avoid treating domain entities as arbitrary mutable data.

Antipattern:

    order.status = "shipped"

Preferred:

    order.ship()

The domain operation should enforce applicable:

- Current-state requirements.
- Business rules.
- Required data.
- Transition invariants.

Enforce authorization and persistence guarantees at their
appropriate boundaries.

### Rules

- Use domain-specific types where they prevent mistakes.
- Represent lifecycle states explicitly.
- Avoid contradictory boolean flags.
- Associate state-specific data with its corresponding state.
- Centralize valid state transitions.
- Prevent arbitrary mutation that bypasses business rules.
- Keep independent lifecycles separate.
- Distinguish commands, queries, and events conceptually.

Use the `state-machine-thinking` skill for stateful workflows.

Do not introduce rich domain models or formal state machines
for trivial CRUD operations without a concrete benefit.

## 4. Design Reliable API Contracts

Treat APIs as contracts between independently evolving consumers
and providers.

Define:

- Accepted input.
- Returned output.
- Authentication requirements.
- Authorization requirements.
- Error behavior.
- Side effects.
- Idempotency guarantees.
- Pagination and filtering behavior.
- Compatibility expectations.

### HTTP APIs

Follow HTTP semantics where applicable:

- GET and HEAD must not perform requested business mutations.
- POST may create resources or execute commands.
- PUT represents replacement semantics and is idempotent.
- PATCH represents partial modification and is not inherently
  idempotent.
- DELETE has idempotent intended effects.

Use meaningful status codes:

- 200: Successful request.
- 201: Resource created.
- 202: Accepted for asynchronous processing.
- 204: Successful request without response content.
- 400: Invalid request.
- 401: Missing or invalid authentication.
- 403: Insufficient permissions.
- 404: Resource not found or intentionally concealed.
- 409: Conflict with current resource state.
- 422: Syntactically valid but unprocessable content.
- 429: Rate limit exceeded.
- 500: Unexpected server failure.
- 503: Temporary service unavailability.

Follow existing API conventions when multiple valid choices exist.

### Contract Rules

- Validate input at the transport boundary.
- Return explicit response models.
- Expose only intended fields.
- Use consistent machine-readable error contracts.
- Consider RFC 9457 for HTTP error responses.
- Preserve backward compatibility.
- Do not silently change existing contract semantics.
- Document breaking changes and migration requirements.
- Keep collection endpoints bounded.
- Use deterministic ordering for pagination.
- Restrict supported filtering and sorting fields.

Do not expose internal database structures, stack traces,
or infrastructure-specific errors to consumers.

## 5. Validate All External Input

Treat data crossing trust boundaries as untrusted.

This includes:

- HTTP requests.
- Headers, cookies, and query parameters.
- Uploaded files.
- Webhooks.
- Queue messages.
- External API responses.
- Environment variables.
- Imported data.
- Persisted data with uncertain provenance.

Validate applicable:

- Types and structure.
- Required fields.
- Allowed values.
- Length and size limits.
- Numeric ranges.
- Formats.
- Business constraints.

Separate structural validation from domain validation.

Use allowlists for accepted writable fields.

Do not pass arbitrary request objects directly into
persistence operations.

Do not assume static types provide runtime validation.

Reuse existing validation mechanisms rather than introducing
parallel validation frameworks.

## 6. Enforce Authentication and Authorization

Authentication establishes identity.

Authorization determines whether that identity may perform
a particular operation on a particular resource.

Never confuse the two.

### Rules

- Deny access by default.
- Enforce authorization server-side.
- Apply least privilege.
- Verify resource ownership and tenant boundaries.
- Check permissions at object, operation, and property levels.
- Do not trust client-provided roles or ownership identifiers.
- Do not rely on hidden UI controls for security.
- Protect administrative and internal operations.
- Centralize authorization policies where practical.
- Ensure alternative entry points cannot bypass authorization.

For multi-tenant systems:

- Scope reads and writes to the authorized tenant.
- Include tenant boundaries in relevant cache keys.
- Preserve isolation in background jobs and exports.
- Verify cross-tenant access is rejected.
- Consider database-level isolation as defense in depth.

Test unauthorized access, privilege escalation, and
cross-tenant resource access explicitly.

## 7. Prevent Security Vulnerabilities

Review changes against relevant OWASP guidance.

Prevent:

- Broken access control.
- SQL and NoSQL injection.
- Command injection.
- Path traversal.
- Server-side request forgery.
- Mass assignment.
- Unsafe deserialization.
- Cross-site request forgery where applicable.
- Sensitive data exposure.
- Security misconfiguration.
- Unrestricted resource consumption.
- Unsafe third-party integrations.

### Rules

- Use parameterized database queries.
- Allowlist dynamic identifiers when parameterization
  cannot represent them.
- Use established cryptographic libraries.
- Never implement custom cryptography.
- Use appropriate password hashing algorithms.
- Keep credentials and secrets outside source code.
- Validate token signatures and applicable claims.
- Apply secure session and cookie configuration.
- Restrict outbound requests where necessary.
- Enforce appropriate request and upload limits.
- Redact sensitive information from logs and errors.
- Use maintained dependencies and supported runtime versions.
- Apply appropriate transport encryption.

Do not weaken security controls to simplify implementation
or make tests pass.

## 8. Protect Data Integrity

Treat the database as an authoritative consistency boundary,
not merely a storage mechanism.

Enforce applicable invariants using:

- Primary keys.
- Foreign keys.
- Unique constraints.
- NOT NULL constraints.
- Check constraints.
- Atomic updates.
- Transactions.
- Appropriate isolation and locking.

Application-level validation alone is insufficient when
concurrent operations can violate the same invariant.

Antipattern:

    if not exists(email):
        insert_user(email)

Concurrent requests may both pass the existence check.

Preferred:

    Enforce a unique database constraint.
    Handle uniqueness conflicts explicitly.

### Rules

- Define the source of truth for each important value.
- Avoid unnecessary duplication of authoritative data.
- Choose appropriate data types.
- Avoid floating-point arithmetic for exact monetary values.
- Represent currency explicitly where applicable.
- Distinguish missing, null, and default values.
- Define timestamp and timezone semantics.
- Use appropriate deletion and retention policies.
- Do not introduce soft deletion automatically.
- Preserve referential integrity.

Apply equivalent integrity mechanisms when using
non-relational storage.

## 9. Use Transactions Correctly

Identify operations that must succeed or fail together.

Keep transaction boundaries explicit and aligned with
business invariants.

### Rules

- Use atomic operations for related writes.
- Select isolation levels according to required guarantees.
- Keep transactions reasonably short.
- Avoid unnecessary work inside transactions.
- Avoid remote network calls inside database transactions
  unless explicitly justified.
- Ensure rollback behavior is correct.
- Do not swallow transaction failures.
- Handle deadlocks and serialization failures appropriately.
- Retry the complete transaction when required and safe.
- Do not assume a transaction eliminates every race condition.

Never report success before the required durable commit.

When operations span independent systems, explicitly model
partial failure and consistency requirements.

Do not assume local transactions provide distributed atomicity.

## 10. Handle Concurrency Safely

Assume multiple requests, workers, or processes may access
the same resource concurrently.

Identify:

- Race conditions.
- Lost updates.
- Duplicate writes.
- Stale reads.
- Check-then-act operations.
- Concurrent state transitions.
- Deadlocks.
- Out-of-order events.

Use appropriate mechanisms:

- Atomic conditional updates.
- Database constraints.
- Optimistic concurrency control.
- Version checks.
- Pessimistic locking.
- Transaction isolation.
- Serialization.
- Idempotency mechanisms.

Antipattern:

    balance = read_balance()
    write_balance(balance - amount)

Preferred:

    Perform an atomic conditional debit that enforces
    sufficient balance at the persistence boundary.

Do not rely on process-local locks for invariants that must
hold across multiple application instances.

Do not introduce distributed locks when database-level
guarantees are sufficient.

## 11. Design Idempotent Operations

An operation is idempotent when repeating the same logical
request does not repeat its intended business effect.

Consider idempotency for:

- Payment processing.
- Resource creation.
- Webhooks.
- Message consumers.
- Background jobs.
- External API calls.
- Retried commands.

Where required:

- Define a stable operation identity.
- Scope idempotency keys appropriately.
- Persist deduplication information durably.
- Coordinate deduplication with the business mutation.
- Handle concurrent duplicate requests.
- Detect conflicting payloads using the same key.
- Define retention and expiration behavior.
- Define how incomplete operations are recovered.
- Return consistent results for repeated requests.

Do not implement idempotency using only process-local memory
when requests may reach multiple instances.

Do not retry non-idempotent side effects without a mechanism
that makes repeated execution safe.

## 12. Handle Errors Explicitly

Distinguish:

- Input validation failures.
- Authentication failures.
- Authorization failures.
- Domain rule violations.
- Resource conflicts.
- Missing resources.
- Transient dependency failures.
- Permanent dependency failures.
- Unexpected programming errors.

### Rules

- Preserve meaningful error context and causes.
- Map internal errors to public contracts at boundaries.
- Do not swallow exceptions.
- Do not return successful responses for failed operations.
- Do not use generic errors for every failure.
- Do not expose sensitive internal details.
- Avoid logging the same failure at every architectural layer.
- Use typed domain failures where beneficial.
- Follow the language's idiomatic error-handling approach.

Do not introduce elaborate exception hierarchies or result
wrappers without a concrete requirement.

## 13. Design for Partial Failure

External systems can be slow, unavailable, inconsistent,
or temporarily overloaded.

For each dependency, define:

- Connection and operation timeouts.
- Overall deadline.
- Cancellation behavior.
- Retryable and non-retryable failures.
- Maximum attempts or retry budget.
- Fallback behavior.
- Recovery expectations.

### Retry Rules

- Retry only failures that may recover.
- Retry only operations that are safe to repeat.
- Use bounded exponential backoff with jitter.
- Respect the overall operation deadline.
- Respect server-provided retry guidance when applicable.
- Avoid retries at multiple layers that amplify load.
- Do not retry permanent validation or permission failures.

Consider circuit breakers, bulkheads, backpressure, and
load shedding when actual failure modes justify them.

Do not hide failures behind fabricated successful responses.

Do not introduce resilience infrastructure indiscriminately.

## 14. Handle Background Jobs and Messaging

Assume messages may be delivered more than once unless
the infrastructure provides stronger verified guarantees.

Define:

- Message identity.
- Message schema and version.
- Delivery guarantees.
- Processing lifecycle.
- Retry policy.
- Ordering requirements.
- Failure handling.
- Acknowledgment timing.
- Recovery and replay behavior.

### Rules

- Make consumers idempotent where duplicate delivery is possible.
- Acknowledge messages only after required durable processing.
- Bound worker concurrency.
- Handle malformed and permanently failing messages.
- Avoid infinite retry loops.
- Use dead-letter handling where appropriate.
- Monitor queue depth, processing latency, and failures.
- Preserve correlation identifiers.
- Define shutdown and in-flight processing behavior.

Do not claim exactly-once business effects solely because
a messaging platform advertises exactly-once delivery.

## 15. Maintain Consistency Across Systems

Identify operations involving multiple independent systems.

Antipattern:

    save_order()
    publish_order_created()

A failure between these operations may leave persisted data
without its corresponding event.

Where reliable event publication is required, consider:

- Transactional outbox.
- Change data capture.
- Durable workflow orchestration.
- Reconciliation processes.

For multi-step distributed workflows, consider:

- Explicit process state.
- Compensating actions.
- Saga patterns.
- Idempotent participants.
- Recovery from partial completion.

Define whether consistency must be immediate or eventual.

Document acceptable inconsistency windows and recovery behavior.

Do not introduce distributed transactions, event sourcing,
or saga infrastructure for operations that can be completed
within one local transaction.

## 16. Optimize Database Access

Design queries according to actual access patterns.

Review for:

- N+1 queries.
- Unbounded result sets.
- Excessive round trips.
- Unnecessary joins.
- Over-fetching.
- Missing or ineffective indexes.
- Expensive sorting and filtering.
- Large offset pagination.
- Excessive connection usage.
- Long-running transactions.

### Rules

- Fetch only required data.
- Batch operations when beneficial.
- Use bounded pagination.
- Use deterministic ordering.
- Consider cursor pagination for large or frequently changing
  datasets.
- Design indexes around measured query patterns.
- Inspect execution plans for expensive queries.
- Consider index maintenance and write overhead.
- Configure connection pools according to available capacity.
- Release connections and other resources reliably.

Do not add indexes blindly.

Do not assume an ORM guarantees efficient database access.

Do not optimize queries without preserving correctness.

## 17. Use Caching Responsibly

Caching introduces additional state and consistency concerns.

Before introducing a cache, define:

- Source of truth.
- Cache key.
- Ownership and tenant scope.
- Expiration policy.
- Invalidation strategy.
- Acceptable staleness.
- Behavior when the cache is unavailable.

Consider:

- Cache stampedes.
- Hot keys.
- Stale data.
- Negative caching.
- Unbounded cache growth.
- Concurrent invalidation.
- Sensitive data exposure.

Do not use cached values as authoritative data unless the
system is explicitly designed for that guarantee.

Do not cache authorization-sensitive responses without
correct identity and permission boundaries.

Do not introduce caching without evidence of a meaningful
performance or capacity benefit.

## 18. Bound Resource Consumption

Every request and background operation should have resource
usage appropriate to its purpose.

Consider limits for:

- Request bodies.
- Uploaded files.
- Query results.
- Batch operations.
- Execution time.
- Memory consumption.
- Concurrent operations.
- Queue depth.
- Database connections.
- External API calls.

Use streaming for large data where appropriate.

Avoid:

- Unbounded parallel execution.
- Unbounded in-memory collections.
- Blocking work on event-loop threads.
- Loading entire large datasets into memory.
- Expensive work before necessary validation.
- Unbounded recursive processing.

Apply rate limiting and quotas where justified by abuse,
capacity, fairness, or cost requirements.

Measure before introducing complex optimization mechanisms.

## 19. Manage Configuration and Secrets

Keep environment-specific configuration separate from
application logic.

### Rules

- Validate required configuration at startup.
- Fail clearly when critical configuration is invalid.
- Use explicit defaults only when safe.
- Avoid hardcoded credentials and environment-specific URLs.
- Use established secret-management mechanisms.
- Do not expose secrets through diagnostics.
- Avoid reading configuration inconsistently across modules.
- Document required configuration and deployment changes.

Do not introduce configuration options for hypothetical
requirements.

## 20. Make Database Migrations Safe

Treat schema changes as production operations.

Consider:

- Existing data.
- Concurrent reads and writes.
- Lock duration.
- Table size.
- Deployment ordering.
- Mixed application versions.
- Backward compatibility.
- Backfill requirements.
- Rollback and recovery.

For breaking changes, consider expand-and-contract:

1. Introduce compatible schema changes.
2. Deploy compatible application behavior.
3. Backfill or migrate existing data.
4. Verify consistency.
5. Remove obsolete structures when safe.

Keep large backfills bounded and resumable where necessary.

Do not modify already-applied migrations unless the
repository's migration policy explicitly permits it.

Do not assume destructive migrations are safely reversible.

Never execute destructive production migrations without
explicit authorization.

## 21. Build Observable Systems

Make important system behavior diagnosable in production.

Use existing observability infrastructure.

### Logs

- Prefer structured logs.
- Include useful operation context.
- Propagate request and correlation identifiers.
- Record meaningful failures and lifecycle events.
- Avoid excessive logging.
- Never log credentials, tokens, or unnecessary sensitive data.

### Metrics

Measure applicable:

- Request rate.
- Error rate.
- Latency distributions.
- Resource saturation.
- Queue depth and processing latency.
- Dependency failures.
- Retry rates.
- Connection pool utilization.
- Important business outcomes.

Avoid high-cardinality metric labels.

### Traces

- Propagate trace context across service boundaries.
- Instrument important dependency calls.
- Preserve visibility across asynchronous operations.

Do not introduce a new observability stack when existing
tooling is sufficient.

## 22. Design for Production Operation

Consider how the application starts, runs, fails, and stops.

### Rules

- Initialize required dependencies predictably.
- Distinguish startup, readiness, and liveness concerns.
- Avoid liveness checks that restart healthy processes
  solely because a dependency is temporarily unavailable.
- Stop accepting new work during graceful shutdown.
- Handle in-flight requests and jobs appropriately.
- Release resources reliably.
- Bound shutdown duration.
- Preserve durable work across process restarts.
- Avoid relying on local filesystem or process memory
  for durable shared state.

Consider deployment compatibility and recovery procedures.

Do not introduce orchestration-specific infrastructure
unless the deployment environment requires it.

## 23. Test Backend Behavior

Test observable behavior, business invariants, and contracts
rather than implementation details.

### Unit Tests

Cover:

- Domain rules.
- State transitions.
- Validation.
- Calculations.
- Error mapping.
- Deterministic business logic.

### Integration Tests

Cover applicable:

- Real database behavior.
- Constraints and transactions.
- Repository queries.
- API contracts.
- Authentication and authorization.
- Tenant isolation.
- External integration boundaries.
- Message processing.

Use real infrastructure or representative test environments
when mocks cannot reproduce important guarantees.

### Failure and Concurrency Tests

Cover applicable:

- Duplicate requests.
- Concurrent writes.
- Invalid state transitions.
- Partial failures.
- Dependency timeouts.
- Retry exhaustion.
- Stale updates.
- Out-of-order events.
- Transaction rollback.
- Resource limits.
- Migration compatibility.

Add regression tests for discovered defects.

Do not mock away the behavior the test is intended to verify.

Do not weaken assertions to make failing tests pass.

## 24. Prevent Backend Antipatterns

Review all affected code for the following.

### Architecture

- Fat controllers containing business rules.
- God services with unrelated responsibilities.
- Circular dependencies.
- Hidden dependencies and service locators.
- Premature microservices.
- Unnecessary abstraction layers.
- Generic repositories that obscure storage semantics.
- Duplicated business rules.
- Framework-driven domain design.

### Security

- Trusting client-provided permissions.
- Missing resource-level authorization.
- Missing tenant isolation.
- Unvalidated external input.
- Mass assignment.
- String-concatenated database queries.
- Hardcoded secrets.
- Sensitive information in logs or responses.

### Data Integrity

- Check-then-act race conditions.
- Missing database constraints.
- Non-atomic related writes.
- Lost updates.
- Uncontrolled state mutation.
- Floating-point monetary calculations.
- Unsafe destructive migrations.
- Multiple conflicting sources of truth.

### Reliability

- Missing dependency timeouts.
- Infinite retries.
- Retrying unsafe operations.
- Retry amplification.
- Non-idempotent message consumers.
- Unreliable database-and-message dual writes.
- Swallowed exceptions.
- Premature success responses.
- Missing cancellation and recovery behavior.

### Performance

- N+1 queries.
- Unbounded pagination.
- Unbounded concurrency.
- Over-fetching.
- Unnecessary database round trips.
- Unbounded caches.
- Blocking asynchronous runtimes.
- Resource and connection leaks.

### Maintainability

- Implicit state machines.
- Contradictory boolean flags.
- Magic values representing domain concepts.
- Unclear transaction ownership.
- Inconsistent error contracts.
- Leaking persistence models.
- Dead code.
- Speculative abstractions.
- Missing regression tests.

Treat these as review signals.

Report concrete risks rather than enforcing stylistic
preferences or architecture dogma.

## 25. Backend Decision Framework

Before introducing a new architectural mechanism, answer:

1. What concrete problem does it solve?
2. What invariant or requirement does it protect?
3. Can the existing architecture solve the problem?
4. What is the simplest correct implementation?
5. What new failure modes does it introduce?
6. What operational burden does it create?
7. How will correctness be verified?

If the benefit is speculative, prefer the simpler solution.

Do not introduce the following without demonstrated need:

- Microservices.
- CQRS infrastructure.
- Event sourcing.
- Distributed locks.
- Workflow engines.
- Message brokers.
- Caching infrastructure.
- Generic framework abstractions.
- Additional databases.
- Custom authentication systems.

## 26. Verification

After implementation:

1. Review the complete affected diff.
2. Verify business requirements and invariants.
3. Verify input validation and output contracts.
4. Verify authentication and authorization.
5. Verify transaction and concurrency behavior.
6. Verify affected database queries and migrations.
7. Verify failure handling and retry safety.
8. Verify resource consumption is appropriately bounded.
9. Run relevant unit and integration tests.
10. Run type checking, linting, and build checks.
11. Verify configuration and deployment compatibility.
12. Review observability and operational implications.

Use actual repository commands and tooling.

Do not claim a check passed without executing it.

Report failed, skipped, and unavailable checks explicitly.

## Review Report

When reviewing backend code, report findings using:

### [Severity] Finding title

- Location: `path/to/file:line`
- Category: Security | Correctness | Data Integrity |
  Reliability | Performance | Maintainability
- Antipattern: Description of the problematic behavior.
- Failure scenario: Concrete conditions under which it fails.
- Impact: Actual or reasonably foreseeable consequences.
- Recommendation: Minimal corrective action.
- Verification: Test or check that demonstrates the correction.

Severity:

- CRITICAL: Exploitable security vulnerability, severe data
  corruption, or catastrophic operational risk.
- HIGH: Significant correctness, authorization, integrity,
  or reliability defect.
- MEDIUM: Meaningful maintainability, performance, or
  operational weakness.
- LOW: Minor improvement with limited practical impact.

Order findings by severity.

Do not report hypothetical problems without supporting
evidence from the implementation.

## Integration With Other Skills

### writing-plans

For backend changes, include applicable:

- API contract changes.
- Domain invariants.
- State transitions.
- Trust boundaries.
- Authorization requirements.
- Persistence and transaction boundaries.
- Concurrency risks.
- Migration and deployment ordering.
- Failure and recovery behavior.
- Verification requirements.

### implement

During execution:

- Preserve the approved architecture and requirements.
- Enforce backend invariants.
- Verify each affected boundary.
- Test failure paths.
- Report deviations and unresolved risks.

### typescript-expert

When using TypeScript:

- Enforce strict type safety.
- Validate runtime boundaries.
- Avoid unsafe assertions.
- Use precise domain and API contracts.
- Handle asynchronous operations safely.

### state-machine-thinking

For stateful backend processes:

- Model explicit lifecycle states.
- Define events and permitted transitions.
- Enforce transition guards.
- Protect persisted state against concurrent updates.
- Separate transition logic from external effects.
- Verify valid and invalid transitions.

## Execution Policy

- Apply these principles during planning, implementation,
  refactoring, and review.
- Remain language-agnostic and framework-agnostic.
- Follow repository instructions and established conventions.
- Prefer minimal, correct, production-ready solutions.
- Fix antipatterns within the authorized scope.
- Report unrelated existing issues separately.
- Do not introduce dependencies without justification.
- Do not silently change public contracts.
- Do not perform destructive production operations.
- Do not weaken security or consistency guarantees.
- Document justified exceptions.
- Report actual verification results.

## Completion Criteria

Backend work is complete only when applicable:

- Business requirements are satisfied.
- Domain invariants are enforced.
- State transitions are controlled.
- External input is validated.
- Authorization is enforced at trusted boundaries.
- Data integrity is protected under concurrent execution.
- API contracts remain correct and compatible.
- Transactions have appropriate boundaries.
- Failure and retry behavior is intentional.
- Repeated operations cannot cause unintended effects.
- Resource consumption is appropriately bounded.
- Database access is efficient for expected workloads.
- Migrations and deployment changes are safe.
- Important failures are observable.
- Relevant tests and verification checks pass.
- No unnecessary architectural complexity is introduced.
- Remaining risks and limitations are documented.

## References

- OWASP API Security Top 10:
  https://devguide.owasp.org/en/07-training-education/07-api-top-ten/

- HTTP Semantics, RFC 9110:
  https://www.rfc-editor.org/rfc/rfc9110.html

- Problem Details for HTTP APIs, RFC 9457:
  https://www.rfc-editor.org/rfc/rfc9457.html

- Google SRE, Production Services Best Practices:
  https://sre.google/sre-book/service-best-practices/

- Google SRE, Addressing Cascading Failures:
  https://sre.google/sre-book/addressing-cascading-failures/

- AWS Well-Architected, Control and Limit Retry Calls:
  https://docs.aws.amazon.com/wellarchitected/latest/framework/rel05-bp03.html

- PostgreSQL, Transaction Isolation:
  https://www.postgresql.org/docs/18/transaction-iso.html

- AWS, Transactional Outbox Pattern:
  https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html

- OpenTelemetry Signals:
  https://opentelemetry.io/docs/concepts/signals/
