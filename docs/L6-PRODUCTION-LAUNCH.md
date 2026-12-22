# L6 — Production launch: candidate and authorization gates

Baseline main 94832ddc6a89d0b025f44df9cedc3db43cf0a481, tree 133c805e3e7b9f6209967ff25e800974f75b694c, PR #33 merged. Private; Pages disabled; main unprotected. Original Arena license/rights remain unapproved. This PR does not deploy or grant a license.

## Verified previous evidence

- L3.3 CI 49881913705: six persistence cohorts, 300 reloads/300 UI writes. Physical performance deferred, not accepted.
- L3.4 CI 49884165469: integrated matrix and contract checks passed on its tested revision.
- L4 CI 49885052270: 37 unit tests, 16/16 scenarios, all three browser engines; independent curriculum approval remains outstanding.
- L5 CI 49886880542, job 153737102247, artifact 17041047606: 8 production package notices (12,696 bytes); build 1,151,664 bytes, JS 1,135,155; fingerprint 35967a717437370b2c9d325861f55df03f5ec92566cf675447f26e235816cbd7; 0 npm vulnerabilities in full and production audits; 45 reachable commits, 345 text and 7 binary blobs, four fetched refs; zero Gitleaks findings in fetched history/tracked tree. Literal nickname, local-only save, zero unexpected network requests, privacy/notice serving passed. Tested PR merge-ref tree corresponds to merged main tree; no claim of fresh final candidate certification. See [audit](L5-PUBLICATION-AUDIT.md).
- Raw CI artifacts expire; retain verified summaries and original private evidence before expiry, review sensitive data before publication.

## L6.1/L6.3 — build and approval

The read-only Release candidate workflow runs once for the L6 review branch and can be manually dispatched on main after merge. It runs locked source/content validation, all contract and unit tests, all 16 fresh browser scenarios, six persistence cohorts, focused security smoke, then independently rebuilds an immutable Git archive. Packaging fails unless release and persistence report provenance, exact file manifest, fingerprint, size and recovery/latency evidence match the packaged bytes. Only static site files are uploaded as the candidate; evidence is a separate artifact. No Pages write or OIDC permission. No public deployment occurs from PR or dispatch.

Before changing visibility, record the owner-approved root license for original work (MIT proposed, not granted), rights to assets/research/history, and privacy review of binary files, old prototypes, PR/issues and any unfetched/deleted refs. Record independent L4 review and manual accessibility M01/M05 disposition. Physical-device measurement explicitly deferred; any release must disclose non-certification and obtain explicit risk acceptance of remaining unmeasured gates. Do not infer full certification from cloud tests. No paid infrastructure.

## L6.2/L6.4 — operator-controlled deployment (not activated)

After approval, configure main protection/required CI and private vulnerability reporting where available. Review the final public README, security and license files. GitHub Free Pages requires a public repository; do not change visibility until rights/history approval. Configure Settings > Pages > Source > GitHub Actions, and github-pages environment restricted to main (reviewer protection if available). See https://docs.github.com/en/pages/getting-started-with-github-pages/configuring-a-publishing-source-for-your-github-pages-site.

Approve a separate deployment change after these settings and the final main candidate pass. Proposed manual workflow: verify reviewed main SHA and exact candidate fingerprint, transfer only the verified site artifact to actions/upload-pages-artifact, then actions/deploy-pages in a separate github-pages environment job with pages:write and id-token:write only there. Never deploy the repository root, docs/evidence, or private reports. No automatic deployment on push. Verify artifact bytes before upload; retain verified site and manifest offline for rollback. Artifact expiry is not a durable release archive.

Target URL (unverified, not live): https://ankit-parekh-io.github.io/fde-nexus-arena/ . Do not add it as a live demo until actual HTTPS deployment and verification.

## L6.5/L6.6 — live verification and rollback

After explicit launch approval, tag the reviewed revision, attach the immutable site/checksum and release notes, deploy only its approved bytes. Verify HTTPS, expected canonical origin/subdirectory, HTTP 200 for every manifest path and byte hashes, no unexpected requests, welcome/onboarding, first lesson, local reload, fallback, mobile and theme controls; record final URL and actual browser results. Check privacy and notices from live site. On failure stop promotion and redeploy the previously verified artifact, or unpublish Pages for first launch. Never rewrite main to roll back a deployed artifact. Run a rollback drill before claiming rollback readiness.

Status: RELEASE_CANDIDATE_ONLY / PUBLICATION_HOLD. No root license approval, tag, repository settings, Pages configuration, deployment, or marketing performed. Review before merging; final main candidate must be rerun after any change.

## L6.1 licensing decision — 2026-12-17

Owner explicitly approved MIT licensing for original Arena code. Root LICENSE and package metadata record MIT; build includes original-code license and scope policy. Restored byte-identical upstream learning-content MIT notice (blob 6bf28679d8ee1679bcbc47ef218443b618c9afd5) from the pinned source because the intervening edit removed upstream copyright attribution. Third-party rights remain unchanged. Asset/history publication rights, independent/manual review disposition, physical-performance risk acceptance and explicit public visibility/deployment authorization are not inferred. Final candidate must be regenerated from merged main because distribution bytes and lock metadata change.

## L6.2 configuration handoff

See [repository configuration](L6-2-REPOSITORY-CONFIGURATION.md). MIT is verified on merged main; settings remain private and Pages disabled. Operator-admin execution and verification pending. No additional authorization inferred.
