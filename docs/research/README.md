# Research

Background research done in December 2026 before building FDE Arena. It asked one question: **what makes a game actually teach a professional skill like forward deployed engineering?**

> [!NOTE]
> The main report recommends a mission-based design called "Forward Base". That design was set aside. The game that shipped is the campus learning journey described in the [main README](../../README.md). The findings below still apply to it.

## Contents

| Document | What it covers |
| --- | --- |
| [FDE_LEARNING_GAME_IDEAS.md](FDE_LEARNING_GAME_IDEAS.md) | The summary report: evidence, risks, five game concepts and the original recommendation |
| [notes/learning_evidence.md](notes/learning_evidence.md) | Meta-analyses on gamification and serious games: what helps learning and what backfires |
| [notes/precedent_games.md](notes/precedent_games.md) | Games and drills that teach software, data, ops, security and consulting skills |
| [notes/mission_design_patterns.md](notes/mission_design_patterns.md) | Briefings, debriefs, stealth assessment, spaced practice and pressure training |
| [notes/web_3d_tech.md](notes/web_3d_tech.md) | Three.js and other web 3D engines: size, performance, CSP and accessibility |

## What carried into the game

| Finding | Where it shows up |
| --- | --- |
| Feedback and explanations drive learning more than graphics do | Every quick check explains the answer, right or wrong |
| Points and badges help only when they reflect real learning | Stars come from first-try answers; replays can't farm XP; no public leaderboard |
| 3D can overload learners | The campus is for orientation; all reading and answering happens in plain HTML panels |
| Canvas content is invisible to assistive technology | Every action works from the HTML panels and keyboard, and the game runs without 3D |
| Respect motion sensitivity | A reduced-motion setting that also follows the device preference |
| Three.js is small and fast enough for the browser | The campus is built in Three.js with a WebGPU renderer and WebGL 2 fallback |

The notes are search-based summaries. Figures are approximate, and each claim links to its source.
