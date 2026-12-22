# L4 — Final learning-quality candidate

Base d19d6c9ebbdf5e1783e319c0323bd761a6a03688. Scope: 37 playable lessons and 66 checks; excludes nonplayable o5 and separate simulation datasets. Earlier [review](L4-CURRICULUM-REVIEW.md) and [technical corrections](L4-CURRICULUM-CORRECTIONS.md) retained.

- Static validation executed against candidate data: 37 lesson IDs, slugs, durations, block-type sequences; 66 check IDs, original answer indices, four distinct choices, nonempty questions/explanations; answer distribution 17/17/16/16. Maximum XP 1585 (37 x 25 + 66 x 10). No save-schema or scoring changes.
- 25 block-level orientation adaptations across 12 lessons; 12 additional technical distractor sets. Role variability, sustainable iteration, companion-site references, least privilege and approved samples, TLS diagnosis, projected value, urgent escalation, and pilot measurement clarified. Exact source block matching after answer positioning guards against upstream drift. Canonical FDE Nexus is unchanged; these are explicit Arena-specific adaptations.
- Previously corrected technical claims cross-checked against [HHS](https://www.hhs.gov/hipaa/for-professionals/special-topics/health-information-technology/cloud-computing/index.html), [Kubernetes](https://kubernetes.io/docs/concepts/security/security-checklist/), [AWS transactional outbox](https://docs.aws.amazon.com/prescriptive-guidance/latest/cloud-design-patterns/transactional-outbox.html), and [Spark](https://spark.apache.org/docs/latest/sql-performance-tuning.html). Targeted primary-source review, not exhaustive fact verification.
- Only playable code block sw2 Python hash join: executed a fixture with unique customer IDs, repeated order IDs and missing matches; both versions returned equal pairs.
- All 49 named guide section references checked against eight actual upstream guide files at commit d0aeea956cd8b1723087bf6bee54b48ad2898f85, zero missing headings. Heading existence is source traceability, not proof every upstream claim is correct.

| Level | Source guide at reviewed upstream commit | Sections |
|---|---|---:|
| sw1 | [SOFTWARE_FUNDAMENTALS_AND_VELOCITY.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/SOFTWARE_FUNDAMENTALS_AND_VELOCITY.md) | 2 |
| sw2 | [SOFTWARE_FUNDAMENTALS_AND_VELOCITY.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/SOFTWARE_FUNDAMENTALS_AND_VELOCITY.md) | 1 |
| sw3 | [SOFTWARE_FUNDAMENTALS_AND_VELOCITY.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/SOFTWARE_FUNDAMENTALS_AND_VELOCITY.md) | 2 |
| sw4 | [SOFTWARE_FUNDAMENTALS_AND_VELOCITY.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/SOFTWARE_FUNDAMENTALS_AND_VELOCITY.md) | 2 |
| sw5 | [SOFTWARE_FUNDAMENTALS_AND_VELOCITY.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/SOFTWARE_FUNDAMENTALS_AND_VELOCITY.md) | 3 |
| da1 | [ENTERPRISE_DATA_AND_INTEGRATION.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/ENTERPRISE_DATA_AND_INTEGRATION.md) | 2 |
| da2 | [ENTERPRISE_DATA_AND_INTEGRATION.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/ENTERPRISE_DATA_AND_INTEGRATION.md) | 2 |
| da3 | [ENTERPRISE_DATA_AND_INTEGRATION.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/ENTERPRISE_DATA_AND_INTEGRATION.md) | 2 |
| da4 | [APPLIED_AI_IN_ENTERPRISE.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/APPLIED_AI_IN_ENTERPRISE.md) | 2 |
| da5 | [APPLIED_AI_IN_ENTERPRISE.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/APPLIED_AI_IN_ENTERPRISE.md) | 3 |
| se1 | [AIRGAP_SECURITY_AND_NETWORKING.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/AIRGAP_SECURITY_AND_NETWORKING.md) | 2 |
| se2 | [AIRGAP_SECURITY_AND_NETWORKING.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/AIRGAP_SECURITY_AND_NETWORKING.md) | 1 |
| se3 | [AIRGAP_SECURITY_AND_NETWORKING.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/AIRGAP_SECURITY_AND_NETWORKING.md) | 2 |
| se4 | [CLOUD_DEPLOYMENT_AND_OPERATIONS.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/CLOUD_DEPLOYMENT_AND_OPERATIONS.md) | 2 |
| se5 | [CLOUD_DEPLOYMENT_AND_OPERATIONS.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/CLOUD_DEPLOYMENT_AND_OPERATIONS.md) | 3 |
| de1 | [DECOMPOSITION_PLAYBOOK.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/DECOMPOSITION_PLAYBOOK.md) | 2 |
| de2 | [DECOMPOSITION_PLAYBOOK.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/DECOMPOSITION_PLAYBOOK.md) | 3 |
| de3 | [DECOMPOSITION_PLAYBOOK.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/DECOMPOSITION_PLAYBOOK.md) | 3 |
| de4 | [DECOMPOSITION_PLAYBOOK.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/DECOMPOSITION_PLAYBOOK.md) | 1 |
| de5 | [DECOMPOSITION_PLAYBOOK.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/DECOMPOSITION_PLAYBOOK.md) | 1 |
| cl1 | [CLIENT_DIPLOMACY_AND_SURVIVAL.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/CLIENT_DIPLOMACY_AND_SURVIVAL.md) | 2 |
| cl2 | [CLIENT_DIPLOMACY_AND_SURVIVAL.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/CLIENT_DIPLOMACY_AND_SURVIVAL.md) | 1 |
| cl3 | [CLIENT_DIPLOMACY_AND_SURVIVAL.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/CLIENT_DIPLOMACY_AND_SURVIVAL.md) | 1 |
| cl4 | [BUSINESS_ACUMEN_AND_DOMAINS.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/BUSINESS_ACUMEN_AND_DOMAINS.md) | 2 |
| cl5 | [BUSINESS_ACUMEN_AND_DOMAINS.md](https://github.com/ankit-parekh-io/fde-nexus/blob/d0aeea956cd8b1723087bf6bee54b48ad2898f85/docs/guides/BUSINESS_ACUMEN_AND_DOMAINS.md) | 2 |

## Acceptance

Static editorial and structural candidate prepared; added two Vitest cases. Existing CI retains source-drift check and executes full three-browser regression on this branch only. Browser evidence and independent final human review pending. L3.4 previous revision does not certify changed content. Physical L3.2 deferred not passed, manual accessibility and L5 publication gates remain open. No new gameplay, dependencies, paid service or deployment.
