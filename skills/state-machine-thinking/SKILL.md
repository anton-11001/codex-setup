---
name: state-machine-thinking
description: >
  Design, implement, review, and refactor stateful software using
  explicit states, events, controlled transitions, and predictable
  side effects. Prevent implicit state, contradictory boolean flags,
  invalid state combinations, and uncontrolled state mutations.
  Apply across all programming languages, frameworks, and
  architectural layers.
---

# State Machine Thinking

## Objective

Make stateful software predictable, maintainable, and easy to
reason about by explicitly modeling what a system can be,
what events can occur, and how its state can change.

Treat finite state machines as a software engineering principle,
not a framework, library, or UI-specific implementation technique.

## Core Principles

- Make state explicit rather than implicit.
- Make invalid states unrepresentable where practical.
- Model behavior before implementing it.
- Represent mutually exclusive states with a single state value.
- Change state only through well-defined transitions.
- Separate state, events, transition rules, and side effects.
- Derive behavior from the current state.
- Maintain a single authoritative source for each process's state.
- Keep independent stateful processes separate.
- Prefer simple implementations over unnecessary abstractions.
- Use the language's type system to enforce state invariants
  where supported.

## 1. Recognize Stateful Processes

Identify features that have:

- A lifecycle.
- Multiple mutually exclusive conditions.
- Events that change behavior.
- Operations permitted only under certain conditions.
- Asynchronous execution.
- Success, failure, cancellation, or retry paths.
- Business rules governing progression.

Common examples:

- Authentication and authorization workflows.
- Order processing.
- Payment processing.
- Subscription lifecycles.
- File processing and uploads.
- Background jobs.
- Network connections.
- Document approval workflows.
- Resource initialization and disposal.
- User interfaces.
- Distributed workflows.

Whenever behavior depends on the current condition of a process,
consider whether explicit state modeling improves correctness.

Do not introduce a formal state machine for stateless logic
or trivial independent conditions.

## 2. Model State Before Writing Code

Before implementing a stateful feature, identify:

### States

- What meaningful states can the process occupy?
- What is the initial state?
- Which states are terminal?
- Which states are mutually exclusive?
- What data is required in each state?

### Events

- What can happen to the process?
- Which events originate externally?
- Which events represent asynchronous outcomes?
- Which events represent cancellation, timeout, or retry?

### Transitions

- Which events are accepted in each state?
- What is the resulting state?
- What conditions must be satisfied?
- What happens when an invalid event occurs?

### Side Effects

- What operations must occur when a transition happens?
- Can those operations fail?
- How are their outcomes represented as events?
- How are duplicate executions prevented when necessary?

Use a transition table or diagram when it improves clarity.

## 3. Avoid Boolean Flag Combinations

Do not represent mutually exclusive lifecycle states through
multiple independently mutable boolean flags.

Antipattern:

    isLoading
    isProcessing
    isSuccessful
    hasError
    isCancelled

These flags can produce contradictory combinations and force
consumers to reconstruct the actual state.

Preferred:

    status:
      idle
      processing
      succeeded
      failed
      cancelled

Use one authoritative state representation for each lifecycle.

Boolean values remain appropriate for genuinely independent
conditions, configuration options, and derived predicates.

For example:

    isProcessing = state.status == processing

Derived flags must not become independently mutable state.

## 4. Make Invalid States Unrepresentable

Associate state-specific data with the state that requires it.

Antipattern:

    Operation:
      status
      result?
      error?

This permits successful operations without results and failed
operations without errors.

Preferred:

    Operation:
      Idle
      Processing
      Succeeded(result)
      Failed(error)
      Cancelled

Use the language's appropriate constructs:

- Discriminated unions.
- Tagged unions.
- Algebraic data types.
- Sealed classes.
- Enumerations with associated data.
- Explicit state objects.
- Validated domain models.

Do not rely exclusively on runtime conventions when stronger
guarantees are available.

## 5. Define Explicit Transitions

State changes must follow defined transition rules.

Example:

| Current State | Event    | Next State |
| ------------- | -------- | ---------- |
| idle          | start    | processing |
| processing    | complete | succeeded  |
| processing    | fail     | failed     |
| processing    | cancel   | cancelled  |
| failed        | retry    | processing |

Transitions should answer:

- Is this event valid in the current state?
- Are transition guards satisfied?
- What data must be preserved or updated?
- What is the next state?
- What side effects must occur?

Do not permit arbitrary transitions merely because the target
state is a valid member of the state type.

A finite set of state values alone does not constitute a
properly enforced state machine.

## 6. Prevent Uncontrolled State Mutation

Antipattern:

    order.status = shipped

Preferred:

    order.ship()

Or:

    dispatch(ShipOrder)

The transition mechanism must enforce applicable:

- Current-state requirements.
- Business invariants.
- Authorization requirements.
- Transition guards.
- Required side effects.
- Persistence rules.

Prevent callers from bypassing transition logic.

Use encapsulation, restricted setters, immutable state,
reducers, or domain methods as appropriate.

Do not expose unrestricted state setters when doing so allows
invalid transitions.

## 7. Separate Transitions From Side Effects

Prefer deterministic transition logic where practical.

Conceptually:

    transition(currentState, event)
      -> nextState + effects

Keep state calculation separate from external operations such as:

- Network requests.
- Database writes.
- Notifications.
- File operations.
- Timers.
- External service calls.

Represent asynchronous outcomes as explicit events.

Example:

    idle
      -> START
      -> processing
      -> COMPLETED
      -> succeeded

    processing
      -> FAILED
      -> failed

Do not transition to a successful state before the operation
has actually succeeded.

Ensure side effects cannot be accidentally bypassed or repeated
through uncontrolled state changes.

## 8. Handle Invalid Events Explicitly

Define how the system handles events that are not permitted
in the current state.

Depending on the domain:

- Reject the event with a domain error.
- Return a typed failure.
- Ignore the event when intentionally idempotent.
- Record unexpected events when operationally useful.

Do not silently accept invalid transitions.

Do not introduce defensive conditionals throughout consumers
when the transition mechanism can enforce the invariant centrally.

## 9. Derive Behavior From State

Use the current state to determine:

- Available operations.
- Permitted commands.
- Required validation.
- Returned responses.
- Processing behavior.
- Presentation.
- Resource availability.

Prefer explicit state-based dispatch over scattered combinations
of conditions.

Use exhaustive state handling where supported.

Do not use fallback branches that conceal unhandled states.

Keep derived values computed from authoritative state rather
than storing redundant copies.

## 10. Separate Independent State Machines

Do not combine unrelated lifecycles into one large state model.

For example, an account may contain independent processes:

- Account lifecycle.
- Email verification.
- Subscription lifecycle.
- Authentication session.
- Notification delivery.

Model these independently when their lifecycles are independent.

Avoid combinatorial state explosion caused by merging unrelated
conditions.

When processes interact, define explicit coordination rules
and events rather than allowing arbitrary cross-process mutation.

Use hierarchical or parallel state models only when their
complexity is justified.

## 11. Handle Asynchronous and Concurrent Transitions

When applicable, consider:

- Duplicate events.
- Out-of-order events.
- Stale asynchronous results.
- Concurrent transitions.
- Race conditions.
- Cancellation.
- Timeouts.
- Retries.
- Partial failures.

Ensure that a delayed result cannot overwrite a newer state.

Use operation identifiers, version checks, cancellation,
transactional updates, or synchronization where appropriate.

For persisted state, enforce transition invariants at the
appropriate consistency boundary.

Do not assume that validating a transition in memory guarantees
its validity when persisted concurrently.

Make externally retried operations idempotent where required.

## 12. Choose the Simplest Suitable Implementation

Prefer the least complex mechanism that enforces the required
states, transitions, and invariants.

Possible implementations:

- A single explicit state value.
- A discriminated union or equivalent.
- Encapsulated domain methods.
- A transition function.
- A reducer.
- A transition table.
- A dedicated state machine library.
- A workflow engine.

Do not introduce a library merely to follow FSM principles.

Do not introduce a generic state machine abstraction for a
single straightforward workflow.

Escalate implementation complexity only when justified by
actual requirements.

## 13. Prevent State Management Antipatterns

Review new and modified code for:

- Implicit lifecycle state.
- Contradictory boolean flags.
- Multiple authoritative representations of the same state.
- Redundant stored derived state.
- Invalid state combinations.
- State-specific data modeled as loosely optional fields.
- Unrestricted state setters.
- Direct mutation that bypasses transition rules.
- Missing transition guards.
- Arbitrary transitions between valid states.
- Scattered lifecycle conditions.
- Excessive nested conditional logic.
- Side effects triggered from unrelated code.
- Success states entered before operations complete.
- Missing failure, cancellation, or retry handling.
- Non-exhaustive state handling.
- Stale asynchronous results overwriting current state.
- Duplicate side effects.
- Unrelated lifecycles merged into one state machine.
- Unnecessary state machine abstractions.

Evaluate each finding in context.

Do not replace independent boolean conditions or straightforward
stateless logic with unnecessary state machines.

## 14. Test State and Transition Behavior

Test applicable scenarios:

- Initial state.
- Every permitted transition.
- Rejection of prohibited transitions.
- Transition guard conditions.
- State-specific data invariants.
- Terminal state behavior.
- Success and failure paths.
- Cancellation and retry paths.
- Required side effects.
- Prevention of unintended side effects.
- Duplicate and out-of-order events.
- Concurrent transitions.
- Persistence and restoration.

Prefer testing observable behavior and transition contracts
rather than internal implementation details.

Use table-driven or model-based tests when they meaningfully
improve coverage.

## 15. Refactoring Existing Code

When refactoring implicit state:

1. Identify the existing lifecycle.
2. Enumerate valid states.
3. Identify contradictory or unreachable combinations.
4. Document existing events and transitions.
5. Identify state-specific data.
6. Add regression tests for existing intended behavior.
7. Introduce an authoritative state representation.
8. Centralize transition rules.
9. Move side effects to appropriate execution boundaries.
10. Replace scattered conditions with state-derived behavior.
11. Remove redundant state and obsolete flags.
12. Verify behavior and affected consumers.

Preserve intended observable behavior unless changes are
explicitly authorized.

Do not refactor unrelated stateful processes.

## Integration With Other Skills

### writing-plans

For stateful features, include in the implementation plan:

- State definitions.
- Initial and terminal states.
- Events and transition rules.
- State-specific data.
- Transition guards.
- Side effects.
- Concurrency considerations.
- Transition verification and tests.

### implement

During implementation:

- Follow the agreed state model.
- Enforce transition invariants.
- Verify each affected transition.
- Update the plan when new states or events are discovered.
- Report unresolved state-related issues.

### typescript-expert

When using TypeScript:

- Prefer discriminated unions for state-specific data.
- Use exhaustive state handling.
- Avoid assertions that bypass state invariants.
- Derive predicates from authoritative state.
- Use readonly contracts where appropriate.

## Execution Policy

- Apply FSM thinking during planning, implementation, and review.
- Remain language-agnostic and framework-agnostic.
- Follow existing project architecture and conventions.
- Prevent state-related antipatterns proactively.
- Prefer minimal, explicit solutions.
- Do not introduce dependencies without justification.
- Do not expand the authorized scope.
- Document justified exceptions.
- Report verification failures and skipped checks.

## Completion Criteria

- Every meaningful lifecycle state is explicitly represented.
- Mutually exclusive states cannot coexist.
- State-specific data invariants are enforced.
- State changes follow defined transition rules.
- Invalid events are handled intentionally.
- Side effects occur through appropriate execution paths.
- Independent lifecycles remain separate.
- Applicable asynchronous and concurrency risks are addressed.
- State and transition behavior is tested.
- No unnecessary abstractions have been introduced.
- Required verification checks pass.
