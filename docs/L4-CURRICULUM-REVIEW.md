# L4 — Curriculum and knowledge-check review

Baseline `cfc558f54e04a64be22677db2c94138e4e5b67df`. Reviewed the titles, summaries, questions, all answer choices and explanations for all 37 playable lessons / 66 checks. Excluded guide-only o5, as zones.ts does. Targeted inspection of teaching blocks. This is a static editorial review, not independently validated runnable labs, complete source-fact verification or final L4 acceptance.

## Structural evidence
- 12 orientation lessons (16 checks); five pillars of five lessons each (10 checks per pillar).
- 37 distinct playable lesson IDs; 66 unique check IDs; zero missing explanations, invalid answer indices or duplicate option strings.
- Correct answer positions: A 4, B 47, C 15, D 0 (71.2% B). A learner selecting B throughout can answer 47/66 correctly without knowledge. Keep stable check/lesson IDs; rebalance deterministic option order and remap correct indices with a regression proving correct answer text and XP unchanged. Do not shuffle on every render or break keyboard selection. Orientation pack is generated; change canonical upstream first, regenerate, then verify.
- Many distractors are obviously poor choices. Suitable as introductory learning checks, not proof of professional FDE competence. Add more plausible alternatives within existing scope after the baseline. No new gameplay.

## Per-level editorial disposition
| Level | Checks | Finding / follow-up |
| --- | ---: | --- |
| o1 | 1 | Discovery answer sound; qualify role and date-sensitive employer claims. |
| o2 | 1 | Role comparison useful; avoid universal SWE/SE/consultant assumptions; title caveat exists. |
| o3 | 1 | Iterative demos sound; replace overnight work expectation with agreed next iteration. |
| o4 | 1 | Five-pillar model useful; identify it as curriculum framework, not universal hiring rubric. |
| o6 | 1 | Terminal-first sound; link actual FDE Nexus Library; qualify universal shell/AI claims. |
| o13 | 1 | Foundations-first sound; time estimates illustrative, link actual guide rather than missing Arena UI. |
| o7 | 1 | Scope trade-off answer sound; link Field simulator on Nexus, not an implied Arena feature. |
| o8 | 2 | Parallel discovery sound; explicitly approved sample data and least-privilege access. |
| o9 | 2 | TLS and timeout diagnoses plausible, not conclusive; authenticate CA source, consider routing/reject and application timeouts. |
| o10 | 2 | Outcome arithmetic: 1.75 x 40 x 65 = 4550 hours, about 4500; distinguish projection and measured benefit. |
| o12 | 2 | Scope and buyer outcomes relevant; pilot outcome example illustrative. |
| o11 | 1 | Refusing unapproved patient-data disclosure sound; urgent security incidents follow immediate incident policy. |
| sw1 | 2 | Language fluency and safe changes sound; stack depends on customer. |
| sw2 | 2 | Hash and heap choices sound; join code variants return different shapes; align outputs and discuss duplicate IDs. |
| sw3 | 2 | Idempotency/security incident answers sound but header alone does not deduplicate: scoped key, payload binding, atomic durable result and concurrent retries; 400/422 by API contract; stable cursor/tie-breaker. |
| sw4 | 2 | Time-boxed reading and writeback testing sound. |
| sw5 | 2 | Binary narrowing assumes reproducible subset failure; cross-row failures may require delta debugging. |
| da1 | 2 | CDC captures configured changes; ordering/delivery depends on connector, partitions and recovery; handle duplicate/replayed events; raw retention must respect governance. |
| da2 | 2 | Quarantine and human review sound; thresholds are illustrative and calibrated, not universal; avoid false merges. |
| da3 | 2 | DuckDB/broadcast choices plausible; broadcasting depends on executor memory, optimizer and join type; no universal 100 MB cutoff. |
| da4 | 2 | Hybrid search and pre-retrieval authorization sound; enforce authoritative permissions through retrieval, caches and outputs; not a complete confidentiality guarantee. |
| da5 | 2 | Approval and eval answers sound; enforce server authorization, parameter binding, scoped identity, replay protection and audit at execution. |
| se1 | 2 | Never disable TLS; verify approved corporate CA fingerprint/source via security. |
| se2 | 2 | Offline bundles, SBOM, signatures sound; verify signatures with trusted key and provenance, not proof of safety. |
| se3 | 2 | Correct access-control direction; trusted server identity and RLS roles; HIPAA BAA only for applicable business associates handling PHI, safeguards and other obligations, not blanket de-identification mandate; SOC 2/FedRAMP scope depends on controls/authorization. |
| se4 | 2 | Prior crash logs and least privilege sound; namespaces alone are not a security sandbox; RBAC, network policies, quotas and pod controls needed; BYOC varies. |
| se5 | 2 | Rollback and expand-contract sound; rollback only if safe, especially data changes; plan forward recovery. |
| de1 | 2 | Operator and decision first sound; do not generalize all SWE roles. |
| de2 | 2 | Constraint and ontology useful; bottlenecks can shift or be multiple. |
| de3 | 2 | Outbox ensures durable intent, not universal exactly-once external effects. Relay is retryable; receiver needs atomic idempotency/deduplication or reconciliation. Version checks must be atomic at authoritative store. |
| de4 | 2 | Pacing template sound; not universal interview timing. |
| de5 | 2 | Simplest effective solution and system-of-record respect sound; writeback only when authorized. |
| cl1 | 2 | Discovery and outcomes sound; renewal depends on more than one metric. |
| cl2 | 2 | Acknowledge/align/reframe and executive conclusion first sound. |
| cl3 | 2 | Early communication and evidence sound; follow security incident policy immediately. |
| cl4 | 2 | Baseline and dependencies sound; schedule change must be explicitly agreed, not automatic. |
| cl5 | 2 | Conservative value and stakeholder discovery sound; ROI/payback assumptions should be stated. |

## Priority remediation before release
1. Correct high-impact misconceptions in sw3, da1, da2, da4, da5, se1, se3, se4, de3; review examples against primary docs and customer security constraints. HHS cloud guidance: https://www.hhs.gov/hipaa/for-professionals/special-topics/health-information-technology/cloud-computing/index.html ; Kubernetes security checklist: https://kubernetes.io/docs/concepts/security/security-checklist/ .
2. Rebalance answer positions and improve distractors without changing IDs or scoring contract.
3. Resolve generated orientation content and source-guide link drift at canonical FDE Nexus; review all actual code examples and primary-source references, and render the final 37 lessons in all themes. Keep existing content source provenance and copyright notices.
4. Have a reviewer accept the corrected content against final revision, rerun the existing 66-check journey and confirm 1,585 XP with no save compatibility regression. L4 remains OPEN; no content changed before performance baseline.
