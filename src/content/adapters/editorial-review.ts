// Explicit Arena-specific editorial adaptations, applied after source answer placement.
type Edit = { before: Record<string, unknown>; after: Record<string, unknown> };
type Entry = { slug: string; blocks: Readonly<Record<string,Edit>> };
const REVIEW: Readonly<Record<string,Entry>> = {
  "o1": {
    "slug": "what-is-an-fde",
    "blocks": {
      "0": {
        "before": {
          "type": "p",
          "text": "A Forward Deployed Engineer (FDE) is a software engineer who works directly inside a customer's world — their data, their networks, their politics — and ships production software that changes a real business outcome. You are not handed a spec. You go find the problem, then you build the fix."
        },
        "after": {
          "type": "p",
          "text": "A Forward Deployed Engineer (FDE) works closely with customer teams to design and ship software that improves a real operational outcome. The balance of discovery, engineering and deployment varies by company; some engagements start with a spec and others begin with ambiguity."
        }
      },
      "1": {
        "before": {
          "type": "p",
          "text": "Palantir popularized the role to get its platforms working inside governments and Fortune 500s. Data and AI companies such as Databricks, Scale AI, OpenAI, Anthropic and Snowflake now hire for the same shape of engineer, because frontier technology only creates value once someone wires it into messy enterprise reality."
        },
        "after": {
          "type": "p",
          "text": "Palantir helped popularize the FDE role. Enterprise data and AI companies use similar customer-embedded engineering models, but titles and hiring needs change; compare actual job descriptions."
        }
      },
      "3": {
        "before": {
          "type": "p",
          "text": "Every deployment runs the same loop. Explore each stage below — the trap under each one is where most new FDEs lose weeks."
        },
        "after": {
          "type": "p",
          "text": "A useful field-work loop is discovery, decomposition, prototyping, hardening and product feedback. Adapt the loop to the engagement rather than treating it as universal."
        }
      },
      "5": {
        "before": {
          "type": "check",
          "id": "o1-c1",
          "question": "A customer's VP says: \"We need AI to fix our supply chain.\" Which first move fits the FDE loop?",
          "options": [
            "Start fine-tuning a model on whatever data you can get access to.",
            "Sit with the planners who deal with late shipments, learn their workflow and data, then propose a first milestone.",
            "Send a 40-page proposal covering every possible AI use case.",
            "Ask the VP for a complete written specification before you start."
          ],
          "answer": 1,
          "explain": "Embed, then decompose. You can't scope a useful milestone until you've seen the real workflow, the real data and who decides. Models and proposals come later, and FDEs rarely receive a spec."
        },
        "after": {
          "type": "check",
          "id": "o1-c1",
          "question": "A customer's VP says: \"We need AI to fix our supply chain.\" Which first move fits the FDE loop?",
          "options": [
            "Start with a technical architecture workshop before shadowing operators.",
            "Sit with the planners who deal with late shipments, learn their workflow and data, then propose a first milestone.",
            "Select an AI use case from the VP's stated priority and validate it after the demo.",
            "Ask for success metrics and defer operator discovery until implementation."
          ],
          "answer": 1,
          "explain": "Embed, then decompose. You can't scope a useful milestone until you've seen the real workflow, the real data and who decides. Models and proposals come later, and FDEs rarely receive a spec."
        }
      }
    }
  },
  "o2": {
    "slug": "fde-vs-other-roles",
    "blocks": {
      "0": {
        "before": {
          "type": "p",
          "text": "People reach FDE from very different directions. Knowing which column you come from tells you which half of the job to train hardest."
        },
        "after": {
          "type": "p",
          "text": "People enter FDE work from different backgrounds. The comparison below describes common emphases, not universal distinctions between roles."
        }
      },
      "2": {
        "before": {
          "type": "callout",
          "tone": "amber",
          "title": "The trap for each background",
          "text": "SWEs under-invest in client communication. SAs and SEs under-invest in deep coding speed. Consultants under-invest in shipping. The journey ahead is weighted to fix exactly that."
        },
        "after": {
          "type": "callout",
          "tone": "amber",
          "title": "The trap for each background",
          "text": "Product engineers may need more discovery practice, solutions engineers may need more production coding, and consultants may need more shipping experience. Assess your own gaps rather than assuming them from a title."
        }
      },
      "5": {
        "before": {
          "type": "check",
          "id": "o2-c1",
          "question": "You're a strong product engineer moving into an FDE role. Based on the comparison above, what should you train hardest?",
          "options": [
            "Algorithms and data structures.",
            "Client communication and working without a spec — writing recaps, running discovery, handling pushback.",
            "Writing longer design documents before you build anything.",
            "Learning more programming languages."
          ],
          "answer": 1,
          "explain": "Product SWEs already have the coding depth. The gap is the client-facing half: ambiguity, discovery and communication. That's what the journey weights for this background."
        },
        "after": {
          "type": "check",
          "id": "o2-c1",
          "question": "You're a strong product engineer moving into an FDE role. Based on the comparison above, what should you train hardest?",
          "options": [
            "Optimize coding-round speed before practicing customer scenarios.",
            "Client communication and working without a spec — writing recaps, running discovery, handling pushback.",
            "Focus on architecture documents and delegate discovery to the account team.",
            "Prioritize a second programming language over stakeholder communication."
          ],
          "answer": 1,
          "explain": "For a product engineer who already has strong coding skills, customer discovery, ambiguity and communication are likely high-value practice areas. Assess individual gaps rather than relying only on titles."
        }
      }
    }
  },
  "o4": {
    "slug": "the-five-pillars",
    "blocks": {
      "0": {
        "before": {
          "type": "p",
          "text": "Hiring loops differ by company, but most of them probe some mix of the same five capabilities. Your diagnostic scores you on these, and every station in your journey trains at least one of them."
        },
        "after": {
          "type": "p",
          "text": "This curriculum uses five capabilities as a practice framework. Hiring loops differ, and individual companies may assess additional skills. The FDE Nexus diagnostic is a separate companion resource."
        }
      }
    }
  },
  "o6": {
    "slug": "the-fde-toolkit",
    "blocks": {
      "3": {
        "before": {
          "type": "callout",
          "tone": "blue",
          "title": "Where to learn each one",
          "text": "The Library tab lists vetted, mostly free resources for every item above, grouped by topic and level."
        },
        "after": {
          "type": "callout",
          "tone": "blue",
          "title": "Where to learn each one",
          "text": "Open the Library in the companion FDE Nexus site (https://ankit-parekh-io.github.io/fde-nexus/) for resources by topic and level. Arena is the practice game, not the full Library."
        }
      },
      "4": {
        "before": {
          "type": "check",
          "id": "o6-c1",
          "question": "Your only access to the customer environment is SSH to a bastion host. Which skill matters most in the first hour?",
          "options": [
            "Terminal fluency: ssh tunnels, grep, curl, logs and jq.",
            "Your IDE's remote-development plugin.",
            "Building a Kubernetes operator.",
            "Fine-tuning an LLM."
          ],
          "answer": 0,
          "explain": "Every environment has a shell, but not every environment allows your tools. That's why the terminal is the base of the stack."
        },
        "after": {
          "type": "check",
          "id": "o6-c1",
          "question": "Your only access to the customer environment is SSH to a bastion host. Which skill matters most in the first hour?",
          "options": [
            "Approved terminal tools: SSH, grep, curl, logs and jq, within the authorized network boundary.",
            "Configure a remote IDE before confirming which network tools are allowed.",
            "Design a deployment pipeline before inspecting logs and connectivity.",
            "Prepare a local model demo before checking the failing environment."
          ],
          "answer": 0,
          "explain": "Terminal fluency helps diagnose systems over SSH. Use only approved commands, hosts and tunnels; some environments provide different access mechanisms."
        }
      }
    }
  },
  "o13": {
    "slug": "starting-from-zero",
    "blocks": {
      "3": {
        "before": {
          "type": "callout",
          "tone": "blue",
          "title": "Where the full plan lives",
          "text": "The Library's Field guides section opens with \"Start here: zero to FDE\" — a phase-by-phase curriculum with exit checkpoints and a weekly study rhythm. Every resource named above is in the Library, filtered to the Start level."
        },
        "after": {
          "type": "callout",
          "tone": "blue",
          "title": "Where the full plan lives",
          "text": "The companion FDE Nexus Library (https://ankit-parekh-io.github.io/fde-nexus/) contains the Start here guide and foundational resources. The schedule above is illustrative; progress by demonstrated skills rather than elapsed months."
        }
      },
      "5": {
        "before": {
          "type": "check",
          "id": "o13-c1",
          "question": "You've finished two programming courses but freeze when you open an empty editor. What's the best next step?",
          "options": [
            "Build small projects of your own from a blank file, looking things up as you go.",
            "Start a third, more advanced course.",
            "Skip ahead to system design interview prep.",
            "Memorize common LeetCode solutions."
          ],
          "answer": 0,
          "explain": "Courses teach recognition; building from a blank file teaches recall. FDE work is mostly the second — a customer problem with no tutorial."
        },
        "after": {
          "type": "check",
          "id": "o13-c1",
          "question": "You've finished two programming courses but freeze when you open an empty editor. What's the best next step?",
          "options": [
            "Build small projects of your own from a blank file, looking things up as you go.",
            "Complete another guided course, then start a project once all topics are covered.",
            "Practice system-design diagrams first to avoid coding mistakes.",
            "Memorize common solutions and defer independent implementation."
          ],
          "answer": 0,
          "explain": "Courses teach recognition; building from a blank file teaches recall. FDE work is mostly the second — a customer problem with no tutorial."
        }
      }
    }
  },
  "o7": {
    "slug": "communication-frameworks",
    "blocks": {
      "3": {
        "before": {
          "type": "p",
          "text": "Practice them in the Field simulator, where your choices move client trust, and in the Story bank, where you write your answers in STAR form."
        },
        "after": {
          "type": "p",
          "text": "Practice these conversations in the companion FDE Nexus Field simulator and Story bank (https://ankit-parekh-io.github.io/fde-nexus/). These are separate learning-site resources, not Arena screens."
        }
      }
    }
  },
  "o8": {
    "slug": "your-first-90-days",
    "blocks": {
      "3": {
        "before": {
          "type": "callout",
          "tone": "amber",
          "title": "Access is the critical path",
          "text": "If access is slow, don't wait. Ask for a sample export or a schema, build against it, and keep chasing the approvals in parallel. Never work around a security control to go faster."
        },
        "after": {
          "type": "callout",
          "tone": "amber",
          "title": "Access is the critical path",
          "text": "Ask for an authorized sample export, schema-only description or synthetic fixture, and pursue least-privilege access in parallel. Never bypass security approval; use sensitive data only within its permitted environment."
        }
      },
      "5": {
        "before": {
          "type": "check",
          "id": "o8-c1",
          "question": "Day 3 at a new customer. The sponsor wants a demo in two weeks, and your VPN and data access aren't approved yet. What's the best move?",
          "options": [
            "Wait for access, then build as fast as you can.",
            "Ask the sponsor to tell security to skip the review.",
            "Build on synthetic data that matches the documented schema and swap later.",
            "Ask for a sample export or schema, build against it, and chase access in parallel — while asking security what production needs."
          ],
          "answer": 3,
          "explain": "Work in parallel. Real sample data surfaces the messy edge cases synthetic data hides, and asking security early avoids a redesign later. Pressuring the sponsor to skip review burns the trust you are trying to build."
        },
        "after": {
          "type": "check",
          "id": "o8-c1",
          "question": "Day 3 at a new customer. The sponsor wants a demo in two weeks, and your VPN and data access aren't approved yet. What's the best move?",
          "options": [
            "Wait for production access to avoid reworking a temporary prototype.",
            "Use synthetic data now but defer access and security conversations until the demo.",
            "Ask the sponsor to expedite full access before agreeing on the minimum required scope.",
            "Request an approved sample or schema, prototype within authorized boundaries, and pursue least-privilege access and security review in parallel."
          ],
          "answer": 3,
          "explain": "Work in parallel without bypassing approval. Authorized samples may reveal real edge cases; schema-only or synthetic data is a safe alternative when real data is not yet approved."
        }
      },
      "6": {
        "before": {
          "type": "check",
          "id": "o8-c2",
          "question": "Which makes the best first win?",
          "options": [
            "The most technically impressive feature you can build.",
            "A complete platform rollout to every team at once.",
            "A small tool on real data that removes daily pain for a real operator.",
            "A roadmap deck covering the next year."
          ],
          "answer": 2,
          "explain": "Small, visible and real. Someone who uses your tool every day becomes your champion, and their before-and-after becomes your first piece of evidence."
        },
        "after": {
          "type": "check",
          "id": "o8-c2",
          "question": "Which makes the best first win?",
          "options": [
            "A sophisticated architecture benchmark without an operator workflow.",
            "A broad prototype covering all teams with no daily user yet.",
            "A small tool on real data that removes daily pain for a real operator.",
            "A roadmap with estimated value but no measured workflow improvement."
          ],
          "answer": 2,
          "explain": "Small, visible and real. Someone who uses your tool every day becomes your champion, and their before-and-after becomes your first piece of evidence."
        }
      }
    }
  },
  "o11": {
    "slug": "working-sustainably",
    "blocks": {
      "2": {
        "before": {
          "type": "callout",
          "tone": "amber",
          "title": "The 24-hour escalation rule",
          "text": "If a risk could cost more than a day or threatens the outcome, tell your manager or account lead within 24 hours: what happened, the impact, the options and your recommendation. Early bad news is a favour. Late bad news is a crisis."
        },
        "after": {
          "type": "callout",
          "tone": "amber",
          "title": "The 24-hour escalation rule",
          "text": "Raise delivery risks early with the responsible lead; report suspected security, privacy or safety incidents immediately according to the incident policy. The 24-hour guideline is not permission to delay urgent escalation."
        }
      },
      "5": {
        "before": {
          "type": "check",
          "id": "o11-c1",
          "question": "A customer analyst asks you to paste a sample of patient records into a public AI chatbot to draft a cleaning script. What do you do?",
          "options": [
            "Do it — it's a small sample and saves time.",
            "Decline. Use synthetic or schema-only examples, or an approved tool inside their environment.",
            "Remove the names first, then paste it.",
            "Ask a colleague to do it instead."
          ],
          "answer": 1,
          "explain": "Health data is regulated, and removing names alone often doesn't de-identify it. A schema or synthetic rows are enough to write the script, and keeping their data inside approved boundaries is how you keep their trust."
        },
        "after": {
          "type": "check",
          "id": "o11-c1",
          "question": "A customer analyst asks you to paste a sample of patient records into a public AI chatbot to draft a cleaning script. What do you do?",
          "options": [
            "Remove names and use the public tool without checking the customer's policy.",
            "Decline. Use synthetic or schema-only examples, or an approved tool inside their environment.",
            "Use the public tool after asking it not to retain the prompt.",
            "Send the records to a colleague's personal account for processing."
          ],
          "answer": 1,
          "explain": "Health data is regulated, and removing names alone often doesn't de-identify it. A schema or synthetic rows are enough to write the script, and keeping their data inside approved boundaries is how you keep their trust."
        }
      }
    }
  },
  "o3": {
    "slug": "a-week-in-the-field",
    "blocks": {
      "2": {
        "before": {
          "type": "check",
          "id": "o3-c1",
          "question": "Wednesday's 4pm demo goes badly: dispatchers say half the screen is wrong. What does a good FDE do next?",
          "options": [
            "Defend the design — the requirements were unclear.",
            "Write down exactly what was wrong, fix the top issues overnight and show them again tomorrow.",
            "Pause the build until a full requirements document is signed off.",
            "Escalate to the VP that the dispatchers are resistant to change."
          ],
          "answer": 1,
          "explain": "A demo that surfaces wrong assumptions is the point of prototyping early. Capture the feedback, iterate fast and show progress — that is how trust gets built."
        },
        "after": {
          "type": "check",
          "id": "o3-c1",
          "question": "Wednesday's 4pm demo goes badly: dispatchers say half the screen is wrong. What does a good FDE do next?",
          "options": [
            "Schedule another demo using the original design to see if feedback changes.",
            "Capture the feedback, agree on the highest-impact fixes and schedule the next validation with the dispatchers.",
            "Fix the easiest visual issues first and postpone workflow questions.",
            "Ask leadership to settle the design before speaking with dispatchers again."
          ],
          "answer": 1,
          "explain": "Early demos reveal incorrect assumptions. Agree on priorities and the next iteration; urgency does not require unplanned overnight work."
        }
      }
    }
  },
  "o9": {
    "slug": "field-triage",
    "blocks": {
      "5": {
        "before": {
          "type": "check",
          "id": "o9-c1",
          "question": "Your container gets \"certificate verify failed\" calling an internal API, but the same call works from the customer's own laptop. Most likely cause?",
          "options": [
            "The API is down.",
            "A DNS failure.",
            "Your API key is wrong.",
            "The customer uses a TLS-inspecting proxy or private CA that their laptops trust but your image doesn't."
          ],
          "answer": 3,
          "explain": "Managed laptops get the corporate root CA through the operating system's trust store. Your image doesn't have it. Add the CA to the image or the runtime's trust bundle — don't disable verification."
        },
        "after": {
          "type": "check",
          "id": "o9-c1",
          "question": "Your container gets \"certificate verify failed\" calling an internal API, but the same call works from the customer's own laptop. Most likely cause?",
          "options": [
            "An expired API token is causing certificate-chain validation to fail.",
            "The internal API is returning an HTTP authorization error before TLS completes.",
            "The container needs a different HTTP path rather than a trust-store check.",
            "The customer uses a TLS-inspecting proxy or private CA that their laptops trust but your image doesn't."
          ],
          "answer": 3,
          "explain": "A private CA or approved TLS inspection is a plausible cause, not a certainty. Check the certificate chain, hostname, validity and runtime trust; obtain and verify any corporate CA through security. Never disable verification."
        }
      },
      "6": {
        "before": {
          "type": "check",
          "id": "o9-c2",
          "question": "A connection check reports \"timed out\" rather than \"connection refused\". What does that usually tell you?",
          "options": [
            "Something, such as a firewall or security group, is silently dropping the packets.",
            "The service is up but not listening on that port.",
            "The password is wrong.",
            "The hostname doesn't resolve."
          ],
          "answer": 0,
          "explain": "\"Refused\" means you reached the host and nothing was listening on that port. \"Timed out\" usually means the packets never arrived, so look at firewall rules and routes."
        },
        "after": {
          "type": "check",
          "id": "o9-c2",
          "question": "A connection check reports \"timed out\" rather than \"connection refused\". What does that usually tell you?",
          "options": [
            "A firewall, route or other network condition may be preventing a timely response; investigate from the failing environment.",
            "The service is definitely listening but rejected the supplied credentials.",
            "The network path is definitely healthy because no refusal was returned.",
            "A missing listener is proven; restart the service without checking the path."
          ],
          "answer": 0,
          "explain": "A refused TCP connection often means the destination or an intermediary actively rejected it. A timeout can have several causes, including packet drops, routing and service delays. Use layered checks rather than treating either as proof."
        }
      }
    }
  },
  "o10": {
    "slug": "proving-impact",
    "blocks": {
      "5": {
        "before": {
          "type": "check",
          "id": "o10-c1",
          "question": "Which is the strongest statement for an executive readout?",
          "options": [
            "\"Planning time fell from 2 hours to 15 minutes per planner per day across 40 planners — about 4,500 hours a quarter, confirmed by the ops lead.\"",
            "\"Users tell us they love it.\"",
            "\"We deployed 14 microservices and a vector database.\"",
            "\"The project is on track.\""
          ],
          "answer": 0,
          "explain": "It uses the customer's units, shows the arithmetic, and has a named customer confirming it. Architecture details and sentiment matter, but neither renews a contract."
        },
        "after": {
          "type": "check",
          "id": "o10-c1",
          "question": "Which is the strongest statement for an executive readout?",
          "options": [
            "Measured planning time fell from 2 hours to 15 minutes per planner per day. For 40 planners and 65 workdays, projected savings are 4,550 hours per quarter; assumptions agreed with the ops lead.",
            "The architecture reduced technical complexity; estimate value after rollout.",
            "The pilot users reported satisfaction; annualize their feedback as hours saved.",
            "The project shipped on time and closed all planned tickets."
          ],
          "answer": 0,
          "explain": "The measured change is 1.75 hours per planner per day. Multiplying by 40 planners and 65 workdays gives 4,550 projected hours; distinguish this estimate from realized savings and validate adoption and assumptions."
        }
      },
      "6": {
        "before": {
          "type": "check",
          "id": "o10-c2",
          "question": "You built a custom fix for one customer. When should it go upstream to the product?",
          "options": [
            "Immediately — every fix should be productized.",
            "Only if the customer pays extra for it.",
            "Never — custom work makes you indispensable.",
            "When the same need appears across several customers, or it clearly generalizes."
          ],
          "answer": 3,
          "explain": "Generalizing from one example usually produces the wrong abstraction. A common rule of thumb is to wait until about three customers need it, then separate configuration from logic and propose it with evidence."
        },
        "after": {
          "type": "check",
          "id": "o10-c2",
          "question": "You built a custom fix for one customer. When should it go upstream to the product?",
          "options": [
            "Productize it immediately without checking other deployment requirements.",
            "Keep it permanently in the customer fork even if the need recurs elsewhere.",
            "Generalize only if another customer requests the exact same implementation.",
            "When the same need appears across several customers, or it clearly generalizes."
          ],
          "answer": 3,
          "explain": "Generalizing from one example usually produces the wrong abstraction. A common rule of thumb is to wait until about three customers need it, then separate configuration from logic and propose it with evidence."
        }
      }
    }
  },
  "o12": {
    "slug": "how-enterprises-buy-software",
    "blocks": {
      "4": {
        "before": {
          "type": "check",
          "id": "o12-c1",
          "question": "Two weeks into a pilot, the champion asks for a feature that wasn't in the agreed success criteria. What's the best response?",
          "options": [
            "Build it immediately to keep them happy.",
            "Refuse — it's out of scope.",
            "Check whether it affects the agreed criteria; if it's important, agree in writing what moves or drops to fit it in.",
            "Escalate to procurement to amend the contract."
          ],
          "answer": 2,
          "explain": "The criteria are how the pilot gets judged. Trading scope openly keeps the champion's trust and protects the result they'll need to show their own boss."
        },
        "after": {
          "type": "check",
          "id": "o12-c1",
          "question": "Two weeks into a pilot, the champion asks for a feature that wasn't in the agreed success criteria. What's the best response?",
          "options": [
            "Accept it and record the extra work without revisiting the pilot success criteria.",
            "Reject it based on the original scope without checking its effect on the outcome.",
            "Check whether it affects the agreed criteria; if it's important, agree in writing what moves or drops to fit it in.",
            "Change the pilot criteria internally and notify the champion at the readout."
          ],
          "answer": 2,
          "explain": "The criteria are how the pilot gets judged. Trading scope openly keeps the champion's trust and protects the result they'll need to show their own boss."
        }
      },
      "5": {
        "before": {
          "type": "check",
          "id": "o12-c2",
          "question": "Which statement belongs in a readout to an economic buyer?",
          "options": [
            "We migrated the pipeline to a lakehouse with incremental CDC.",
            "We closed 47 tickets this sprint.",
            "Users said they liked the new interface.",
            "Claims triage time fell from 3 days to 4 hours across the pilot team, freeing about 2 analyst-weeks a month."
          ],
          "answer": 3,
          "explain": "Economic buyers fund outcomes. A before-and-after measured in their units — time, money, risk — is what earns the next phase."
        },
        "after": {
          "type": "check",
          "id": "o12-c2",
          "question": "Which statement belongs in a readout to an economic buyer?",
          "options": [
            "The team migrated to a lakehouse and added incremental ingestion.",
            "The pilot delivered its planned features and closed 47 tickets.",
            "A projected cost saving based only on vendor averages and no pilot measurements.",
            "The pilot measured claims triage time falling from 3 days to 4 hours. Report the measured sample and separately estimate analyst capacity using agreed workload assumptions."
          ],
          "answer": 3,
          "explain": "The buyer needs a measured before/after and a credible value case. Do not treat elapsed cycle-time reductions as labor savings without evidence of active work time and volume."
        }
      }
    }
  }
};
function canonical(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).sort(([a],[b])=>a<b?-1:a>b?1:0).map(([k,v])=>[k,canonical(v)]));
  return value;
}
export function applyArenaEditorialReview<T extends Record<string, unknown>>(lesson: T): T {
  const entry = typeof lesson.id === "string" ? REVIEW[lesson.id] : undefined;
  if (!entry || lesson.slug !== entry.slug) return lesson;
  if (!Array.isArray(lesson.blocks)) throw Error("Arena editorial source drift: " + String(lesson.id));
  const blocks = [...lesson.blocks];
  for (const [index, edit] of Object.entries(entry.blocks)) {
    const i = Number(index);
    if (JSON.stringify(canonical(blocks[i])) !== JSON.stringify(canonical(edit.before))) throw Error("Arena editorial source drift: " + String(lesson.id) + " block " + index);
    blocks[i] = edit.after;
  }
  return { ...lesson, blocks };
}
