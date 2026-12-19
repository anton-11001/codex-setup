# Behavioral Test Placement

Choose the narrowest public boundary that can observe the real requirement:

- Unit tests suit deterministic domain behavior with a stable public function or type.
- Integration tests suit persistence, serialization, framework adapters, and dependency contracts.
- End-to-end tests suit critical user journeys that cannot be proven at a lower boundary.

A test should fail for the defect it claims to catch and survive an internal refactor that preserves behavior. Use the repository's existing framework, fixtures, naming, and test commands.
