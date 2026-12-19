---
name: diagnosing-bugs
description: Diagnose hard failures, flaky behavior, or performance regressions through a tight feedback loop and evidence-backed hypotheses.
metadata:
  source_repo: mattpocock/skills
  source_revision: 6634aff3416b6cd9cc6ac825ab68349096ff35eb
  license: MIT
---

# Diagnosing Bugs

Redact secrets and personal data from commands, logs, traces, and captured artifacts before presenting or storing them.

Build the smallest practical feedback loop that exercises the reported symptom: a failing test, focused command, request replay, browser script, trace, measurement, or controlled reproduction. Tighten it for speed, determinism, and specificity. For intermittent failures, improve the reproduction rate rather than claiming a clean repro.

Minimize the failing case, then rank a small set of falsifiable hypotheses. Test one prediction at a time with targeted instrumentation or comparison. Distinguish observations, hypotheses, and conclusions; do not call the final error message the root cause without tracing the earliest incorrect state.

If a reliable loop is impractical, explain the attempts and request the smallest missing artifact or access instead of inventing certainty. A requested fix should add a regression check at the correct seam, rerun the original scenario, and remove temporary instrumentation. Diagnosis alone does not authorize code changes.
