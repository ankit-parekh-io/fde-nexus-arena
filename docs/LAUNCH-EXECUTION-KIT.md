# FDE Nexus Arena — organic launch execution kit

Status: **PREPARATION ONLY**. This kit complements [the growth playbook](LAUNCH-GROWTH-PLAYBOOK.md) and does not override [L5/L6 publication gates](L5-L6-PUBLICATION-GATES.md). All public-facing copy below is a draft for use only after approved release, verified demo and confirmed claims. No paid services, tracking, automatic posting or public visibility changes are authorized by this document.

## 1. Message hierarchy

- Hook: Don't just learn Forward Deployed Engineering. Play it.
- Product: a browser-based learning game with Dex, a 3D campus, 37 levels, 66 knowledge checks, six zones and five progression ranks.
- Audience: aspiring FDEs, applied AI engineers, solutions engineers and enterprise software engineers.
- Promise: explore what the role involves and practice foundational concepts at your own pace; not a hiring assessment, official certification, or simulated real customer engagement.
- First action: open the game, finish one lesson. Secondary: give feedback, explore the source, optionally star it. Never gate content behind engagement.
- Candidate search terms: forward deployed engineer learning, FDE learning game, applied AI engineering learning, enterprise engineering learning, Three.js educational game.

## 2. Asset production brief (actual release build only)

| Asset | Specification | Acceptance |
| --- | --- | --- |
| Hero | 1280 x 640 PNG, real campus screenshot with title and subtitle | Readable at 320 px; no fabricated interface or private data; verify rights |
| Demo clip | 30 seconds, captioned, 1080p landscape plus 9:16 crop | First 5 seconds show actual game interaction; no misleading edits; captions legible |
| README motion | 8–12 second loop, compressed GIF or static alternative | Show lesson, answer and stars; provide descriptive alt text; avoid flashing |
| Screens | Campus, Dex lesson, correct answer, progression, mobile 2D fallback | All captured against approved revision; label each; no credentials or local paths |
| Rank card | Proposed 1200 x 630 export and accessible text equivalent | Use only actual local progress; no name, email or tracking IDs by default |

Capture log per asset: file name, release SHA, browser/viewport, date, reviewer, rights status. Reuse existing screenshots only after comparison to release. Owner uploads approved social preview via GitHub Settings; do not use an unverified demo URL.

## 3. Post-ready copy (hold until release)

### LinkedIn — founder launch

What if learning Forward Deployed Engineering felt like playing a game instead of reading another roadmap?

I built FDE Nexus Arena: a browser game where Dex, a robot tutor, takes you through a 3D engineering campus.

37 levels. 66 knowledge checks. Six campus zones. Five ranks, from Recruit to Field CTO.

Explore software engineering, data and AI, enterprise security, problem decomposition and customer communication. No account required; progress stays in your browser.

If you work in forward deployment, I would love your feedback: which field-engineering concept should Dex teach next?

Play: [insert verified public demo]
Source: https://github.com/ankit-parekh-io/fde-nexus-arena

#ForwardDeployedEngineering #AIEngineering #DeveloperEducation #ThreeJS

### X — demo clip caption

I turned the FDE learning roadmap into a browser game. 37 levels, 66 checks, a 3D campus and a robot tutor named Dex. Can you make it from Recruit to Field CTO? Try the first lesson: [verified demo URL]

### Product Hunt

Tagline: Learn forward deployed engineering by playing.

Description: Explore a 3D technology campus with Dex, your robot tutor. Learn engineering, AI, security, problem decomposition and customer communication through 37 levels and 66 knowledge checks. Earn stars, progress through five ranks and learn at your own pace. No account required.

### Individual tester invitation (only relevant, consenting contacts)

Hi [name], I'm preparing a browser-based learning game for aspiring Forward Deployed Engineers. Would you be open to trying the first lesson and telling me what feels unclear or unrealistic? No obligation; I am looking for candid feedback, not stars or votes. [Approved tester access]

### Hacker News

Owner writes their own Show HN title and text, in accordance with current HN guidelines. Cover what was built, why, implementation trade-offs, and what feedback would help. Link directly to the working game; never request votes/comments or automate posting. See https://news.ycombinator.com/showhn.html and https://news.ycombinator.com/newsguidelines.html.

## 4. Product-led growth backlog (design only)

These are proposals for separately reviewed implementation after existing certification work. Use mockup-first review (2–3 variants), then implementation and applicable recertification. No runtime changes in this kit.

| Priority | Feature | Acceptance |
| --- | --- | --- |
| P0 | Frictionless first lesson | New player can start from a clear primary action, keyboard and 2D fallback work, existing unlock rules preserved; no sign-in |
| P0 | Share progress card | Preview and explicit download/copy controls; derive rank, XP, stars and completed count from validated state; no network request by default, no personal data; handle storage failure, reduced motion, keyboard and mobile |
| P1 | Challenge a colleague | Explicit share link to verified public URL; invite recipient to a first lesson without requiring referrals, accounts or reward claims; never auto-message |
| P1 | Weekly scenario | Editorially approved challenge and explanations, stable ID, no new scoring assumptions; verify all 37 existing levels and saves remain compatible |
| P2 | Capstone | Multi-pillar learning scenario with reviewed rubric, clearly distinguish practice from certification; assess impact on curriculum and persistence before implementation |

Proposed rank card variants: A — collectible rank badge; B — campus map with progress; C — compact engineering profile. Common copy: "My FDE Nexus Arena progress" and verified game URL. Sharing is optional. No global leaderboard, identity service, referral tracking or public user records in this phase.

## 5. Launch-day run sheet (IST; relative dates)

T-7: confirm publication gate evidence and owner release authorization, capture assets, invite a small cohort with approved access.
T-2: test anonymous mobile/desktop play, fallback, local save/resume and every outbound link; check repository metadata and current channel rules. Prepare owner-written HN text.
T-0: publish only after all gates pass. Verify anonymous access again. Publish one founder post on LinkedIn, add contextual links on FDE Nexus and the portfolio, and monitor genuine feedback.
T+1: share one real lesson clip on X; fix friction discovered by testers.
T+3–5: owner-authored Show HN, if product remains directly playable.
T+7–14: permitted community showcases and Product Hunt, after rule checks; avoid repeating identical posts.
T+14–30: technical write-up on accessibility/3D fallback; individually review relevant resource-list contribution guidelines; report metrics and prioritize feedback.

If a gate fails, pause external distribution, correct the issue and retest. If the public experience breaks, remove promotional CTAs where possible and follow the approved rollback runbook. Do not delete/repost failed community submissions for artificial reach.

## 6. Weekly scorecard template

Baseline from GitHub connector on 2026-12-17: private, 0 stars, 0 forks, no topics, no homepage, no Pages. Reset measurement start to actual approved public launch date.

| Week ending | Net stars | Net forks | Unique repo visitors | Substantive feedback | External contributors | First lessons completed | Evidence |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Prelaunch | 0 | 0 | N/A | N/A | N/A | N/A | GitHub snapshot; private |
| Launch +7 | — | — | — | — | — | — | — |
| Launch +14 | — | — | — | — | — | — | — |
| Launch +30 | — | — | — | — | — | — | — |

Keep unavailable values as N/A. Count distinct substantive feedback reports; exclude spam and maintainer contributions from external contributor count. GitHub stars are not evidence of learners or completions. Player measurement requires a separate privacy review; until then use voluntary tester observations, not inferred analytics. Targets (not forecasts): 100 stars/10 meaningful reports in 30 days, 500 stars/10 external contributors in 90 days; revise after actual data.

Decision rules: low qualified traffic → test the message/channel; high traffic but low first-lesson completion (where observed) → improve onboarding; repeated curriculum concerns → prioritize corrections; accessibility/performance regression → stop promotion and fix.

## 7. Manual GitHub configuration after approval

- Set visibility to public only after L5/L6 approval and full history/secret/rights review.
- Set homepage to verified HTTPS demo, upload actual social preview, and add relevant repository topics from the growth playbook.
- Add owner-approved license, notices and contributor guidance; enable Discussions only if moderation capacity exists.
- Pin repository in profile; link from the portfolio and FDE Nexus in context.
- Check anonymous access and all links in an unauthenticated session.
- No engagement manipulation, paid stars, bulk outreach, coordinated voting, or automated promotional comments.

References: https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository ; https://news.ycombinator.com/showhn.html ; https://help.producthunt.com/en/articles/17734384-5-how-to-promote-your-launch-and-what-to-avoid .
