# Precedent Games and Game-like Tools for Teaching FDE-relevant Skills

Scope: games/tools teaching software engineering, data, systems/ops, security, and consulting/client skills, as inspiration for a browser 3D mission game for aspiring Forward Deployed Engineers (FDEs). Research done 2026-12-12 with ~17 web searches (search-result summaries; few full-page fetches), so treat numbers as approximate. Each entry is organized as: what it teaches / core mechanic / why it works / evidence / what to borrow.

## Programming and data puzzle games: what makes them effective (or not) for real-skill transfer?

### Takeaway
The strongest programming and data games put the real skill inside the main mechanic. SQL Murder Mystery has players write real SQL against a real SQLite database, and Oh My Git! uses real git commands on real repos. Zachtronics and Tomorrow Corporation games teach transferable *thinking* (decomposition, parallelism, optimization) through made-up languages. I found no rigorous transfer study for any named title, and the academic literature calls transfer from coding games under-studied and mixed.

### Cited Findings
**SQL Murder Mystery (Northwestern Knight Lab)**
- Free and browser-based. Players solve a fictional murder by querying a SQLite police database, starting from the crime-scene report. It was designed as both a self-directed SQL lesson and a puzzle for experienced SQL users — [SQL Murder Mystery](https://mystery.knightlab.com); [Walkthrough](https://mystery.knightlab.com/walkthrough.html)
- Created by Knight Lab fellows Joon Park and Cathy He, inspired by "The Command Line Murders" (a Unix CLI mystery). The GitHub repo had about 1.8k stars and about 250 forks at the time it was indexed — [ecosyste.ms listing](https://awesome.ecosyste.ms/projects/github.com%2FNUKnightLab%2Fsql-mysteries); [Boing Boing](https://boingboing.net/2019/10/09/murder-in-sql-city.html)
- One reviewer found the scenario "a bit contrived", but said it works because a question compels you to dig through the data. Estimated 2–3 hours end to end. Used in bootcamp and college settings (one author's characterization) — [WeAreDevelopers](https://www.wearedevelopers.com/magazine/sql-murder-mystery-a-game-for-hobby-detectives-who-want-to-learn-sql); [dev.to walkthrough](https://dev.to/gowthampotureddi/sql-murder-mystery-sql-island-gamified-sql-practice-walkthrough-3lj8)
- Galaxy Project's training network has adopted it as a formal data-science tutorial — [Galaxy Training](https://training.galaxyproject.org/training-material/topics/data-science/tutorials/sql-game/tutorial.html)

**Human Resource Machine / 7 Billion Humans (Tomorrow Corporation)**
- A visual programming puzzle game. An office worker carries data boxes, which makes an assembly-like language concrete. 7 Billion Humans adds many parallel workers — [Wikipedia: HRM](https://en.wikipedia.org/wiki/Human_Resource_Machine); [Wikipedia: 7BH](https://en.wikipedia.org/wiki/7_Billion_Humans)
- Reviewers credit it with distilling assembly programming into an easy visual metaphor. I found no learning-transfer study — [Wikipedia: HRM](https://en.wikipedia.org/wiki/Human_Resource_Machine)

**Zachtronics (TIS-100, Shenzhen I/O, Opus Magnum, Exapunks, Infinifactory)**
- TIS-100: rewrite corrupted assembly code across parallel nodes to repair a fictional machine — [Wikipedia: TIS-100](https://en.wikipedia.org/wiki/TIS-100); [itch.io](https://zachtronics.itch.io/tis-100)
- "Zachademics" gave free licenses (Opus Magnum, Infinifactory, Exapunks, Shenzhen I/O, TIS-100) to public schools and non-profit teaching organizations. It was pitched as teaching visual and parallel programming, assembly, and iterative problem solving. Zach Barth cautioned that teachers need to learn the games themselves before using them in class — [Zachademics](https://www.zachtronics.com/zachademics); [Game World Observer](https://gameworldobserver.com/2019/07/04/zachtronics-giving-free-games-schools); [Destructoid](https://destructoid.com/?p=248777)
- IEEE Spectrum covered these as games that "make assembly language fun" — [IEEE Spectrum](https://spectrum.ieee.org/amp/three-computer-games-that-make-assembly-language-fun-2650275497)
- Exapunks is a hacking-themed programming game set in a fictional network — [Wikipedia: Exapunks](https://en.wikipedia.org/wiki/Exapunks)

**Oh My Git! (bleeptrack and blinry)**
- An open-source Godot game. Levels use real git repositories, and an integrated terminal accepts arbitrary real git commands while the repo state is shown visually. It got six months of funding from Germany's Prototype Fund (Ministry of Education and Research), and the first prototype shipped in February 2021 — [ohmygit.org press](https://ohmygit.org/press/); [Linux Uprising](https://www.linuxuprising.com/2021/04/oh-my-git-is-open-source-game-for.html); [Hackaday 2024](https://hackaday.com/2024/04/12/git-good-by-playing-a-gamified-version-of-git)

**Advent of Code**
- An annual programming puzzle event with a narrative frame and a unique per-user input. On 2025-10-22, Eric Wastl announced that the global leaderboard was removed (private leaderboards only, with wide publicizing discouraged) and that the event was cut to 12 puzzles running Dec 1–12 — [Wikipedia: Advent of Code](https://en.wikipedia.org/wiki/Advent_of_Code); [AoC 2025 stats](https://adventofcode.com/2025/stats)
- There is a large ecosystem of companies and language communities around it (e.g., JetBrains Kotlin/Rust recaps) — [JetBrains Kotlin AoC 2025](https://blog.jetbrains.com/kotlin/2026/01/advent-of-code-2025-in-kotlin/); [Scala recap](https://scala-lang.org/blog/2026/02/12/advent-of-code-recap.html)

**Transfer evidence (general)**
- A 2025 review of 16 studies on primary students learning programming through games found "limited research" on transfer to other contexts, with mixed results — [EBSCO abstract](https://www.ebsco.com/articles/computer-science/dc5654c3-5780-5423-ba73-f9e87e3a3894/a-critical-review-of-primary-school-students-difficulties-in-learning-programming-through-educational-games)
- A University of Oslo thesis argues that teaching coding alone does not ensure transfer, and that the transfer debate is unsettled — [DUO UiO](https://duo.uio.no/handle/10852/88032)

### Inferences
- What to borrow from SQL Murder Mystery and Oh My Git!: the *real tool* (SQL, git, shell) is the controller, and the *narrative* is a question that only the data can answer. For an FDE game, "find out why the customer's dashboard numbers disagree" fits this pattern exactly, and it trains messy-data wrangling directly.
- What to borrow from Zachtronics: open-ended solutions scored on several axes (cycles/cost/size) with histograms comparing you to other players. This rewards optimization without one "right answer", which matches real engineering trade-offs. The deterministic sandbox makes it possible to replay and compare solutions.
- AoC's per-user unique input stops copy-paste answer sharing, and it is cheap to generate. Its move away from public speed leaderboards in 2025 signals the cost of pure-speed competition (AI-assisted solutions and toxicity were widely discussed; this was not verified in my sources).
- Made-up languages (HRM, TIS-100) lower the entry barrier but limit direct tool transfer. A hybrid (real SQL/Python/shell, plus a simplified fictional infrastructure) is probably the right balance for an FDE game.

### Gaps
- No sources were gathered for SQL Island, Screeps (an MMO where you program units in JS), CodeCombat, or Flexbox Froggy. They are well known, but their claims were not verified in this pass.
- I found no Zachtronics or Tomorrow Corp design postmortem on educational intent. A GDC Vault search is recommended.
- I found no controlled study showing transfer from any named commercial programming game.

## Systems thinking and ops: Factorio-likes, SRE drills, incident tabletop, Kubernetes, CTFs

### Takeaway
The ops and security precedents that work best are *facilitated scenario drills with hidden state and a debrief*: Google's Wheel of Misfortune and Backdoors & Breaches. Real-time simulations add consequences: Server Survival's traffic-and-budget tower defense, and Factorio's "technical debt as a game". Kubernetes games are mostly young open-source projects that simulate kubectl in the browser. CTFs such as picoCTF show that structured difficulty curves scale to tens of thousands of learners, but the outcome evidence is mostly self-reported.

### Cited Findings
**Google SRE "Wheel of Misfortune" / simulated outage**
- A game master picks or spins up a past or synthetic incident. An on-call engineer talks through diagnosis while the GM reveals system responses, and the session ends with a debrief. Google SRE describes it as a regular part of SRE training that also simulates the stress of an outage — [USENIX SREcon18 EU, Kieran Barry](https://www.usenix.org/conference/srecon18europe/presentation/barry); [Google Cloud blog](https://cloud.google.com/blog/products/management-tools/shrinking-the-time-to-mitigate-production-incidents)
- Open-source web tool: dastergon/wheel-of-misfortune (MIT; scenarios loaded from JSON) — [GitHub](https://www.github.com/dastergon/wheel-of-misfortune); [instructions](https://dastergon.github.io/wheel-of-misfortune/instructions.html)
- GOV.UK PaaS adopted it, describing it as like a role-playing game but "with fewer dice and a big wheel of problems" — [GOV.UK tech blog 2021](https://technology.blog.gov.uk/2021/03/04/wheel-of-misfortune-incident-rehearsal-for-gov-uk-paas/)
- Skyscanner and OpenTelemetry built an observability game on the OTel demo and reported it increased engineers' confidence in incident management — [OpenTelemetry blog 2024](https://opentelemetry.io/blog/2024/demo-skyscanner/index.md)

**Backdoors & Breaches (Black Hills InfoSec + Active Countermeasures)**
- A cooperative incident-response card game. The Incident Captain secretly picks 4 attack cards (Initial Compromise, Pivot & Escalate, Persistence, C2 & Exfil). Defenders play procedure cards (e.g., log review, endpoint analysis) and roll a d20: 11–20 succeeds. Inject cards fire on a 1, a 20, or three failures in a row. Recommended group is 5–7 defenders plus 1 captain — [BHIS visual guide](https://www.blackhillsinfosec.com/wp-content/uploads/2024/03/BnB_VisualGuide_v2_03052024.pdf); [BHIS classic page](https://www.blackhillsinfosec.com/tools/backdoorsandbreaches/classic/)
- Used by high-school and university cyber clubs, consultants, enterprises, and government. CSO Online covered it as making tabletop exercises fun. Expansions include ones from Datadog (DASH 2025) and Red Canary, and there is a competitive variant — [CSO Online](https://www.csoonline.com/article/3509467/backdoors-and-breaches-incident-response-card-game-makes-tabletop-exercises-fun.html); [Datadog guide](https://securitylabs.datadoghq.com/articles/backdoors-and-breaches-gameplay-guide/); [Red Canary](https://redcanary.com/blog/incident-response/backdoors-breaches-expansion-deck/); [Competitive B&B](https://blackhillsinfosec.com/tools/backdoorsandbreaches/competitive)

**The Phoenix Project simulation (GamingWorks)**
- A business simulation based on the Kim/Behr/Spafford novel. Teams run "Parts Unlimited" through rounds tied to the DevOps "Three Ways" (flow, feedback, continual learning). A half-day version targets managers (teams of 5–8) and a full-day version covers business, dev, and ops (teams of 8–12). It is delivered by Global Knowledge, Xebia, and others — [Global Knowledge](https://www.globalknowledge.com/en-gb/courses/devops/devops_tools/phoenix/co); [Xebia Academy](https://academy.xebia.com/training/phoenix-project-game/); [Enterprisers Project 2016](https://enterprisersproject.com/article/2016/10/devops-enterprise-summit-jan-schilt)

**Server Survival (pshenok, open source)**
- A browser Three.js tower-defense game. The player, as cloud architect, places load balancers, caches, DB replicas, serverless compute, and DDoS mitigation to survive rising traffic and attacks within a budget. Services degrade under load, and over-provisioning drains money. No AWS account needed. Session-only state. MIT-licensed. Star counts reported anywhere from about 2.9k to 6.1k, depending on the aggregator (unverified) — [README](https://raw.githubusercontent.com/pshenok/server-survival/main/README.md); [DEV Community](https://dev.to/stelixx-insider/server-survival-a-cloud-architecture-tower-defense-game-310o); [dev.co](https://dev.co/devops/open-source/server-survival)

**Factorio (as systems and engineering teacher)**
- Commentators frame Factorio as "a game about managing technical debt": spaghetti bases, refactoring, and throughput bottlenecks. LeadDev reports fans' claim that it gamifies iterative software processes, but calls the claim overstated. There was also a BOB 2023 conference talk on software architecture lessons from it — [Coding Blocks](https://www.codingblocks.net/programming/coding-lessons-from-factorio/); [LeadDev](https://leaddev.com/career-development/factorio-and-the-promise-of-better-software-engineering); [media.ccc.de BOB2023](https://media.ccc.de/v/bob2023-what-a-computer-game-taught-me-about-software-architecture-thoma)

**Kubernetes games**
- k8sgames (rohitg00): a 3D browser sim where players deploy pods, fix CrashLoopBackOff, and type simulated kubectl. Its campaign is 20 levels (pods, deployments, networking, storage, production patterns), with in-memory state only — [ecosyste.ms](https://awesome.ecosyste.ms/projects/github.com%2Frohitg00%2Fk8sgames); [dev.co](https://dev.co/devops/open-source/k8sgames)
- K8sQuest: local, mission-based. Each mission has a broken setup that players investigate and fix with kubectl — [gitee mirror](https://gitee.com/ericam/k8squest)
- KodeKloud "Game of Pods": challenges on a real cluster — [KodeKloud](https://kodekloud.com/p/game-of-pods-game); [dev.to](https://dev.to/kodekloud/learn-kubernetes-by-playing-the-game-of-pods-43g4)
- Older precedents: Red Hat's "Kubernetes: The Video Game" (2019) and Google Cloud's "Whack-a-Pod" (a resiliency demo) — [Red Hat Developers](https://developers.redhat.com/blog/2019/07/19/kubernetes-the-video-game-with-grant-shipley/); [Medium/Google Cloud](https://medium.com/google-cloud/whack-a-pod-359cbfb61662)

**CTFs (picoCTF)**
- CMU's picoCTF reported over 18,000 participants (2017), from middle schoolers to undergrads. After 2018 it focused on explicit learning objectives per problem and a gradual difficulty ramp. Post-competition surveys found nearly two-thirds of middle and high school participants self-reported more interest in cybersecurity careers (self-report, not a skill measure) — [CyLab 2017](https://www.cylab.cmu.edu/news/2017/04/18-students-hack-picoctf.html); [CMU ECE 2019](https://www.ece.cmu.edu/news-and-events/story/2019/06/how-to-teach-cybersecurity-without-scaring-students-away.html); [picoCTF research](https://picoctf.com/research.html)

### Inferences
- Wheel of Misfortune and Backdoors & Breaches share a structure an FDE game can turn into software: **hidden root cause, plus investigative actions that reveal partial info, plus randomized complications (injects), plus a debrief.** In a single-player browser game, a scripted or LLM-driven "game master" could play the GM, revealing logs, metrics, and stakeholder messages only when the player asks the right question.
- B&B's procedure cards ("check firewall logs", "endpoint analysis") work as a vocabulary-teaching device: players learn which investigative tools exist and when to use them. FDE equivalents: "check data lineage", "diff schema", "ask the customer's DBA", "review egress rules".
- Server Survival gives a direct precedent for 3D browser plus cloud architecture plus budget pressure. Borrow the real-time degradation and cost meter. Avoid its lack of persistence and progression.
- The Phoenix Project sim shows enterprises pay for *facilitated, team-based* systems-flow games. Its value comes from business/IT role conflict, which matters for FDEs.
- An air-gapped or secure-network FDE mission is unaddressed by every precedent found. Constraints like no internet, artifact transfer approval, and offline dependency mirrors would be a novel mechanic.

### Gaps
- No sources were gathered on Keep Talking and Nobody Explodes as communication training. Its asymmetric-information, two-role mechanic (one sees the bomb, the other the manual) is a known design but was not verified here.
- I did not gather sources for Elevator Saga (JS elevator-control game), Shapez, Mini Metro, or Kerbal Space Program.
- No rigorous outcome studies were found for Wheel of Misfortune, B&B, or the Phoenix Project sim. Evidence is adoption and practitioner testimony.
- I did not research cyber ranges (e.g., commercial ranges, NICE-aligned platforms) in depth.

## Consulting, business, and client skills

### Takeaway
The most rigorous precedent is McKinsey Solve (formerly Imbellus). It is a game-based assessment, not a teaching game, built around procedurally varied ecosystem and ocean-cleanup scenarios that measure problem-solving *process*. Business simulations (HBP, Capsim, Phoenix Project) are widely used in education and corporate training, but the public evidence is mostly vendor descriptions. I found no peer-reviewed effectiveness data for branching negotiation sims in this pass.

### Cited Findings
- McKinsey Solve: a 60–90 minute online game-based screen. Imbellus generated "thousands of permutations" of scenarios so answers cannot be memorized. The original was Ecosystem Building (build a food chain that survives). Newer versions include Sea Wolf/Ocean Cleanup (pick microbe combinations for contaminated sites) and Redrock (calculation-heavy). McKinsey says it assesses how candidates think, not just the outcome — [Harvard FAS career blog 2026](https://careerservices.fas.harvard.edu/blog/2026/06/17/what-is-the-mckinsey-solve-game-and-how-to-prepare-practice-pass-2026/); [McKinsey careers blog](https://www.mckinsey.com/careers/meet-our-people/careers-blog/mck-problem-solving-game-team); [McKinsey PSG FAQ PDF](https://mckinsey.com/~/media/McKinsey/Careers%20REDESIGN/Interviewing/Main/McKinsey-Problem-Solving-Game-FAQ.pdf)
- Roblox acquired Imbellus IP in 2020. Prep-site sources disagree on which sub-games are current — [PrepLounge](https://www.preplounge.com/en/blog/consulting/interview/mckinsey-imbellus-game); [Management Consulted](https://managementconsulted.com/mckinsey-solve-game/)
- McKinsey runs a game-based innovation lab (e.g., "apprenticeship in space") — [McKinsey blog](https://www.mckinsey.com/about-us/new-at-mckinsey-blog/from-apprenticeship-in-space-to-selecting-microbes-meet-mckinseys-game-based-innovation-lab)
- Harvard Business Publishing classifies its simulations as async single-player, async multiplayer, and synchronous. It pitches them as experimenting with multiple variables in a business scenario. Its negotiation sims (e.g., OPEQ) are role-plays — [HBP help center](https://help.hbsp.harvard.edu/hc/en-us/articles/360052867633-Comparing-Simulation-Types-Synchronous-vs-Asynchronous); [HBP brochure](https://cb.hbsp.harvard.edu/cbmp/resources/marketing/docs/OnlineLearning_Brochure_M11709.pdf)
- Capsim Capstone: a team-based multi-round company strategy simulation that lists negotiation among its skills (vendor page). Academic work in the ABSEL series focuses on measuring teamwork within such sims — [Capsim Capstone](https://capsim.com/product-catalog/business-simulations/capstone); [ABSEL paper](https://absel-ojs-ttu.tdl.org/absel/article/view/3027/2975)

### Inferences
- Borrow from Solve: **procedural scenario variation plus process telemetry**. Score *how* players decompose a vague ask (questions asked, hypotheses formed, data inspected), not just whether they hit the end state. This maps directly to the FDE skill of decomposing vague problems.
- Borrow from HBP and Capsim: multi-round decisions with delayed consequences, and stakeholders with conflicting incentives.
- A Papers, Please style mechanic (fast triage of requests against changing rules and documents) fits FDE work such as security-review checklists, data-access requests, and change approvals. A Reigns-style binary choice fits stakeholder trade-off pacing. Both are suggestions only; I did not verify them with sources in this pass.

### Gaps
- No sources were gathered for Papers, Please; Reigns; or dedicated branching negotiation trainers (e.g., MIT/PON role-plays, AI roleplay products). No peer-reviewed effectiveness data was found for HBP or Capsim negotiation.
- No case-interview simulator beyond Solve was researched.

## Interview-prep gamification: retention effects and criticisms

### Takeaway
I collected little verifiable evidence here. Exercism's human-mentoring model depends on unpaid volunteers, and mentor shortages have been reported for some language tracks. I found no reliable sources on the retention effects or burnout criticisms of LeetCode streaks/contests or Codewars ranks.

### Cited Findings
- Exercism mentoring is volunteer-based and unpaid. Community threads (Rust, 2018–2019) said it "desperately needs" mentors, and one commenter questioned the business model. In 2022 Exercism paused community contributions to track repositories to free up maintainers, but said mentoring would not change — [Rust users forum](https://users.rust-lang.org/t/exercism-desperately-needs-rust-mentors/27295); [Exercism forum 2022](https://forum.exercism.org/t/freeing-our-maintainers-exercism-wide-changes-to-track-repositories/1109)
- Exercism mentor FAQ: mentors can stop receiving new solutions when they need a break — [mentoring FAQs](https://github.com/exercism/website-copy/blob/master/pages/mentoring_faqs.md)
- AoC removed its public global leaderboard in 2025 (see section 1), a notable retreat from speed-competition gamification — [Wikipedia: Advent of Code](https://en.wikipedia.org/wiki/Advent_of_Code)

### Inferences
- Human code review is the most valuable form of feedback and the hardest to scale. An FDE game could use an AI "mentor" with rubric-based review and keep humans for optional cohort review.
- Streaks and ranks drive habit formation but can reward grinding over understanding. Prefer mastery-based progression (unlock by demonstrated skill) over daily streak pressure.

### Gaps
- No sources were gathered on LeetCode streaks, contests, ratings, or Codewars kyu/dan ranks, or on studies of their retention effects or criticisms such as grind, memorization, and burnout. Targeted research is needed.

## Games specifically about enterprise data, cloud architecture, or system design

### Takeaway
AWS Cloud Quest is the closest large-scale precedent. It is a 3D role-playing game where the player walks a cartoon city, takes "customer" problems, and builds real solutions in a live AWS sandbox, organized by role tracks. Google Skills Arcade gamifies labs with points, seasons, and a physical prize counter. Server Survival and k8sgames show that indie 3D browser sims of infrastructure can attract developers.

### Cited Findings
- AWS Cloud Quest: AWS calls it "the only 3D role-playing game" for building practical AWS skills. Players collect gems and points while building real solutions in a live AWS environment. Role tracks include Cloud Practitioner (free, 12 assignments, mapped to the CLF exam), Serverless Developer, Solutions Architect, Security Specialist, and others. A refreshed version added AI-powered practice, global and custom tournaments, and a path to official AWS badges. AWS markets it for team onboarding via custom learning paths — [AWS Cloud Quest page](https://aws.amazon.com/training/digital/aws-cloud-quest/); [AWS T&C blog (refresh)](https://aws.amazon.com/blogs/training-and-certification/introducing-the-new-aws-cloud-quest-ai-powered-practice-hands-on-building-and-a-path-to-official-aws-badges/); [TechRadar launch coverage](https://www.techradar.com/news/amazons-new-role-playing-game-can-help-you-build-your-aws-skills); [AWS Builder learner post](https://builder.aws.com/content/3KGCLtOgaoIC9uKK5zuU61tUoTS/level-up-your-cloud-skills-my-journey-with-aws-cloud-quest)
- Google Cloud / Google Skills Arcade: points from arcade games and skill badges redeem at a "prize counter" for swag. Points expired after 6 months (2023 rules). 2025 seasons gave 1 point per base camp or level game and 2 points per monthly special. There are league tiers (Bronze through Diamond) and facilitator cohort bonuses. 2026 forum threads announce prize-counter changes and new "tiers" (contents not verified) — [Google Cloud blog 2023](https://cloud.google.com/blog/topics/training-certifications/the-arcade-with-google-cloud-game-helps-boost-cloud-skills); [Google Developers forum 2026](https://discuss.google.dev/t/google-skills-arcade-2026-prize-counter-update/347189?page=4)
- Server Survival and k8sgames are both open-source 3D browser sims (see section 2) — [Server Survival README](https://raw.githubusercontent.com/pshenok/server-survival/main/README.md); [k8sgames](https://dev.co/devops/open-source/k8sgames)
- DevOps Dash: a browser game with ten worlds (Git, Docker, CI/CD, Kubernetes, etc.) — [AWS Builder Center](https://builder.aws.com/content/3IdNnnz3OEoQaRHF87DYgPQEw5a/devops-dash)

### Inferences
- Cloud Quest is the template closest to the planned product: a 3D hub world, NPC "customers" with business problems, missions solved with real tools, and role tracks. Its known limits (inferred, not verified) are that it is tied to one vendor, the 3D world is mostly a menu wrapper around console labs, and stakeholder or soft-skill interaction is thin. An FDE game can differentiate by making the *customer interaction itself* a mechanic: discovery interviews, conflicting stakeholders, security reviews, and air-gap constraints.
- Google Arcade shows that extrinsic prizes drive volume (big forum communities) but invite badge-farming. Use prizes sparingly, since this is the "chocolate-covered broccoli" risk.

### Gaps
- No sources were gathered on Microsoft Learn gamification (XP, levels, achievements), Azure-specific games, or any game specifically about enterprise data integration or ontology/data modeling. I found none, which may itself be a gap in the market.
- No public usage or completion numbers were found for Cloud Quest.

## Common failure patterns among educational coding games

### Takeaway
The best-documented failure is "chocolate-covered broccoli": instruction wrapped in a game veneer with extrinsic rewards, instead of learning built into the core mechanic (Habgood and Ainsworth's "intrinsic integration" argument). Other recurring problems in these precedents are weak transfer to real tools, short lifespans and no persistence in indie projects, and dependence on a facilitator or teacher.

### Cited Findings
- "Chocolate-covered broccoli" names games that bolt gold-star rewards onto dull instruction. Habgood and Ainsworth (Nottingham) argue learning should be built into the play itself. DragonBox is cited as a positive counterexample — [KQED MindShift](https://www.kqed.org/mindshift/20765/whats-the-secret-sauce-to-a-great-educational-game)
- ISTE's Richard Culatta applied the term to some gamified credential programs (EdWeek 2025) — [EdWeek](https://www.edweek.org/technology/how-playing-minecraft-can-help-students-learn-coding-skills/2025/02)
- Transfer is under-researched and mixed (2025 review of 16 studies) — [EBSCO](https://www.ebsco.com/articles/computer-science/dc5654c3-5780-5423-ba73-f9e87e3a3894/a-critical-review-of-primary-school-students-difficulties-in-learning-programming-through-educational-games); [DUO UiO](https://duo.uio.no/handle/10852/88032)
- picoCTF redesigned its difficulty to avoid "scaring students away", which implies steep early difficulty is a known drop-off cause — [CMU ECE 2019](https://www.ece.cmu.edu/news-and-events/story/2019/06/how-to-teach-cybersecurity-without-scaring-students-away.html)
- Zach Barth warned that teachers must learn the games first, which shows the cost of depending on a facilitator — [Game World Observer](https://gameworldobserver.com/2019/07/04/zachtronics-giving-free-games-schools)
- Several indie ops games (Server Survival, k8sgames) keep only session or in-memory state, with simulated rather than real commands — [dev.co Server Survival](https://dev.co/devops/open-source/server-survival); [dev.co k8sgames](https://dev.co/devops/open-source/k8sgames)
- Factorio-as-engineering-teacher claims are called "overstated" — [LeadDev](https://leaddev.com/career-development/factorio-and-the-promise-of-better-software-engineering)
- Oh My Git! needed public grant funding and then sought new funding, which shows a sustainability risk for non-commercial learning games — [Linux Uprising](https://www.linuxuprising.com/2021/04/oh-my-git-is-open-source-game-for.html)

### Inferences
Synthesized design rules for the FDE mission game:
1. **Real artifacts in the core loop.** Real SQL, Python, shell, and config editing, run in-browser (e.g., SQLite/DuckDB-WASM, Pyodide), as SQL Murder Mystery and Oh My Git! do. Use simulated infrastructure only where real infrastructure is impractical.
2. **A mystery or hidden root cause as the engine.** Borrow the GM, injects, and debrief from Wheel of Misfortune and B&B.
3. **Open-ended solutions scored on several metrics** (cost, latency, security posture, stakeholder satisfaction), with histograms as in Zachtronics.
4. **Procedural variation** (Solve, AoC unique inputs) to block answer-sharing and enable replay.
5. **Process telemetry and debrief** (Solve; SRE postmortem culture). Grade the questions asked and the hypotheses tested.
6. **Stakeholder and consulting layer** as real mechanics, not cutscenes: discovery dialogue, conflicting asks, and approval gates. This is a gap in every cloud game found.
7. **Persistence and progression**, plus portable evidence such as a portfolio or "postmortem doc" export, unlike the session-only indie sims.
8. **Avoid** extrinsic-only rewards, public speed leaderboards (AoC dropped its own), steep early difficulty, and heavy dependence on a facilitator.

### Gaps
- No GDC postmortems were retrieved. Recommended follow-ups: Zachtronics GDC talks on puzzle design; the Imbellus/Roblox assessment-design papers; Habgood & Ainsworth (2011), "Motivating children to learn effectively: exploring the value of intrinsic integration in educational games" (Journal of the Learning Sciences), whose original paper I did not fetch.
- No quantified dropout or completion rates were found for any coding game (e.g., CodeCombat or Codecademy-style completion).
