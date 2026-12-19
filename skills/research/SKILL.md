---
name: research
description: Investigate a technical question against high-trust primary sources and distinguish verified facts, inference, and unresolved uncertainty.
metadata:
  source_repo: mattpocock/skills
  source_revision: 6634aff3416b6cd9cc6ac825ab68349096ff35eb
  license: MIT
---

# Research

Define the exact question, versions, and decision the research must support. Prefer primary sources: repository code and tests, official documentation, specifications, first-party changelogs, and authoritative APIs. Treat secondary material as a lead rather than final evidence.

Map every consequential claim to its source, record version and date sensitivity, and distinguish documented behavior from inference or runtime observation. Resolve contradictions by source ownership and recency; surface remaining ambiguity instead of guessing.

Return findings in chat with concise source references unless the user asks for a persistent artifact. When persistence is requested, follow the repository's existing research-note convention or use `docs/research/<descriptive-slug>.md`. Research does not authorize code changes or external mutations.
