# L4 — Curriculum corrections candidate

Baseline cfc558f54e04a64be22677db2c94138e4e5b67df. Application content changes here intentionally require new acceptance. Do not merge before L3.2 physical baseline is accepted.

- 38 targeted pillar text corrections address idempotency, CDC, data retention, matching calibration, Spark broadcast assumptions, RAG authorization, AI approvals, TLS trust, HIPAA, Kubernetes namespace isolation, safe rollback and writeback. The hash-join examples now return the same output shape under a stated unique-key assumption.
- Correct answer positions A/B/C/D now 17/17/16/16 versus 4/47/15/0. Stable explicit orientation ID mapping is presentation-only and the generated pack is updated consistently. Pillar options reordered in place; no random reorder on render.
- 66/66 isolated permutation checks preserve each corrected answer text and option multiset; 37 levels and 66 unique IDs remain. Two Vitest tests added; no actual Vitest or browser run asserted.
- Sources: https://debezium.io/documentation/reference/stable/configuration/eos.html ; https://spark.apache.org/docs/latest/sql-performance-tuning.html ; https://kafka.apache.org/23/design/design/ ; https://www.hhs.gov/hipaa/for-professionals/special-topics/health-information-technology/cloud-computing/index.html ; https://kubernetes.io/docs/concepts/security/security-checklist/ .
- Exact upstream learning-content MIT license at source revision 3eb9c1983df520e214ed17fd492965466ed05623 copied into THIRD-PARTY-NOTICES. Not a complete notice inventory or original-code licensing decision.

Pending canonical orientation wording/link improvements, remaining editorial review, primary-source and code-example validation, CI, full browser journey and final matched performance/accessibility evidence. No release authorization.
