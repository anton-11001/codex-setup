---
name: typescript-expert
description: >
  Write, review, and refactor TypeScript code with strict type safety,
  idiomatic patterns, and maintainable architecture. Use when creating,
  modifying, reviewing, or refactoring TypeScript code to prevent
  antipatterns, unsafe typing, and unnecessary complexity.
---

# TypeScript Expert

## Objective

Ensure TypeScript code is type-safe, idiomatic, predictable,
maintainable, and consistent with established project conventions.

Use the type system to prevent invalid states rather than merely
describe JavaScript code.

## Core Principles

- Prefer compile-time guarantees over runtime assumptions.
- Make invalid states unrepresentable where practical.
- Prefer type inference over redundant annotations.
- Prefer explicit contracts at architectural boundaries.
- Favor composition over inheritance.
- Apply YAGNI, DRY, and KISS principles.
- Prefer readability over clever type-level programming.
- Follow existing architecture and repository conventions.
- Do not introduce abstractions without a concrete need.

## 1. Inspect Project Configuration

Before writing or reviewing code, inspect:

- `AGENTS.md`.
- `tsconfig.json` and inherited configurations.
- `package.json`.
- Installed TypeScript version.
- ESLint and formatting configuration.
- Existing types, utilities, and architectural patterns.
- Runtime environment and module system.
- Framework-specific conventions.

Prefer strict compiler settings:

- `strict`
- `noUncheckedIndexedAccess`
- `exactOptionalPropertyTypes`
- `noImplicitOverride`
- `noFallthroughCasesInSwitch`
- `noImplicitReturns`

Do not change compiler settings globally without evaluating
the impact and obtaining authorization when necessary.

## 2. Prevent Unsafe Typing

### Avoid `any`

- Use `unknown` for untrusted or unknown values.
- Narrow values before accessing their properties.
- Use generics when preserving type relationships.
- Do not replace type errors with `any`.
- Allow `any` only at unavoidable interoperability boundaries,
  with documented justification and immediate containment.

### Avoid Unsafe Type Assertions

Do not use assertions to bypass compiler errors.

Antipatterns:

```ts
const user = response as User;
const value = input as unknown as Result;
const name = user!.name;
```

Prefer:

- Runtime validation.
- Type narrowing.
- Type guards.
- Correctly modeled contracts.
- The `satisfies` operator when appropriate.

Assertions must have a justified, verifiable invariant.

### Avoid Compiler Suppression

- Do not introduce `@ts-ignore` or `@ts-nocheck`.
- Do not disable lint rules to conceal incorrect code.
- Use `@ts-expect-error` only for intentional type tests or
  documented, unavoidable compatibility issues.

## 3. Model Domain Types Correctly

### Prefer Discriminated Unions

Avoid independent flags and optional properties that allow
contradictory states.

Antipattern:

```ts
type State = {
  loading: boolean;
  data?: User;
  error?: Error;
};
```

Preferred:

```ts
type State =
  | { status: "idle" }
  | { status: "loading" }
  | { status: "success"; data: User }
  | { status: "error"; error: Error };
```

### Use Exhaustive Checking

Ensure all variants of discriminated unions are handled.

```ts
function assertNever(value: never): never {
  throw new Error(`Unexpected value: ${String(value)}`);
}
```

Do not use default branches that silently conceal unhandled
domain states.

### Model Optionality Precisely

- Distinguish missing properties from `undefined` and `null`.
- Do not make properties optional merely for convenience.
- Avoid unnecessary nullable values.
- Use separate types for genuinely different lifecycle states.
- Avoid `Partial<T>` when only specific fields are optional.

### Use Domain-Specific Types

- Avoid primitive obsession where domain distinctions matter.
- Consider branded types for identifiers that must not be mixed.
- Use literal unions for finite sets of values.
- Introduce runtime enums only when their runtime behavior
  provides a concrete benefit.

## 4. Maintain Type Inference

- Avoid redundant local variable annotations.
- Explicitly type public contracts when beneficial.
- Use `satisfies` to validate shapes while preserving inference.
- Use `as const` when literal types or readonly tuples are needed.
- Use `import type` for type-only imports where appropriate.
- Avoid duplicating types already available through inference.

Antipattern:

```ts
const count: number = 10;
```

Preferred:

```ts
const count = 10;
```

## 5. Use Generics Responsibly

- Introduce generics only when expressing meaningful relationships.
- Use the narrowest useful generic constraints.
- Prefer inference over explicit generic arguments.
- Avoid generic parameters that provide no useful relationship.
- Avoid unnecessary conditional, mapped, and recursive types.
- Do not create generic abstractions for hypothetical reuse.
- Prefer descriptive generic names for complex contracts.

Antipattern:

```ts
function getName<T extends User>(user: T): string {
  return user.name;
}
```

Preferred:

```ts
function getName(user: User): string {
  return user.name;
}
```

## 6. Validate Runtime Boundaries

TypeScript types do not provide runtime validation.

Treat external data as untrusted, including:

- HTTP requests and responses.
- Environment variables.
- JSON parsing results.
- Database results without reliable runtime guarantees.
- Local storage.
- User input.
- Third-party integrations.
- Messages and events.

Use existing schema validation libraries or explicit runtime
validation.

Prefer deriving static types from runtime schemas when supported.

Do not introduce a validation dependency when existing tooling
is sufficient.

Never assume that a type assertion validates external data.

## 7. Handle Errors Correctly

- Treat caught errors as `unknown`.
- Narrow errors before accessing their properties.
- Preserve error causes and useful context.
- Avoid swallowing exceptions.
- Avoid throwing strings or arbitrary objects.
- Use typed results for expected domain failures when appropriate.
- Use exceptions for exceptional failures where appropriate.
- Follow the project's established error-handling strategy.

Do not introduce result wrappers or custom error hierarchies
without a concrete benefit.

## 8. Handle Asynchronous Code Safely

- Avoid floating promises.
- Handle promise rejections explicitly.
- Avoid unnecessary `async` wrappers.
- Avoid async callbacks inside `forEach`.
- Never use async Promise executors.
- Avoid unnecessary sequential awaits for independent operations.
- Use concurrency only when operations are independent and safe.
- Consider cancellation, timeouts, and race conditions.
- Avoid unbounded concurrency.

Antipattern:

```ts
items.forEach(async (item) => {
  await processItem(item);
});
```

Preferred for sequential execution:

```ts
for (const item of items) {
  await processItem(item);
}
```

Preferred for safe, bounded-size parallel execution:

```ts
await Promise.all(items.map(processItem));
```

## 9. Prefer Predictable Data Handling

- Avoid unintended mutations.
- Use readonly contracts where mutation is not required.
- Do not mutate function arguments unexpectedly.
- Avoid shared mutable global state.
- Prefer pure functions where practical.
- Handle missing array elements and dictionary entries.
- Avoid unsafe object indexing.
- Avoid truthiness checks when `0`, `false`, or empty strings
  are valid values.
- Use `??` instead of `||` when only nullish values should
  trigger a fallback.

Remember that `readonly` and `Readonly<T>` do not guarantee
deep runtime immutability.

## 10. Maintain Clean Architecture

- Keep functions and modules focused.
- Prefer explicit dependencies.
- Avoid circular dependencies.
- Avoid unnecessary classes, factories, and wrappers.
- Avoid premature abstraction.
- Avoid barrel exports that introduce dependency cycles
  or obscure module boundaries.
- Keep domain logic independent of infrastructure where practical.
- Separate runtime validation, business logic, and presentation
  according to existing architectural boundaries.
- Avoid leaking infrastructure-specific types into domain contracts.

Do not impose new architectural patterns on unrelated code.

## 11. Maintain Type Consistency

- Reuse existing domain types.
- Avoid duplicate or conflicting type definitions.
- Prefer a single source of truth for shared contracts.
- Use utility types when they accurately express the relationship.
- Avoid deriving domain contracts from unrelated implementation
  details merely to eliminate duplication.
- Use interfaces or type aliases according to their semantics
  and project conventions.
- Avoid empty interfaces and meaningless type aliases.

## 12. Prevent Common Antipatterns

Review all new and modified code for:

- Explicit or implicit `any`.
- Unjustified type assertions.
- Double assertions.
- Non-null assertions.
- Compiler and lint suppressions.
- Unsafe access to optional properties.
- Unchecked indexed access.
- Boolean flag combinations representing invalid states.
- Excessive optional properties.
- Overengineered generics.
- Unnecessary abstractions.
- Duplicated domain types.
- Unvalidated external data.
- Floating promises.
- Swallowed exceptions.
- Unexpected mutations.
- Circular dependencies.
- Dead code and unused exports.
- Redundant annotations.
- Magic strings and numbers representing domain concepts.
- Non-exhaustive union handling.
- Unsafe type predicates.
- Misleading overloads.
- Excessively broad public contracts.

Treat these as review signals, not unconditional prohibitions.
Evaluate context before recommending changes.

## 13. Verification

After implementation or refactoring:

1. Review the complete affected diff.
2. Run the repository's TypeScript type-check command.
3. Run applicable type-aware ESLint checks.
4. Run relevant unit and integration tests.
5. Run the build when applicable.
6. Verify public contracts and affected consumers.
7. Confirm that no new unsafe typing or suppressions exist.

Prefer existing repository scripts.

Where supported, useful type-aware ESLint rules include:

- `@typescript-eslint/no-explicit-any`
- `@typescript-eslint/no-unsafe-assignment`
- `@typescript-eslint/no-unsafe-argument`
- `@typescript-eslint/no-unsafe-member-access`
- `@typescript-eslint/no-unsafe-call`
- `@typescript-eslint/no-unsafe-return`
- `@typescript-eslint/no-floating-promises`
- `@typescript-eslint/no-misused-promises`
- `@typescript-eslint/no-unnecessary-type-assertion`
- `@typescript-eslint/no-non-null-assertion`
- `@typescript-eslint/switch-exhaustiveness-check`
- `@typescript-eslint/consistent-type-imports`

Do not install dependencies or modify global lint configuration
without authorization.

Never claim verification succeeded without executing the checks.

## Review Report

When reviewing code, report findings using this structure:

### [Severity] Finding title

- Location: `path/to/file.ts:line`
- Antipattern: Description of the problematic pattern.
- Impact: Concrete correctness or maintainability risk.
- Recommendation: Minimal, idiomatic correction.

Severity levels:

- CRITICAL: Serious security, data integrity, or runtime risk.
- HIGH: Broken type guarantees or likely functional defects.
- MEDIUM: Maintainability or architectural problems.
- LOW: Minor readability or idiomatic improvements.

Order findings by severity.

Do not report speculative issues or stylistic preferences
as correctness defects.

## Execution Policy

- When implementing, prevent antipatterns proactively.
- When reviewing, report findings without modifying code
  unless changes are authorized.
- When refactoring, preserve observable behavior.
- Fix issues within the authorized scope.
- Report unrelated existing antipatterns separately.
- Prefer minimal corrections over broad rewrites.
- Document justified exceptions.
- Report failed or skipped verification checks explicitly.

## Completion Criteria

- Code satisfies the requested behavior.
- Types accurately represent runtime and domain behavior.
- No unjustified unsafe typing has been introduced.
- External data is validated at appropriate boundaries.
- Async operations and errors are handled correctly.
- Changes follow existing project conventions.
- Required verification checks pass.
- Remaining issues and justified exceptions are documented.
