TRACK("aidevops","AI DevOps",["AI in software delivery","Agents for operations","LLMOps","Governance"],[
T("assist",0,"AI coding assistants at scale",[
Q("How would you roll out an AI coding assistant to thousands of engineers?",[
"Phased rollout: pilot teams, champions, then wider waves::pilot|phase|champion|wave",
"Enablement: training, prompt practices, shared examples and office hours::training|enabl|practice|office hours",
"Guardrails: data and IP policy, approved use, human review of output::policy|ip|guardrail|review|data",
"Measure adoption and outcomes, and feed learning back::adoption|measure|metric|feedback"],
"I start with a pilot across varied teams and recruit champions. Rollout comes with training on good prompting and review habits, because licenses alone do not change behavior. Policy covers what code and data may be sent and requires human review of generated code. I track adoption and delivery outcomes and adjust each wave on what the last one taught us.",
"Half of the licensed engineers barely use it after three months. What do you do?"),
Q("How do you measure whether AI assistants improve engineering productivity?",[
"Adoption and usage: active users, acceptance rate, where it is used::active|acceptance|usage",
"Delivery outcomes: lead time, PR cycle time, throughput::lead time|cycle time|throughput|dora",
"Quality guardrail metrics: defects, change failure rate, rework::defect|change failure|quality|rework",
"Developer survey plus a comparison baseline; avoid lines of code::survey|baseline|control|lines of code"],
"I use layers. Usage metrics show whether people use it at all. Delivery metrics such as PR cycle time show whether work flows faster, compared with a baseline or with teams not yet onboarded. Quality metrics confirm speed did not cost stability. Surveys capture what the numbers miss. I avoid lines of code, which rewards the wrong thing.",
"Leadership wants a single productivity number. What do you tell them?")]),

T("aicicd",0,"AI in the pipeline",[
Q("Where would you add AI to a CI/CD pipeline, and where would you not?",[
"Good fits: PR review comments, test generation, failure triage and summaries::review|test generat|triage|summar",
"Advisory first; deterministic gates stay deterministic::advisory|determin|gate",
"No autonomous production change without human approval::human|approval|autonom",
"Evaluate accuracy and noise before making anything blocking::evaluat|false positive|noise|accuracy"],
"AI helps where humans read a lot and decide little: reviewing pull requests, suggesting tests, explaining build failures and summarizing changes. I keep it advisory at first, and leave security and quality gates deterministic so results are repeatable and auditable. Production changes still need human approval. Anything that becomes blocking must first prove its accuracy.",
"An AI reviewer comments on every PR and developers start ignoring it. How do you fix that?"),
Q("How would you use AI to speed up remediation of security findings?",[
"Triage and prioritize findings by reachability and context::triage|priorit|reachab|context",
"Generate fix pull requests that pass tests, reviewed by owners::fix|pull request|pr|patch",
"Explain findings to developers in the context of their code::explain|context",
"Track fix rate and false fixes; keep scanners as the source of truth::fix rate|track|scanner|source of truth"],
"Scanners find more than teams can fix, so AI helps most with triage and remediation. It ranks findings by real exploitability, explains them in the code's context, and drafts fix pull requests that must pass the test suite and an owner's review. The scanner remains the source of truth, and I track time to fix and the rate of rejected fixes.",
"How do you stop the AI from fixing the finding but breaking behavior?")]),

T("aiops",1,"AI for incidents",[
Q("How can AI help during incident response without becoming a risk?",[
"Correlate and deduplicate alerts; summarize the incident state::correlat|dedup|summar",
"Retrieve similar past incidents, runbooks and recent changes::similar|runbook|recent change|retriev",
"Suggest hypotheses and commands; humans execute risky actions::suggest|hypothes|human|approv",
"Read-only by default; log everything the AI did::read-only|read only|log|audit"],
"The safe, high-value jobs are reading and summarizing: grouping related alerts, surfacing recent deployments, finding similar past incidents and the right runbook, and drafting status updates. The assistant proposes hypotheses and commands but starts read-only, and people approve anything that changes production. Every action is logged for the review.",
"The AI confidently suggests a wrong root cause mid-incident. How do you design for that?"),
Q("Would you let an agent remediate production issues automatically?",[
"Start with low-risk, well-understood, reversible actions::low-risk|reversible|known|well-understood",
"Tiered autonomy: suggest, then approve, then automatic::tier|approve|suggest|level",
"Guardrails: scoped permissions, rate limits, blast-radius limits::scope|permission|blast|rate limit",
"Verify the fix, roll back on failure, and audit::verify|roll back|rollback|audit"],
"Yes, in tiers. Known, reversible fixes such as restarting a stuck worker or scaling out can become automatic once they have a clean record under human approval. Each automation has narrow permissions and limits on how much it can touch, verifies the result, rolls back if it did not help, and leaves an audit trail.",
"Which remediation would you never automate?")]),

T("opsagents",1,"Building ops agents",[
Q("Design an agent that helps engineers onboard a service to the platform.",[
"Narrow, well-defined job with clear inputs and outputs::narrow|scope|defined|specific",
"Tools with typed schemas and least privilege: read repo, open PR, query catalog::tool|schema|least privilege|pr",
"Output is a reviewable change (pull request), not a direct change::pull request|pr|review",
"Evals on real past cases; tracing and feedback from users::eval|trac|feedback"],
"I keep the job narrow: read the repository, compare it with the platform standard and open a pull request adding the pipeline, manifests and dashboards. The agent gets a few well-described tools with least privilege and produces changes a human reviews. Before release I test it on past onboardings, and in use I trace every run and collect feedback.",
"How do you decide between one general agent and several specialized ones?"),
Q("What makes a tool safe and usable for an agent?",[
"Clear name, description and typed parameters::description|typed|schema|parameter",
"Validation and helpful errors the model can act on::valid|error",
"Idempotent, with dry-run or confirmation for destructive actions::idempot|dry-run|dry run|confirm",
"Scoped credentials, timeouts and audit logging::scope|credential|timeout|audit"],
"An agent uses a tool the way its description reads, so names, descriptions and typed parameters matter as much as the code. Inputs are validated and errors explain how to correct the call. Tools are idempotent, destructive ones need a dry run or confirmation, and each runs with scoped credentials, timeouts and audit logging.",
"An agent calls the same tool in a loop. What safeguards catch that?")]),

T("skills",1,"Skills, MCP and reuse",[
Q("How would you design a central marketplace of reusable agent skills for a large organization?",[
"Catalog with ownership, versioning and discoverability::catalog|owner|version|discover",
"Contribution model with review: quality, security and evaluation gates::review|contribut|quality|gate",
"Standard packaging and interfaces so skills work across assistants::standard|packag|interface|mcp",
"Usage metrics, feedback and retirement of stale skills::usage|feedback|deprecat|retire"],
"I treat skills like internal open source. A catalog makes them discoverable with an owner and version for each. Anyone can contribute, but publishing requires review and an evaluation showing the skill works. A standard package format keeps skills portable. Usage and feedback data show what to invest in and what to retire.",
"How do you stop the marketplace filling with low-quality duplicates?"),
Q("What is the Model Context Protocol, and what are its risks in an enterprise?",[
"A standard way to connect models to tools and data sources::standard|protocol|tool|connect",
"Servers expose tools and resources; clients are the assistants::server|client|resource",
"Risks: over-broad access, prompt injection through tool output, untrusted servers::injection|access|untrusted|permission",
"Controls: approved server registry, scoped auth, gateway and logging::registry|allow|auth|gateway|log"],
"MCP is an open standard that lets assistants call tools and read data through servers, so an integration is written once and reused across clients. The risks are familiar: servers with too much access, instructions hidden in tool results, and unvetted third-party servers. I would run an approved registry, scoped authentication per user, and a gateway that logs calls.",
"How does prompt injection through a tool result actually work?")]),

T("promptver",2,"Prompts as code",[
Q("How do you manage prompts in a production LLM application?",[
"Version prompts in source control with review::version|git|source control|review",
"Test changes against an eval set before release::eval|test|regression",
"Tie prompt version to model version; either can change behavior::model version|pin|both",
"Roll out gradually with the ability to roll back::canary|gradual|rollback|flag"],
"A prompt is production logic, so it lives in source control and changes through review. Each change runs against an evaluation set in CI. I record prompt and model version together, since a new model can break an old prompt, and release changes gradually behind a flag so they can be rolled back in minutes.",
"The provider retires the model your prompts were tuned for. What is your process?"),
Q("How do you ship a new model version safely?",[
"Offline evals on a golden set first::offline|golden|eval",
"Shadow traffic: run the new model without serving its output::shadow",
"Canary by percentage or tenant, watching quality, latency and cost::canary|percent|latency|cost",
"Rollback plan and pinned versions; watch for format or safety regressions::rollback|pin|format|regress"],
"The steps mirror software delivery with a quality dimension added. The candidate must pass offline evaluations, then runs in shadow so I can compare outputs without user impact. A canary follows, watched for quality, latency, cost and output-format regressions. Versions are pinned so rollback is a configuration change.",
"What do you compare in shadow mode when outputs are free text?")]),

T("evalsci",2,"Evals in CI",[
Q("How do you build evaluation into the pipeline for an LLM feature?",[
"Curated dataset from real cases, including edge cases and failures::dataset|golden|real|edge",
"Graders: exact or code checks where possible, LLM judge with rubric otherwise::judge|rubric|grader|assert",
"Run in CI with thresholds; block or warn on regression::ci|threshold|regress|gate",
"Grow the set from production failures; watch cost and flakiness::production|grow|flaky|cost"],
"I start with a small dataset drawn from real usage, including known failures. Checks are deterministic where they can be, and an LLM judge with a clear rubric covers the rest. The suite runs in CI against a threshold so regressions are caught before release. Every production failure becomes a new case.",
"How do you trust an LLM judge?"),
Q("LLM outputs are non-deterministic. How do you test them reliably?",[
"Test properties and rubrics, not exact strings::propert|rubric|exact",
"Run multiple samples and use pass rates with thresholds::multiple|sample|pass rate|statistic",
"Constrain output with schemas and low temperature where suitable::schema|structured|temperature",
"Separate deterministic parts (retrieval, tools) and test them conventionally::retriev|tool|unit|determin"],
"I stop expecting identical strings. Tests assert properties: valid schema, required facts present, no forbidden content, rubric score above a bar. Each case runs several times and I track pass rates with a threshold. Structured outputs reduce variance, and the deterministic parts such as retrieval and tool code get ordinary unit tests.",
"A test passes 9 times out of 10. Is that a pass?")]),

T("llmobs",2,"LLM observability",[
Q("What do you monitor for an LLM application in production?",[
"Traces of each step: prompts, retrievals, tool calls, outputs::trace|span|step",
"Latency (TTFT, total), errors, token usage and cost per request and tenant::latency|ttft|token|cost",
"Quality signals: user feedback, online evals, guardrail triggers::feedback|quality|online eval|guardrail",
"Privacy: redact sensitive data in logs; control access::redact|pii|privacy|access"],
"Beyond normal service metrics I trace each request through its steps, so a bad answer can be explained. I track latency including time to first token, token usage and cost by feature and tenant. Quality needs its own signals: user feedback, sampled online evaluations and guardrail hits. Logged prompts are redacted and access-controlled.",
"Quality drops but no error rate changes. How do you detect and diagnose that?"),
Q("Users report worse answers this week, with no deployment on your side. What happened?",[
"Provider-side model change or alias update; pin versions::provider|alias|pin|model",
"Data drift: index content, stale or missing documents::index|stale|data|document",
"Input drift: new kinds of questions or longer context::input|drift|question|usage",
"Use traces and sampled evals to compare this week with last::trace|compare|eval|sample"],
"Something changed outside our deployments. The model alias may now point to a new version, the retrieval index may be stale or polluted, or users may be asking new kinds of questions. I compare traces and evaluation scores between the two weeks to see which stage degraded, and pin model versions to remove that variable.",
"How would you have caught this before users reported it?")]),

T("airisk",3,"Security and guardrails",[
Q("How do you defend an LLM application against prompt injection?",[
"Treat model input from documents, web and tools as untrusted data::untrusted|data",
"Least privilege for tools; confirm sensitive actions with a human::least privilege|confirm|human|approv",
"Separate instructions from content; filter inputs and outputs::separat|filter|guardrail",
"Assume it will sometimes succeed: limit blast radius, log, red-team::blast|red team|red-team|log|assume"],
"There is no complete fix, so I design for containment. Retrieved documents and tool results are treated as data, not instructions. The model has only the tools and data the current user is allowed, and sensitive actions need confirmation. Input and output filters catch known patterns, and red-team testing plus logging show what gets through.",
"Give an example of an indirect prompt injection in an enterprise setting."),
Q("How do you prevent sensitive data leaking through AI tools?",[
"Policy and classification: what may be sent to which model::policy|classif",
"Technical controls: gateway, redaction, DLP, approved tools only::gateway|redact|dlp|approved",
"Vendor terms: no training on your data, retention and residency::training|retention|residen|contract",
"Enforce user permissions in retrieval; audit usage::permission|acl|audit"],
"I combine policy with enforcement. Data classification states what may go to which model. A gateway applies redaction and blocks unapproved tools. Contracts guarantee the vendor does not train on our data and set retention and residency. Inside the company, retrieval respects each user's permissions, and usage is audited.",
"An employee pasted customer data into an unapproved chatbot. What now?")]),

T("aigov",3,"Governance in regulated settings",[
Q("How do you govern AI use in software delivery at a regulated company?",[
"Inventory of AI use cases with risk tiers::inventor|risk tier|register",
"Human accountability: a person approves and owns each change::accountab|human|own|approv",
"Auditability: record what AI produced, who reviewed, which model::audit|record|trace|evidence",
"Work with risk, legal and security early; controls built into the pipeline::legal|risk|complian|control"],
"I begin with an inventory of where AI is used, tiered by risk. Accountability never moves to the tool: a named person reviews and owns every change. The pipeline keeps evidence of what was generated, by which model and who approved it. I involve risk, legal and security at the start so the controls are built in and not bolted on.",
"A regulator asks how you know AI-generated code is safe. What is your answer?"),
Q("How do you balance speed of AI adoption with control?",[
"Paved, pre-approved path that is easier than going around it::paved|approved|easy|sanction",
"Risk-based controls: light for low risk, strict for high::risk-based|tier|proportion",
"Sandboxes and pilots to learn quickly and safely::sandbox|pilot|experiment",
"Clear, short guidance and a fast exception process::guidance|exception|fast|clear"],
"People route around slow controls, so the approved path must be the easy one. I offer sanctioned tools and a sandbox where teams can experiment safely, apply light controls to low-risk uses and strict ones to high-risk uses, and keep guidance short. A fast exception process means the answer is rarely a flat no.",
"A team is using an unapproved AI tool that works very well. What do you do?")]),

T("aicost",3,"Cost of AI",[
Q("How do you keep the cost of AI tooling under control across an engineering organization?",[
"Attribution: usage and spend by team, tool and use case::attribut|team|usage",
"Budgets, quotas and alerts enforced centrally::budget|quota|alert|gateway",
"Right model for the task; caching and prompt discipline::model|cach|prompt|rout",
"Compare cost with value delivered; review unused licenses::value|license|roi|unused"],
"I make cost visible by team and use case, usually through a gateway, then set budgets and alerts. Much spend falls by matching the model to the task, caching and trimming context. Seat licenses are reviewed for use. Every figure sits next to the value it produced, because the goal is good spend, not minimum spend.",
"An agentic workflow costs 40 times more per task than chat. How do you decide if it is worth it?"),
Q("Build versus buy for AI developer tooling: how do you decide?",[
"Buy commodity capability; build where your context is the advantage::commodity|context|differentiat",
"Total cost: engineers to build and maintain, not just licenses::maintain|total cost|engineer",
"Integration, security and data requirements::integrat|security|data",
"Avoid lock-in with standard interfaces; revisit as the market moves::lock-in|standard|revisit"],
"I buy what is becoming a commodity, such as general coding assistants, and build where our own context is the value: internal standards, platforms and workflows expressed as skills and agents. The comparison includes engineers needed to maintain what we build. Standard interfaces limit lock-in, and I revisit decisions often because this market moves quickly.",
"What have you built that you would now buy instead?")])
]);
