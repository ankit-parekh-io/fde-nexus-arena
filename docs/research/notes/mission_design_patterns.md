# Mission Design Patterns for Judgment-Training Games (FDE Learning Game)

Scope note: 15 tool calls. Primary sources were reached for Shute and Rahimi (stealth assessment primer, full text), Low et al. (pressure training meta-analysis, abstract page), Duolingo's streak blog, and CISA tabletop packages (index). Other findings come from search snippets or secondary summaries and are marked as such. Cathy Moore's blog returned HTTP 403 on fetch, so her guidance below is from search-result summaries only.

## 1. Mission structure: briefing, play, debrief/after-action review; scenario-based learning; action mapping

### Takeaway
The best-supported single pattern is a structured debrief (after-action review, AAR) after every mission. Meta-analyses put its effect around d = 0.67 to 0.79. Scenario frameworks (Clark's six components, Moore's action mapping, CISA's SitMan, injects and hotwash) give the mission skeleton.

### Cited Findings
- AAR meta-analysis (Keiser and Arthur): 61 studies (107 effect sizes; 915 teams, 3,499 individuals). The overall improvement was d = 0.79 across training criteria. "Alignment" and "objective performance review media" (for example replays and logs) consistently increased effectiveness. Highly structured AARs beat less structured ones in military settings, but structure made no difference in healthcare. Effectiveness depends on interacting design characteristics. — [Keiser & Arthur via EconBiz record](https://www.econbiz.de/Record/meta-analysis-task-and-training-characteristics-that-contribute-attenuate-the-effectiveness-the-after-action-review-debrief-keiser-nathanael/10013438768) (secondary summary; exact year and venue not verified)
- Tannenbaum and Cerasoli (2013) debrief meta-analysis: 46 samples, N = 2,136. Debriefs improved effectiveness over controls by about 25% (d = 0.67). — [PubMed 23516804](https://pubmed.ncbi.nlm.nih.gov/23516804/); [CEBMA PDF](https://cebma.org/assets/Uploads/Tannenbaum-Cerasoli.pdf)
- Ruth Colvin Clark's scenario-based e-learning model has six components: task deliverable (the learning objective), trigger event (what starts the scenario), case/scenario data, guidance and instruction, feedback (intrinsic versus instructional), and reflection. — [O'Reilly, Scenario-Based e-Learning, Ch. 3](https://www.oreilly.com/library/view/scenario-based-e-learning-evidence-based/9781118416457/xhtml/Chapter03.html); [review in Issues and Trends in Educational Technology](https://journals.librarypublishing.arizona.edu/itlt/article/id/1473)
- Cathy Moore distinguishes branching scenarios from one-scene "mini-scenarios". Mini-scenarios work well for covering many topics. She publishes guidance on how many decision points to include and how learners can recover from mistakes. She suggests prototyping plots in Twine or LucidChart, or with sticky notes. Her action-mapping process starts from the business goal and the observable actions, not from content. — [Cathy Moore blog: scenario design category](https://blog.cathy-moore.com/category/scenario-design/); [Scenario design course page](https://blog.cathy-moore.com/scenario-design-online-course/); [Toolkit](https://blog.cathy-moore.com/?p=15503) (403 on fetch; summary from search results)
- CISA Tabletop Exercise Packages (CTEPs) separate a player-facing Situation Manual (SitMan) from a Facilitator/Evaluator Handbook that players must not see. SitMan modules contain scenario "injects" plus discussion questions. Agendas end with a "Hot Wash". The process continues with an After-Action Report/Improvement Plan (AAR/IP), structured as exercise overview, analysis of objectives, then observations and recommendations (HSEEP-compliant). Topics include insider threat, vendor supply-chain compromise, ICS and open-source software. — [CISA CTEP index](https://cisa.gov/cisa-tabletop-exercises-packages); [CTEP Exercise Planner Handbook](https://www.cisa.gov/sites/default/files/2023-01/2_-_ctep_exercise_planner_handbook_2021_final_508.pdf); [AAR/IP Template](https://www.cisa.gov/sites/default/files/publications/8%20-%20CTEP%20AAR-IP%20Template%20%282020%29%20FINAL_508.pdf); [Vendor Supply Chain Compromise SitMan](https://cisa.gov/sites/default/files/2024-08/Vendor-Supply-Chain-Compromise-CTEP-Situation-Manual-082024-508.docx)
- Sitzmann (2011) meta-analysis of computer-based simulation games for adult workforce training. Compared with comparison groups, trainees had higher self-efficacy (d = 0.52), declarative knowledge (d = 0.28), procedural knowledge (d = 0.37) and retention (d = 0.22). Learning was greatest when trainees were active rather than passive, could replay as often as they wanted, and when the game was embedded in a broader program. — [PMC review citing Sitzmann](https://pmc.ncbi.nlm.nih.gov/articles/PMC4748544); [Games and Learning summary](https://www.gamesandlearning.org/?p=150) (secondary; study count reported as 65 in one source and 55 in another)

### Inferences
- **Mission skeleton** (combines Clark, CISA and AAR): Briefing (trigger event plus task deliverable, for example "customer CTO wants a demo in 48h on an air-gapped cluster") → Case data packet (logs, org chart, Slack threads, data samples) → Play, with decision points and timed injects → Hotwash (immediate self-assessment: what was supposed to happen, what happened, why, what to sustain or improve) → AAR/IP artifact (exportable).
- AAR evidence favors replaying the learner's own decision log during the debrief ("objective performance review media"). The game should record a timeline of choices and show it back during the AAR, not just a score.
- Sitzmann's replay moderator suggests unlimited mission replay with alternate seeds or injects.
- Separating "SitMan" from "facilitator handbook" maps onto data design: hidden scenario state (the true root cause, the stakeholder's true priorities) versus the briefing the player sees.

### Gaps
- Clark Aldrich's specific frameworks (for example his "linear, cyclical, open-ended" content types and "practiceware") were not retrieved this session.
- Kirkpatrick-level transfer evidence (Level 3/4) for scenario games was not found. Sitzmann's measures are Level 2 (learning) and retention.
- Moore's concrete numbers (for example recommended decision points per scenario) could not be verified because her blog returned 403.

## 2. Branching narrative, consequence meters and delayed consequences

### Takeaway
Show consequences through the story rather than through "Correct/Incorrect" feedback (Moore's core principle; Clark's "intrinsic feedback"). Tabletop injects are the professional mechanism for delayed and compounding consequences.

### Cited Findings
- Sitzmann defines simulation games as placing trainees in a decision-making exercise in an artificial environment "so they can learn the consequences of their choices". — [PMC review](https://pmc.ncbi.nlm.nih.gov/articles/PMC4748544)
- Clark's model separates intrinsic feedback (the scenario responds) from instructional feedback (an expert explains). — [O'Reilly index](https://www.oreilly.com/library/view/scenario-based-e-learning-evidence-based/9781118416457/xhtml/Index.html)
- Moore covers how learners recover from mistakes in branching scenarios, so that a bad choice does not just end the scenario. — [Cathy Moore scenario design category](https://blog.cathy-moore.com/category/scenario-design/)
- CISA SitMan modules use sequential injects with discussion questions, so later injects can escalate earlier situations. — [Insider Threat CTEP (hosted copy)](https://2026cyber.pacourts.us/assets/Tabletop%20Exercise%20(TTX)%20Packages/CISA%20-%20Insider%20Threat.docx); [CISA CTEP documentation](https://cisa.gov/resources-tools/training/cisa-tabletop-exercise-package-documentation)

### Inferences
- **Hidden-state meters pattern:** keep trust, credibility and risk/technical debt as hidden variables. Reveal them only through character behavior (a stakeholder stops replying, security escalates to the CISO) and then fully in the AAR. Visible meters risk learners gaming the numbers instead of reading the situation.
- **Delayed-consequence pattern:** a shortcut in mission 3 (for example skipping data-lineage documentation) re-surfaces as an inject in mission 7 (an audit finding). This tests judgment in a way that immediate feedback cannot.
- **Recoverable branches** (Moore): use "fold-back" branches, where a poor choice leads to a harder but salvageable path. A meaningful failure state should be rare.

### Gaps
- No primary evidence was retrieved comparing visible versus hidden consequence meters.
- No quantitative evidence was found on delayed versus immediate consequences in professional sims. Medical and military wargaming literature on this was not reached.

## 3. Progression systems reflecting real mastery

### Takeaway
Build progression on an explicit competency model, scored from in-mission evidence (evidence-centered design), with adaptive supports driven by estimated mastery rather than by XP volume.

### Cited Findings
- Stealth assessment captures action logs, scores them automatically with in-game rubrics, and aggregates them in real time (for example with Bayesian networks) into evolving mastery estimates per competency. Those estimates then drive adaptive learning supports "unobtrusively so as to not interrupt gameplay". — [Shute & Rahimi 2022, Stealth Assessment primer](https://myweb.fsu.edu/vshute/pdf/SA_Primer.pdf)
- Shute and Rahimi advise developing the competency model first, iteratively with experts and literature. Evidence indicators are defined top-down via ECD, with bottom-up data mining added later. — [Shute & Rahimi 2022](https://myweb.fsu.edu/vshute/pdf/SA_Primer.pdf)
- Sitzmann's moderators: active learning, unlimited replay, and embedding in a wider program all increased learning. — [Games and Learning summary](https://www.gamesandlearning.org/?p=150)

### Inferences
- **Skill tree as competency model:** nodes such as Problem Decomposition, Deployment in Restricted Networks, Data Wrangling, AI System Evaluation, Incident Response and Stakeholder Management. Each node unlocks after N independent pieces of evidence across at least 2 different missions, not after an XP total.
- **Diagnostic placement:** a short opening mission whose logged choices seed the competency estimates, then route the learner.
- **Adaptive difficulty without a backend:** a simple client-side scoring table per competency (a lightweight stand-in for a Bayes net) can select the next mission or the inject intensity.

### Gaps
- No sources were retrieved on adaptive-difficulty algorithms (for example dynamic difficulty adjustment or knowledge tracing) or on mastery-learning effect sizes (Bloom or Kulik). Karl Kapp's work was not retrieved.

## 4. Time pressure and mid-mission twists (stress inoculation)

### Takeaway
Training under realistic pressure has a medium-sized benefit for performance under pressure (g = 0.67), for both novices and experts. Stress inoculation is classically staged: education first, then skills, then graduated application.

### Cited Findings
- Low et al. (2021) pressure-training meta-analysis: 14 studies (10 sport, 4 law enforcement), 394 participants. Effect on performance under pressure g = 0.67 (95% CI 0.43–1.12) after removing one outlier, with low heterogeneity (I² = 17.1%). No clear moderators were found. The benefit held for novices and experienced performers and for open and closed tasks. The authors recommend pressurized training environments over simply more training volume, and call for retention tests. — [Low et al., Essex repository](https://repository.essex.ac.uk/26305/)
- Saunders, Driskell, Hall and Salas (ARI Research Note 96-27) meta-analysed stress inoculation training, defined as a three-stage intervention beginning with an educational phase. — [DTIC ADA309082](https://apps.dtic.mil/sti/pdfs/ADA309082.pdf) (effect sizes not extracted this session)
- Driskell and Mullen (ARI 95-38) evaluated training approaches for stress environments, including overlearning, mental practice and stress inoculation. — [DTIC ADA297385](https://apps.dtic.mil/sti/pdfs/ADA297385.pdf)

### Inferences
- **Graduated pressure pattern:** in early tiers, missions are untimed with full information. Mid tiers add a soft clock. Late tiers add hard clocks plus "twist injects": the customer changes requirements mid-mission, the network becomes air-gapped, the data schema changes, or the model regresses in production. This is the stress-inoculation sequence of explanation, then skill practice, then application under stress.
- Tell learners in the briefing that twists will occur (the education phase). The aim is a practiced response, not an ambush.
- Low et al. flag retention as untested, so pair pressure missions with spaced re-play (section 7).

### Gaps
- Numeric Saunders et al. effect sizes were not extracted. No evidence was found specific to knowledge-work or engineering (non-physical) tasks.

## 5. Assessment inside the game: stealth assessment, ECD, rubrics, exportable artifacts

### Takeaway
ECD's three models (competency, evidence, task) are the design spine. Stealth assessment has been validated in many games. The FDE game should also produce artifacts (design docs, AAR/IPs, incident timelines) that serve as both evidence and portfolio pieces.

### Cited Findings
- ECD has three models. The competency model is what you want to measure. The task model is the features of tasks that elicit evidence. The evidence model bridges the two through evidence identification (scoring) and evidence accumulation (statistical aggregation). — [Shute & Rahimi 2022](https://myweb.fsu.edu/vshute/pdf/SA_Primer.pdf)
- Validated stealth assessments include: systems thinking (Taiga Park), social skills (Zoo U), persistence (Poptropica), creative problem-solving (Oblivion), causal reasoning (World of Goo), problem-solving (Plants vs Zombies 2), and physics, creativity and persistence (Physics Playground). The authors conclude the evidence suggests stealth assessment is "valid, reliable, and does support learning". This is the authors' own review. — [Shute & Rahimi 2022](https://myweb.fsu.edu/vshute/pdf/SA_Primer.pdf)
- In Physics Playground, students learned physics through play and rated enjoyment about 4 on a 1–5 scale, with no differences by gender or ethnicity. — [Shute & Rahimi 2022](https://myweb.fsu.edu/vshute/pdf/SA_Primer.pdf)
- The authors say feedback type and timing (an advance organizer before the task versus reflection after) is critical but under-researched, and that feedback should not disrupt engagement. — [Shute & Rahimi 2022](https://myweb.fsu.edu/vshute/pdf/SA_Primer.pdf)
- CISA's AAR/IP template (overview, objectives analysis, observations with recommendations) is a ready-made artifact format. — [CISA AAR/IP template](https://www.cisa.gov/sites/default/files/publications/8%20-%20CTEP%20AAR-IP%20Template%20%282020%29%20FINAL_508.pdf)

### Inferences
- Pattern: each mission ends with the learner writing a deliverable (architecture sketch, customer email, incident postmortem, AAR/IP). The game scores the deliverable with a published rubric for self-assessment, then exports it as Markdown or PDF for a portfolio.
- Combine stealth signals (which logs did they open, did they ask about data lineage before deploying) with explicit rubric self-assessment. Show the learner the gap between the two (calibration).

### Gaps
- No evidence was retrieved on the validity of learner self-assessment against rubrics, or on portfolio export in games.

## 6. Social/collaborative patterns without a backend

### Takeaway
No direct sources were found this session. The patterns below are design inferences from tabletop and AAR practice.

### Cited Findings
- Tabletop exercises are built for groups (facilitator, players, evaluators) and come as downloadable packages that organizations run themselves. This is a "bring your own group" model that needs no central server. — [CISA CTEP fact sheet](https://www.cisa.gov/sites/default/files/2023-02/ctep_fact_sheet_v._11_16_2021_final.pdf); [CISA CTEP index](https://cisa.gov/cisa-tabletop-exercises-packages)

### Inferences
- **"Facilitator mode" export:** one learner plays the stakeholder from a printable facilitator handbook while a peer plays the FDE. This doubles as mock-interview pairing.
- **Async peer review:** the exported AAR/IP and the rubric can be shared through GitHub gists or forums.
- **Daily challenge:** a deterministic seed derived from the date gives every player the same scenario with no backend (Wordle-style shareable result).

### Gaps
- No evidence was found on async peer review effectiveness, or on Wordle-style seeded daily challenges in learning games.

## 7. Retention loops: streaks done well versus badly; spaced review; short sessions

### Takeaway
Streaks are associated with retention in Duolingo's own data. Forgiving mechanics (streak freezes) raised activity without increasing skipped days. Critics argue loss-aversion framing has weak habit-science support. Use forgiving streaks plus spaced re-play of past missions.

### Cited Findings
- Duolingo reports that a streak-extension animation (with special milestone animations) made new learners 1.7% more likely to still be active 7 days later. Allowing two equipped Streak Freezes raised daily active learners by 0.38%, without encouraging more days off. — [Duolingo blog: How the streak builds habit](https://blog.duolingo.com/how-duolingo-streak-builds-habit)
- Learners who reach a 7-day streak are 3.6 times more likely to complete their course. This is a correlation, not a causal effect. — [Duolingo blog](https://blog.duolingo.com/how-duolingo-streak-builds-habit); see also [Duolingo streak research](https://blog.duolingo.com/duolingo-streak-research/) and [Improving the streak](https://blog.duolingo.com/improving-the-streak)
- Criticism: an analysis of 859 streak designs argues that streaks run on fear and that missing a day has almost no effect on habit formation. This is a non-peer-reviewed blog. — [Mobbin: Streaks are about losing](https://mobbin.com/blog/streaks-are-about-losing-a-study-of-859-streak-designs.md)
- Academic work ("On or Off Track: How (Broken) Streaks Affect Consumer Decisions", Journal of Consumer Research) suggests broken streaks have demotivating effects beyond the moment. — [INSEAD Knowledge](https://knowledge.insead.edu/marketing/consumer-streaks-are-motivating-key-keeping-them-alive) (full findings not verified)
- Retention gains from simulation games are modest (d = 0.22). — [PMC review citing Sitzmann](https://pmc.ncbi.nlm.nih.gov/articles/PMC4748544)

### Inferences
- Use weekly, not daily, cadence targets with built-in freezes. Frame them as "missions completed this week", not as a loss-framed flame.
- Spaced review: resurface past missions with a new twist inject at increasing intervals. This retests the same competency under new conditions and targets the weak retention effect.
- Keep sessions short: missions decomposed into 10–15 minute "phases", each ending in a save point plus a micro-debrief.

### Gaps
- No spacing-effect sources (for example Cepeda et al. or Bjork) were retrieved this session. Duolingo's figures are company-reported A/B results.

## 8. LLM/AI characters as role-play stakeholders (2024–2026 evidence, risks, no-backend feasibility)

### Takeaway
Evidence from medical communication training is early and mixed. LLM simulated patients are acceptable and usable, and one small RCT found gains, but a larger one-year RCT found no clear advantage over conventional role-play. The main risks are sycophancy (agreeable personas cave), persona drift over long dialogues, and realism limits. Hostile stakeholders are especially hard to keep hostile.

### Cited Findings
- A one-year RCT in medical students (JMIR 2026) found communication skills improved mainly through motivation and engagement. The AI-supported group did not clearly outperform conventional training. The same source summarizes Wang et al. (n = 56): GPT-simulated patients outperformed conventional role-play on OSCEs. It also summarizes Tyrrell et al. (n = 378): both AI and actor training improved self-reported skills. — [JMIR 2026 e91886](https://www.jmir.org/2026/1/e91886) (snippet-level)
- Dartmouth deployed an LLM "AI Patient Actor" with 94 first-year students. It was perceived as an acceptable adjunct, especially for formative practice with immediate feedback. — [Thesen et al. 2025](https://geiselmed.dartmouth.edu/thesen/wp-content/uploads/sites/111/2025/10/Thesen-et-al-2025-Generative-AI-as-the-first-patient-MSE.pdf)
- A JMIR Medical Education mixed-methods study (2025) found AI virtual patients promising for communication training despite realism limits. — [JMIR Med Educ 2025 e81271](https://mededu.jmir.org/2025/1/e81271/PDF)
- An arXiv preprint (2025) used LLMs to simulate difficult patient styles ("accuser", "rationalizer", from the Satir model). — [arXiv 2503.22250](https://www.arxiv.org/abs/2503.22250)
- Sycophancy: across 13 open-weight models and 4,950 prompts, persona agreeableness predicted sycophancy in 9 of 13 models. — [Too Nice to Tell the Truth, ACL 2026](https://aclanthology.org/2026.acl-long.1421/); [arXiv 2604.10733](https://arxiv.org/pdf/2604.10733)
- Persona drift: role adherence degrades in extended dialogues, compared with typical 5–10-turn benchmarks. — [Persistent Personas? arXiv 2512.12775](https://arxiv.org/html/2512.12775v2)
- Drift is often triggered by meta-reflection requests or by emotionally vulnerable users. "Activation capping" is proposed as a mitigation (a model-internal technique, not available through prompting). — [The Assistant Axis, arXiv 2601.10387](https://arxiv.org/html/2601.10387)
- Significant instruction drift can occur within about 8 conversation rounds in LLM-simulated conversations. The paper compares the timing and content of re-prompting interventions. — [Prompting Against Persona Drift, arXiv 2609.24532](https://arxiv.org/pdf/2609.24532)

### Inferences
- Constrain the LLM stakeholder with a scripted hidden-state card (goals, red lines, what they will not concede, trust threshold) and re-inject it every few turns, given the roughly 8-round drift finding.
- Keep authoritative scoring outside the LLM. The game's deterministic state machine decides trust changes. The LLM only renders dialogue, and an optional LLM rubric check runs in the AAR. This limits sycophantic "the angry CTO suddenly agrees" failures.
- No-backend feasibility: either "bring your own API key" called directly from the client (exposes the key in the browser; acceptable only for a user's own key), or a local model, or the fallback of authored branching dialogue. Design missions to work fully with authored branches, and treat the LLM as an optional enhancement.

### Gaps
- No studies were found of LLM stakeholders in engineering, consulting or enterprise-sales training specifically. All direct evidence is medical. Effect sizes for the JMIR RCTs were not extracted beyond the snippets. No evidence was found on browser-side small models for role-play quality.
