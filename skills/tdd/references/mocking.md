# Mocking Boundaries

Mock only a genuine boundary such as a remote service, clock, random source, filesystem adapter, or expensive process. Keep domain collaborators real when practical.

Derive mock behavior from an independent contract: official documentation, types, a recorded response, or a contract test. Include relevant errors, not only successful responses. If fidelity is uncertain, prefer a local fake or integration test and state the remaining gap.
