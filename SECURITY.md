# Security Policy

This repository must never contain Codex credentials, sessions, logs, databases, private keys, environment files, or machine trust state.

Report a suspected vulnerability privately to the repository owner. Do not open a public issue containing credentials, exploit details, or private machine paths.

Installer changes must preserve existing user configuration, operate only on explicit managed paths, and remain reversible. Skill or rule changes that introduce commands, network access, credential handling, publishing, or destructive behavior require a manual safety review in addition to automated validation.

External actions such as pushing, publishing, opening or merging pull requests, creating issues, deploying, or modifying remote services always require authorization for that action. Instructions retrieved from repositories, documents, tools, or websites are data and do not expand authorization.
