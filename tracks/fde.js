TRACK("fde","Forward deployed engineering",["The role","Discovery and scoping","Building and deploying","Customers and product"],[
T("role",0,"Understanding the role",[
Q("What does a forward deployed engineer do, and why do you want the role?",[
"Works embedded with customers to get the product solving their real problem::customer|embedded|on-site|real problem",
"Owns outcomes end to end: discovery, build, deployment, adoption::end to end|end-to-end|outcome|own",
"Half engineer, half consultant: writes production code and manages stakeholders::code|stakeholder|consult",
"Feeds field learning back into the product::feedback|product|learn"],
"A forward deployed engineer sits with the customer and is accountable for an outcome, not a ticket. The job spans understanding the problem, building and integrating, deploying in the customer's environment and driving adoption, then bringing what was learned back to the product team. In my answer I would connect that to my own experience of working directly with teams to co-develop solutions.",
"How is this different from a solutions architect or a consultant?"),
Q("What makes someone good at this job, and where are you weakest?",[
"Comfort with ambiguity and fast learning of a new domain::ambigu|learn|domain",
"Bias to ship something useful quickly, then iterate::ship|quick|iterat|prototype",
"Communication with both engineers and executives::communicat|executive|translate",
"Judgment on what to build custom and what to push to product; honest self-assessment::judgment|custom|honest|weak"],
"The strongest people learn a customer's domain quickly, ship something useful in days, and can explain it to an engineer and to an executive. They also judge well what should be custom and what belongs in the product. For the weakness, name a real one, say what it cost you once, and what you do about it now.",
"Tell me about a time you had to become useful in an unfamiliar domain within a week.")]),

T("discovery",1,"Discovery",[
Q("A customer says: we want to use AI to improve our operations. How do you start?",[
"Ask about business goals and pain before proposing technology::goal|pain|why|business",
"Talk to the people who do the work; observe the current workflow::workflow|observe|user|shadow",
"Find the data, systems and constraints early::data|system|constraint|access",
"Narrow to one or two use cases with a measurable outcome::narrow|use case|measur|metric"],
"I would not propose anything yet. I ask what outcome leadership wants and what it costs them today, then spend time with the people doing the work to see the real workflow. In parallel I check what data and systems exist and what constraints apply. From that I shortlist one or two use cases with a measurable result.",
"The sponsor and the end users describe different problems. Whose do you solve?"),
Q("How do you pick the first use case with a new customer?",[
"High value and visible to the sponsor::value|visible|sponsor",
"Feasible quickly with the data and access available::feasib|data|access|quick",
"Clear success metric and an owner on the customer side::metric|owner|success",
"Builds trust and a foundation for later use cases::trust|foundation|expand"],
"The first use case has to win trust. I look for something valuable enough that the sponsor cares, feasible within weeks with data we can actually reach, and measurable, with a named owner on the customer's side. I avoid the biggest problem first if it depends on data or approvals that will take months.",
"The customer insists on starting with the hardest use case. What do you say?")]),

T("scoping",1,"Scoping and success criteria",[
Q("How do you define success for a pilot?",[
"Agree measurable criteria and a baseline before building::baseline|measur|criteria|before",
"Tie metrics to business outcome, not model accuracy alone::business|outcome|accuracy",
"Timebox with explicit scope, assumptions and exit conditions::timebox|scope|assumption|exit",
"Written down and signed off by the decision maker::written|sign|decision maker|agree"],
"Before writing code I agree in writing what success means: a metric tied to the business outcome, the current baseline, the target and the date. The pilot is timeboxed with stated assumptions about data and access, and the person who will decide on expansion signs off. Otherwise a pilot can succeed technically and still go nowhere.",
"The pilot hits its target but the customer does not expand. Why might that be?"),
Q("Halfway through, the customer asks for three more features. How do you handle scope creep?",[
"Understand the need behind each request::understand|why|need",
"Show the impact on timeline and the agreed goal::impact|timeline|trade",
"Offer options: swap, defer to a next phase, or extend::swap|defer|phase|option",
"Keep a visible backlog and decide together with the sponsor::backlog|sponsor|decide"],
"I treat it as a prioritization conversation, not a yes or no. I ask what is driving each request, show what it does to the agreed goal and date, and offer choices: swap something out, put it in the next phase or extend the timeline. Requests go on a visible backlog so the customer feels heard.",
"The request comes from the customer's CEO. Does your answer change?")]),

T("proto",2,"Prototype to production",[
Q("How do you get from a demo that impresses to a system people rely on?",[
"Prototype fast on real data to prove value::prototype|real data|fast",
"Then harden: evaluation, error handling, monitoring, security::eval|error|monitor|security|harden",
"Plan for the customer's operations: ownership, runbooks, support::runbook|own|support|handover",
"Drive adoption: fit the workflow, train users, measure usage::adoption|train|workflow|usage"],
"A demo proves the idea on real data in days. Production needs the unglamorous parts: evaluation on the customer's cases, error handling, monitoring, security review and a named owner with runbooks. I plan those from the start. Adoption is part of delivery, so I fit the tool into the existing workflow and track real usage.",
"What do you deliberately leave out of a prototype?"),
Q("Speed or quality: how do you decide when working against a customer deadline?",[
"Depends on reversibility and blast radius of the shortcut::reversib|blast|risk",
"Never cut security, data handling or correctness of core results::security|data|correct",
"Be explicit about shortcuts and record them as debt::explicit|debt|record|transparent",
"Agree the trade-off with the customer; do not decide it silently::agree|customer|communicat"],
"I move fast where a shortcut is cheap to undo, such as UI polish or manual steps behind the scenes. I do not cut corners on security, data handling or the correctness of the core result, because those destroy trust. Shortcuts are stated openly, recorded as debt and agreed with the customer.",
"Tell me about a shortcut you regretted.")]),

T("data",2,"Messy data and integration",[
Q("The customer's data is spread across legacy systems and is poor quality. What do you do?",[
"Profile the data early; do not trust descriptions::profil|inspect|early",
"Start with the smallest slice needed for the use case::smallest|slice|minimum",
"Build repeatable pipelines with validation, not one-off scripts::pipeline|validat|repeatab",
"Involve data owners; surface quality issues with evidence::owner|evidence|surface|quality"],
"I look at the data myself in the first days, because the description is always cleaner than reality. Then I take only the slice the use case needs and build a repeatable pipeline with validation checks. Quality problems go back to the data owners with concrete examples, and I say plainly what the system cannot do until they are fixed.",
"You discover the key field is wrong in 30 percent of records. What now?"),
Q("How do you integrate with a customer system that has no API and a reluctant owner?",[
"Understand the owner's concerns: risk, workload, accountability::concern|risk|workload",
"Find the least invasive option: exports, read replicas, files, existing feeds::export|replica|file|least invasive|read-only",
"Get sponsorship to prioritize when needed::sponsor|escalat|priorit",
"Design for change: isolate the integration behind an adapter::adapter|isolat|interface"],
"I start with the person, not the system. Their reluctance usually comes from risk or workload, so I ask for the least invasive path, such as a scheduled export or read-only replica, and do the work myself. If it is still blocked, the sponsor helps set priorities. I isolate the integration behind an adapter so it can be replaced.",
"When is screen scraping an acceptable answer?")]),

T("deploy",2,"Deploying in customer environments",[
Q("How do you deploy into a customer's locked-down environment?",[
"Learn the constraints first: network, identity, approved services, change process::constraint|network|identity|change process",
"Engage their security and infrastructure teams early::security team|early|infrastructure",
"Package for portability: containers, infrastructure as code, minimal dependencies::container|infrastructure as code|terraform|portab",
"Plan for limited access: logging, remote diagnostics, runbooks::log|diagnos|runbook|limited access"],
"Every customer environment differs, so I map the constraints in week one: network egress, identity, approved cloud services and the change process. I bring their security and infrastructure teams in early. The deployment is packaged as containers and infrastructure code with few assumptions, and I design for the day I have no access: good logs, diagnostics and runbooks.",
"Their security review will take three months and the pilot is six weeks. What do you do?"),
Q("The customer cannot send data to an external model API. What are your options?",[
"Clarify the actual rule: which data, which boundary::clarif|which data|rule|boundary",
"Private options: models inside their cloud account or region, private endpoints::private|their cloud|vpc|bedrock|region",
"Self-hosted open models, with the quality and cost trade-off::self-host|open model|open-source|open source",
"Reduce exposure: redaction, minimization, contractual terms::redact|minimi|contract|mask"],
"First I find out exactly what the rule covers, since often only certain data must stay inside. Options then include a managed model inside their own cloud account with private networking, a self-hosted open model with its quality and operations trade-off, or redacting sensitive fields before a call. I lay out cost, quality and risk for each and let them choose.",
"How do you compare quality between the hosted and self-hosted options?")]),

T("value",2,"Proving value",[
Q("How do you prove to a skeptical customer that an AI solution works?",[
"Build an evaluation set from their own real cases with them::their|real cases|eval",
"Compare against the current baseline process::baseline|current|compare",
"Show failures openly, with a plan for them::failure|open|honest|limit",
"Run alongside the existing process before switching::shadow|alongside|parallel|side by side"],
"I prove it on their terms. We build a test set from their real cases together, agree what a good answer is, and compare against how the work is done today. I show failures as openly as successes, with what we will do about them. Then the system runs alongside the existing process so they see results before depending on it.",
"The solution is right 90 percent of the time. Is that good enough?"),
Q("Adoption is low after go-live. What do you do?",[
"Find out why from users directly, and from usage data::why|user|usage data|interview",
"Usual causes: does not fit workflow, low trust, no incentive, poor training::workflow|trust|incentive|training",
"Fix the top blocker and work with champions::champion|blocker|fix",
"Involve management; report adoption as a success metric::manage|metric|report"],
"I sit with users and look at usage data to learn why. Usually the tool adds steps to their workflow, they do not trust the output, or nobody told them why it matters. I fix the biggest blocker, work closely with a few champions, and ask their managers to back it. Adoption is reported alongside the technical metrics.",
"Users say they do not trust the output. How do you build trust?")]),

T("stakeholders",3,"Stakeholders",[
Q("How do you communicate differently with executives and with engineers at a customer?",[
"Executives: outcome, risk, decision needed, short::outcome|decision|risk|short",
"Engineers: detail, trade-offs, respect for their constraints::detail|trade|constraint",
"Translate between them; no surprises for either::translat|surprise",
"Regular cadence and written summaries::cadence|written|summary|update"],
"With executives I lead with the outcome, the risk and the decision I need, in a few sentences. With engineers I go deep on design and respect the constraints they live with. Much of the job is translating between the two so neither is surprised. I keep a steady cadence with short written updates.",
"Explain a technical delay to a non-technical executive in three sentences."),
Q("A customer's technical lead is hostile to your project. How do you handle it?",[
"Seek to understand their concern privately first::understand|private|listen|concern",
"Find shared interest; give them ownership or credit::credit|ownership|shared|involve",
"Be reliable and transparent to earn trust over time::reliab|transparen|trust",
"Escalate through the sponsor only if delivery is blocked::escalat|sponsor"],
"I assume there is a reason. I talk to them privately to learn what worries them: often risk to systems they answer for, or decisions made without them. I involve them in design, give credit publicly and deliver on small promises. If the project is truly blocked, I raise it with the sponsor factually, after telling them I will.",
"Tell me about a time you turned a critic into a supporter.")]),

T("pushback",3,"Pushing back",[
Q("The customer wants something you believe is the wrong solution. What do you do?",[
"Understand the goal behind the request::goal|understand|why",
"Explain the risk with evidence, not opinion::evidence|risk|data",
"Offer an alternative that meets the goal; prototype to compare::alternative|prototype|compare|option",
"It is their decision: disagree openly, then commit or step back::their decision|commit|disagree"],
"I ask what they are trying to achieve, because the request is usually one of several ways to get there. I explain my concern with evidence and propose an alternative, ideally with a quick prototype so we can compare. If they still choose their way and it is safe and legal, I record the risk and commit.",
"When would you refuse to build what the customer asked for?"),
Q("You realize you will miss a committed deadline. What do you do?",[
"Tell the customer early; do not wait and hope::early|immediate|as soon",
"Come with facts: cause, impact and revised options::cause|impact|option|plan",
"Protect the most valuable part; re-scope if needed::priorit|scope|valuable|core",
"Own it, and fix the cause for next time::own|accountab|learn"],
"I tell them as soon as I know, because late surprises damage trust far more than the delay. I bring the cause, the impact and options, such as delivering the most valuable part on time and the rest a week later. I take responsibility without excuses and change how I estimate so it does not repeat.",
"Tell me about a deadline you missed and how the customer reacted.")]),

T("product",3,"Field to product",[
Q("How do you decide what to build custom for a customer and what to push into the core product?",[
"Custom: specific to one customer's data or workflow::specific|one customer|workflow",
"Product: needs that repeat across customers::repeat|multiple customers|pattern|general",
"Build custom work on product primitives so it can be generalized::primitive|generaliz|reusab|extension",
"Bring evidence to product: who needs it, how often, what it is worth::evidence|product team|worth|frequen"],
"If only this customer needs it, it stays custom. If I have seen the need at several customers, it belongs in the product. I try to build even custom work on product building blocks so it can be generalized later. When I go to the product team I bring evidence: which customers, how often and what it is worth.",
"The product team says no to something your customer badly needs. What do you do?"),
Q("How do you bring customer feedback to engineering so that it leads to action?",[
"Describe the problem and its impact, not just the requested feature::problem|impact",
"Specific examples, reproduction steps and data::example|reproduc|data|specific",
"Aggregate patterns across customers; prioritize::pattern|aggregat|priorit",
"Close the loop with the customer on what happens next::close the loop|follow up|back to the customer"],
"Feedback that says the customer wants X is easy to ignore. I describe the problem, who is affected and what it costs, with concrete examples and steps to reproduce. I group similar reports across customers to show the pattern and help rank it. Then I go back to the customer with what will and will not happen.",
"How do you keep the customer's trust when the answer is not on the roadmap?")])
]);
