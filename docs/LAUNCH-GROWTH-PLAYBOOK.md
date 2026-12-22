# FDE Nexus Arena — launch and organic growth playbook

Status: PREPARATION ONLY. Public distribution is on hold until engineering, learning-quality, licensing and publication gates are approved. This document is a plan, not evidence of completed outreach, launch, or user adoption.

## Positioning

Headline: Stop reading about Forward Deployed Engineering. Start playing it.

Description: A browser game for learning Forward Deployed Engineering through 37 levels, 66 knowledge checks, six campus zones and a robot tutor. No account is needed; progress stays in the browser. The game is a learning aid, not an employer-endorsed assessment or credential.

Primary audiences: aspiring FDEs, software engineers moving into applied AI, solutions engineers and enterprise engineering teams. Lead with the playable experience; use the FDE Nexus guide as a complementary resource. Avoid unsupported claims such as "first", "official", or guaranteed job outcomes.

## G0 — Release prerequisites (owner sign-off)

- [ ] Review L3.1 manual residuals and close L3.2 device performance, L3.3 persistence and L3.4 integrated acceptance on the intended release revision.
- [ ] Review all 37 levels and 66 checks for correctness, relevance, source attribution and realistic learning outcomes (L4).
- [ ] Complete L5 source/history/secret review, dependency and asset licensing, learning content reuse permissions, branding and security. Choose and add an appropriate license only with owner approval.
- [ ] Approve L6 distribution, make the repository public only after that approval, and publish a static demo using an approved free hosting configuration. Test the public URL, subpath assets, first lesson, local save/resume, 2D fallback and mobile and keyboard flows in a clean browser.
- [ ] Set the repository homepage to the verified demo URL, update README demo CTA and social preview only then, and verify anonymous access. Keep package publishing disabled unless separately approved.

## G1 — Discovery and assets

- [x] Align README branding and repair old public-facing badge/guide links in this PR.
- [ ] Repository description: "A browser game to learn Forward Deployed Engineering. Explore a 3D campus, complete 37 levels, and level up with Dex."
- [ ] Candidate GitHub topics: forward-deployed-engineering, fde, ai-engineering, developer-education, learning-by-doing, gamification, browser-game, threejs, typescript, webgpu, edtech, career-development.
- [ ] Capture real, final-build screenshots: campus overview, Dex lesson, answer feedback, progression, mobile 2D mode. Reuse existing screenshots only if they match the release.
- [ ] Create a 1280 × 640 social preview from authentic game imagery, a short GIF and a captioned 25–35 second demo. Show the lesson interaction in the first five seconds. Verify share previews without exposing private information.
- [ ] Link the Arena from FDE Nexus and the maintainer's portfolio after launch; add reciprocal links, a first-mission CTA and an accurate release notes page.
- [ ] Add contribution guidance, feedback issue template and a handful of genuinely scoped starter issues after licensing approval.

## G2 — Product-led sharing (future implementation, not shipped)

Prioritize a one-click first lesson, then an opt-in local share-card export with rank, stars and completed levels. Exclude learner identifiers by default and never publish without a deliberate share action. Add a weekly scenario challenge only after content review; do not require sign-in, stars, forks, votes or referrals to access learning. No global leaderboard until abuse, privacy and operational costs are reviewed.

## G3 — Organic campaign (relative to approved public launch)

| Window | Channel | Deliverable |
|---|---|---|
| T-7 to T-1 | 10–20 invited testers | Manual, individualized invitations; capture first-lesson friction and curriculum feedback with consent |
| Day 1 | LinkedIn + FDE Nexus | Founder demo post and direct play link; reply to genuine feedback |
| Day 2 | X + developer friends | Short gameplay clip and one concrete lesson takeaway |
| Day 3–5 | Hacker News Show HN | Maintainer writes an authentic post by hand, links directly to playable product; no vote solicitation |
| Day 5–7 | Relevant communities | Share only in permitted showcase threads or with moderator approval; disclose ownership |
| Day 7–14 | Product Hunt | Maker launch with logo, actual screenshots and demo; ask for feedback, never votes |
| Day 10–21 | DEV/Hashnode/portfolio | Technical article: 3D rendering and accessible 2D fallback; explain trade-offs and link demo if relevant |
| Day 15–30 | FDE resource maintainers | Individual relevant contributions, e.g. suggest addition to awesome-fde-resources following its rules; no mass PRs |
| Weekly | Own channels | One actual lesson, one genuine improvement, one feedback question; retire channels that do not engage |

Check current community rules before each submission. No purchased stars, fake accounts, unsolicited bulk messaging, coordinated voting, reward-for-vote schemes or automated promotional comments. No ad spend or paid services without separate approval.

References: [GitHub customization and licensing](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository), [Show HN rules](https://news.ycombinator.com/showhn.html), [Product Hunt promotion rules](https://help.producthunt.com/en/articles/17734384-5-how-to-promote-your-launch-and-what-to-avoid).

## G4 — Copy pack (drafts; publish only after G0)

LinkedIn:
> What if learning Forward Deployed Engineering felt more like playing a game than reading another roadmap?
>
> I built FDE Nexus Arena: a browser game where Dex, a robot tutor, guides you through a 3D engineering campus. Explore 37 levels covering engineering, data and AI, security, problem decomposition and customer communication. Earn stars, build XP and progress from Recruit to Field CTO.
>
> No account required. Progress stays in your browser. I would love feedback from engineers working in the field: which scenario should Dex teach next?
>
> Play: [verified public demo URL]
> Code: https://github.com/ankit-parekh-io/fde-nexus-arena

X:
> I turned the FDE learning roadmap into a browser game. 37 levels, 66 checks, 6 zones, 1 robot tutor. From Recruit to Field CTO. What customer-facing engineering skill should be the next challenge?
> [verified public demo URL]

Product Hunt tagline: Learn forward deployed engineering by playing.

Demo storyboard: 0–4s campus and hook; 4–10s Dex introduces a question; 10–17s player answers and sees feedback; 17–24s XP and rank progress; 24–30s gameplay overview and verified play URL. Use actual capture, not simulated gameplay.

## G5 — Measurement and decisions

Baseline at preparation: private repository, 0 stars, 0 forks, no configured homepage or topics (2026-12-17 GitHub connector snapshot). After public launch, record weekly unique GitHub visitors/clones where available, net stars/forks, actual feedback, contributors and referring channels. GitHub traffic requires appropriate access and has a limited history; export aggregate counts weekly. Do not infer demo activation from stars or clones. If player events are needed, design privacy-preserving opt-in analytics separately; until then, report player metrics as unavailable and use voluntary tester observations.

Planning targets, not forecasts: 100 genuine stars and 10 substantive feedback reports in the first 30 days; 500 stars and 10 external contributors in 90 days; 1,000 stars as a stretch milestone, 10,000 as a long-term aspiration. Track first-level completion and return visits only where consented measurement exists. Prioritize retention and feedback over vanity metrics. If traffic is high but first-lesson completion is weak, fix onboarding; if qualified traffic is low, test a different message or channel. No claims of virality before observed evidence.
