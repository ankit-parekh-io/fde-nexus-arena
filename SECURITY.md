# Security policy

Development preview; no production SLA is represented. Use private vulnerability reporting (Security → Report a vulnerability) if enabled; otherwise contact the maintainer privately via the GitHub profile contact options. Include affected revision, browser, reproduction with synthetic data and impact. Do not open public issues with exploits, secrets or private data.

Arena browser saves and scores are untrusted, not verified credentials. The debug parameter exposes state in the user's own browser for regression instrumentation, not an authorization mechanism. Do not paste unknown commands into DevTools. No server-side authorization is claimed for this static app. Do not add external scripts or telemetry without review.

Before public release review reachable Git history, dependency advisories, license/asset rights, hosting HTTPS and rollback. Rotate discovered secrets before history remediation. Never publish raw secret scan results.
