TRACK("platform","Platform engineering",["Platform strategy","Delivery","Infrastructure","Reliability and operations","Security and cost"],[
T("idp",0,"Internal developer platforms",[
Q("What is an internal developer platform, and how do you decide what goes into it?",[
"A product for developers: self-service capabilities over shared infrastructure::product|self-service|self service",
"Start from developer pain and user research, not from tools::pain|research|interview|friction|feedback",
"Thinnest viable platform: pave the common 80 percent, leave escape hatches::thin|80|common|escape|minimum",
"Measure adoption and outcomes, with a roadmap like any product::adoption|roadmap|measure|metric"],
"An internal developer platform is a product whose customers are our engineers. It offers self-service building blocks such as environments, pipelines and observability on top of shared infrastructure. I decide scope from real developer pain, build the thinnest platform that covers the common cases, keep escape hatches for the rest, and run it with a roadmap and adoption metrics.",
"How do you handle a team that refuses to adopt the platform?"),
Q("Platform team versus DevOps team versus SRE: how do you explain the difference?",[
"Platform builds reusable products that many teams consume::product|reusable|consume",
"DevOps is a way of working with shared ownership, not a team that does deployments for others::culture|way of working|ownership|practice",
"SRE owns reliability practice: SLOs, error budgets, incident response::slo|error budget|reliab|incident",
"Interaction model: self-service and enabling, not ticket queues::ticket|enabl|self-service|x-as-a-service"],
"DevOps is a way of working where teams own what they build and run. A platform team makes that affordable by building reusable, self-service products. SRE brings the reliability discipline: SLOs, error budgets and incident practice. The test of a platform team is whether others consume it as a service without raising tickets.",
"Where should SREs sit: central, embedded or both?")]),

T("golden",0,"Golden paths and self-service",[
Q("How do you design a golden path for a new microservice?",[
"Template or scaffold: repo, pipeline, infrastructure, observability from day one::template|scaffold|bootstrap|starter",
"Opinionated defaults for security, resiliency and compliance built in::default|security|complian|built in|guardrail",
"Optional and attractive, not mandated; teams can leave the path knowingly::optional|attractive|mandat|opt",
"Keep templates versioned and upgradeable so services do not drift::version|upgrade|drift|maintain"],
"A golden path gets a team from idea to production in hours. One command scaffolds the repo, pipeline, infrastructure and dashboards with security and resiliency defaults already built in. I make it the easiest route, not a mandate, and I version the templates so existing services can pick up improvements without drifting.",
"How do you roll a template change out to 200 existing services?"),
Q("Standardization versus team autonomy: where do you draw the line?",[
"Standardize the interfaces and non-negotiables: security, compliance, observability::security|complian|non-negotiable|interface",
"Leave choice where it does not create shared risk or cost::choice|autonom|freedom|flexib",
"Policy as code and guardrails over manual gates::policy|guardrail|automat",
"Exception process with an owner and an expiry::exception|waiver|expir"],
"I standardize what creates shared risk: security, compliance, deployment safety and observability interfaces. Inside those guardrails teams choose freely. Rules are enforced as policy in the pipeline and not by review boards, and there is an exception path with a named owner and an expiry date so exceptions do not become permanent.",
"Tell me about a standard you enforced that teams pushed back on.")]),

T("dora",0,"Platform metrics",[
Q("How do you measure whether your platform is succeeding?",[
"DORA: deployment frequency, lead time, change failure rate, time to restore::dora|deployment frequency|lead time|change failure|restore|mttr",
"Adoption: share of teams and services on the golden path::adoption|onboard|percent|share",
"Developer experience: time to first deploy, surveys, toil::survey|experience|first deploy|toil|satisfaction",
"Platform reliability and cost per service::reliab|slo|cost"],
"I track outcomes, not activity. The DORA metrics show delivery speed and stability. Adoption shows whether teams choose the platform. Developer experience measures such as time to first deploy and survey scores show friction. I add the platform's own SLOs and cost per service, and I review trends per team so we know where to help.",
"Which of these can be gamed, and how do you prevent that?"),
Q("Leadership asks for the return on the platform team's budget. What do you show?",[
"Engineering time saved, translated into capacity or money::time saved|hours|capacity|productiv",
"Risk reduced: fewer incidents, audit readiness, faster patching::risk|incident|audit|patch|vulnerab",
"Speed: lead time and onboarding time before and after::lead time|onboarding|before|faster",
"Cost avoided through consolidation and right-sizing::cost|consolidat|right-siz|saving"],
"I show four things with before and after numbers: engineering hours saved by self-service, risk reduced through fewer incidents and faster patching, delivery speed through lead time and onboarding time, and infrastructure cost avoided through consolidation. I state the assumptions behind each number so finance can challenge them.",
"How do you attribute an improvement to the platform and not to something else?")]),

T("cicd",1,"CI/CD pipelines",[
Q("Design a CI/CD pipeline standard for hundreds of teams.",[
"Reusable, versioned pipeline templates owned centrally::template|reusable|shared|version",
"Shift-left gates: tests, SAST, dependency and secret scanning, quality thresholds::sast|scan|shift|test|quality gate",
"Build once, promote the same immutable artifact through environments::build once|immutable|promote|artifact",
"Fast feedback: caching, parallelism, clear failures; evidence captured for audit::cache|parallel|fast|audit|evidence"],
"I provide versioned pipeline templates that teams inherit. Every build runs tests and security scans early, produces one immutable artifact and promotes that same artifact through environments. I invest in speed through caching and parallel stages, because slow pipelines get bypassed, and the pipeline records evidence for audit automatically.",
"A security gate blocks 40 percent of builds on day one. What do you do?"),
Q("Your pipelines take 45 minutes and teams complain. How do you fix it?",[
"Measure stage by stage before changing anything::measure|profile|stage|breakdown",
"Cache dependencies and layers; parallelize and split tests::cache|parallel|split|shard",
"Run only what changed; move slow suites later or to nightly::changed|affected|incremental|nightly",
"Fix flaky tests and runner capacity or queue time::flaky|runner|queue|capacity"],
"First I measure where the time goes, including queue time. Typical wins are dependency and layer caching, splitting and parallelizing tests, and running only what a change affects. Slow end-to-end suites move later in the pipeline. I also fix flaky tests and runner capacity, since retries and queues often cost more than the build itself.",
"How do you keep the pipeline fast after you have fixed it?")]),

T("progressive",1,"Progressive delivery",[
Q("Blue/green versus canary versus rolling: when do you use each?",[
"Rolling: default, cheap, but mixed versions and slower rollback::rolling|mixed",
"Blue/green: instant switch and rollback, costs double capacity::blue|double|instant|switch",
"Canary: small traffic share first with automated analysis::canary|percent|small|analysis",
"Database and API compatibility decide what is possible::database|schema|compatib|backward"],
"Rolling updates are the cheap default. Blue/green gives an instant switch and rollback at the price of double capacity, which suits risky releases. Canary exposes a small share of traffic and promotes on automated metric analysis, which suits high-traffic services. Whichever I choose, schema and API changes must be backward compatible or rollback is not real.",
"How do you handle a database migration in a blue/green release?"),
Q("How do you automate the decision to promote or roll back a canary?",[
"Compare canary with baseline on error rate, latency and saturation::baseline|error rate|latency|compare",
"Statistical or threshold analysis over a bake time::threshold|statistic|bake|window",
"Automatic rollback on failure, with a human override::automatic|rollback|override",
"Business metrics and enough traffic to be meaningful::business|traffic|sample|volume"],
"The pipeline compares canary and baseline on error rate, latency and saturation over a bake period, using thresholds or statistical tests. A pass promotes in steps, a fail rolls back automatically, and a human can override. I check that the canary receives enough traffic for the comparison to mean something and add a business metric where one exists.",
"What do you do for a service with very low traffic?")]),

T("gitops",1,"GitOps",[
Q("What is GitOps, and what problems does it solve?",[
"Git is the single source of truth for desired state::source of truth|desired state|git",
"A controller pulls and reconciles continuously (Argo CD, Flux)::reconcil|argo|flux|pull",
"Audit trail, review and rollback through commits::audit|review|rollback|revert",
"Drift detection and correction::drift"],
"With GitOps the desired state of every environment lives in Git, and a controller such as Argo CD continuously reconciles the cluster to match. That gives review before change, a full audit trail, rollback by revert, and drift detection. It also removes cluster credentials from CI, because the cluster pulls changes.",
"How do you manage secrets in a GitOps model?"),
Q("How do you structure repositories and promotion for many clusters and environments?",[
"Separate application code from deployment configuration::separate|config repo|app repo",
"Overlays or values per environment (Kustomize, Helm), with no copy and paste::kustomize|helm|overlay|values",
"Promotion is a pull request that moves a version between environments::promotion|pull request|pr|version",
"Generate applications for cluster fleets (ApplicationSet) with ownership boundaries::applicationset|fleet|generat|tenant|owner"],
"I keep deployment configuration apart from application code, with a shared base and thin per-environment overlays. Promotion is a pull request that bumps the version for the next environment, which can be automated after checks pass. For fleets I generate applications from templates and scope each team to its own projects and namespaces.",
"What breaks first when this grows to hundreds of services?")]),

T("iac",2,"Infrastructure as code",[
Q("How do you run Terraform safely across many teams?",[
"Remote state with locking, split into small states by blast radius::remote state|lock|blast|split",
"Versioned, tested modules for common patterns::module|version",
"Plan in pull requests, apply only from the pipeline::plan|pipeline|pull request|apply",
"Policy as code and drift detection::policy|opa|sentinel|drift"],
"State is remote, locked and divided so one mistake has a small blast radius. Teams compose versioned modules for common patterns. Changes show a plan in the pull request and only the pipeline can apply, using short-lived credentials. Policy checks block unsafe changes and scheduled plans detect drift.",
"Someone changed production by hand and the next plan wants to revert it. What now?"),
Q("How do you test infrastructure code?",[
"Static checks: format, validate, lint, security scanning::validate|lint|tflint|checkov|static",
"Policy tests on the plan output::policy|plan",
"Module tests in ephemeral environments::ephemeral|terratest|test environment|sandbox",
"Promote through environments; review the plan for destructive changes::promote|destroy|destructive|review"],
"Testing is layered. Static checks and security scanning run on every commit. Policy tests evaluate the plan. Modules are exercised in short-lived environments with automated tests. Then changes promote through environments, and any plan that destroys or replaces a stateful resource needs an explicit review.",
"How do you stop a plan from deleting a production database?")]),

T("tenancy",2,"Kubernetes multi-tenancy",[
Q("How do you host many teams on shared Kubernetes clusters safely?",[
"Namespaces per team with RBAC tied to identity groups::namespace|rbac",
"Resource quotas and limit ranges against noisy neighbors::quota|limit",
"Network policies with default deny::network polic|default deny",
"Admission policies (Kyverno, OPA Gatekeeper) and pod security standards::kyverno|gatekeeper|admission|pod security"],
"Each team gets namespaces with RBAC bound to its identity group. Quotas and limit ranges stop noisy neighbors, and network policies deny traffic by default. Admission policies enforce pod security, allowed registries and required labels. Workloads that need hard isolation go to dedicated node pools or separate clusters.",
"When is a namespace not enough isolation?"),
Q("One big cluster or many small ones?",[
"Fewer clusters: less overhead and better bin-packing, but larger blast radius::blast|bin|overhead|utiliz",
"More clusters: isolation and independent upgrades, but fleet management cost::isolat|upgrade|fleet",
"Split by environment, region, compliance boundary or criticality::environment|region|complian|critical",
"Fleet tooling makes many clusters manageable: GitOps and cluster templates::gitops|template|cluster api|automat"],
"It is a trade between efficiency and blast radius. I avoid both extremes: clusters are divided by environment, region and compliance boundary, and each is shared by many teams. That only works with fleet automation, so clusters are created from templates and configured through GitOps, which makes any single cluster replaceable.",
"How do you upgrade Kubernetes across the fleet without downtime?")]),

T("slo",3,"SLOs and error budgets",[
Q("How do you define SLOs for a service, and what do you do with them?",[
"Choose SLIs from the user's view: availability, latency, correctness::sli|user|availab|latency",
"Set a target below 100 percent based on user need and history::target|99|histor",
"Error budget is the allowed unreliability; it guides release pace::error budget|budget",
"Alert on burn rate, not on every blip::burn rate|burn|alert"],
"I pick a few indicators that reflect what users experience, such as the share of requests that succeed quickly. The target comes from user need and past performance, never 100 percent. The gap is the error budget: while budget remains, teams release freely; when it is spent, reliability work takes priority. Alerts fire on budget burn rate.",
"A product owner wants features while the budget is exhausted. How do you handle it?"),
Q("What is wrong with alerting on CPU above 80 percent?",[
"It is a cause, not a symptom users feel::symptom|cause|user",
"Noisy alerts lead to alert fatigue::noise|noisy|fatigue",
"Page on SLO burn or user-facing symptoms::slo|burn|page",
"Keep resource metrics for dashboards, tickets and capacity planning::dashboard|ticket|capacity"],
"High CPU may be perfectly healthy, and users can suffer while CPU is low. Alerts like this create noise and fatigue. I page on symptoms users feel, such as error budget burn, and keep resource metrics on dashboards and in low-urgency tickets for capacity planning. Every page must be urgent and actionable.",
"How do you clean up an on-call rotation that receives 200 alerts a week?")]),

T("obs",3,"Observability",[
Q("How do you build an observability standard for hundreds of services?",[
"Metrics, logs and traces correlated by trace or request ID::metric|log|trace|correlat",
"Standard instrumentation by default: OpenTelemetry, golden signals::opentelemetry|otel|golden signal|instrument",
"Consistent naming, labels and service ownership metadata::label|naming|owner|metadata",
"Control cost: sampling, retention tiers, cardinality limits::sampling|retention|cardinality|cost"],
"Services get instrumentation for free through the platform, using OpenTelemetry so signals share trace IDs and consistent labels, including the owning team. Every service starts with a golden-signals dashboard and SLO alerts. I manage cost through trace sampling, retention tiers and cardinality limits, because telemetry spend grows faster than anyone expects.",
"A team's metrics bill triples overnight. Where do you look?"),
Q("Walk me through debugging a latency spike in a microservice chain.",[
"Confirm user impact and scope from SLO dashboards::impact|scope|slo|dashboard",
"Correlate with recent changes: deploys, config, traffic::deploy|change|config|traffic",
"Use traces to find the slow hop, then metrics and logs for that service::trace|span|hop",
"Check saturation and dependencies; mitigate first, root cause after::saturat|dependen|mitigat|rollback"],
"I confirm impact and scope first, then check what changed recently. Distributed traces show which hop adds the latency, and that service's metrics and logs show whether it is saturated or waiting on a dependency such as a database. I mitigate first, usually with a rollback or scaling, and find the root cause afterwards.",
"There are no traces for this service. What do you do instead?")]),

T("incident",3,"Incident response",[
Q("How do you run a major production incident?",[
"Clear roles: incident commander, communications, technical leads::commander|role|comms|communicat",
"Mitigate first: rollback, failover, feature flag::mitigat|rollback|failover|flag",
"Regular stakeholder updates on a fixed cadence::update|stakeholder|cadence|status",
"Timeline kept during the incident; blameless review after::timeline|blameless|postmortem|review"],
"I separate roles at once: an incident commander who coordinates, a communications lead, and engineers who investigate. The first goal is to stop the impact, usually by rollback or failover, not to understand everything. Stakeholders get updates on a fixed cadence. We keep a timeline as we go and hold a blameless review afterwards.",
"Two senior engineers disagree on the fix mid-incident. What do you do?"),
Q("What makes a postmortem useful instead of a ritual?",[
"Blameless: focus on system and process causes::blameless|system|process",
"Contributing factors, not a single root cause::contributing|factor|multiple",
"Few, owned, dated action items that are tracked to done::action|owner|track|due",
"Share learnings and look for patterns across incidents::share|pattern|trend|learn"],
"A useful postmortem asks why the system made the mistake easy, not who made it. It records contributing factors, what went well and where detection was slow. It ends with a small number of owned, dated actions that are tracked like any other work, and the learning is shared so other teams benefit.",
"How do you make sure the action items actually get done?")]),

T("supply",4,"Supply chain and secrets",[
Q("How do you secure the software supply chain in your pipelines?",[
"Dependency and image scanning with a policy for fixing::scan|vulnerab|dependency|sca",
"SBOMs and signed artifacts with provenance (Sigstore, SLSA)::sbom|sign|provenance|slsa|cosign",
"Trusted base images and an internal registry or proxy::base image|registry|proxy|trusted",
"Admission control: only signed, scanned images run::admission|only signed|enforce|verify"],
"I secure each stage. Dependencies and images are scanned with clear fix timelines. Builds run on hardened runners and produce an SBOM and a signed artifact with provenance. Teams use approved base images through an internal registry. Finally the cluster's admission policy only runs images that are signed and scanned.",
"A critical vulnerability is announced in a common library. How do you respond across 200 teams?"),
Q("How should applications get their secrets?",[
"Never in code, images or plain config::never|code|plain|git",
"Central secret manager with access by workload identity::vault|secrets manager|workload identity|irsa",
"Short-lived, dynamic credentials and automated rotation::short-lived|dynamic|rotat",
"Audit access, scan for leaks, least privilege::audit|leak|least privilege"],
"Secrets live in a central manager, never in code or images. Workloads authenticate with their own identity and receive only what they need. I prefer short-lived dynamic credentials, and rotate the rest automatically. Access is audited and repositories are scanned for leaked secrets, with a practiced process for revoking one.",
"A developer committed a production key to Git. What are your steps?")]),

T("finops",4,"FinOps",[
Q("Cloud spend is growing faster than usage. How do you get it under control?",[
"Visibility first: tagging and cost allocation by team and service::tag|allocat|visib|showback",
"Right-size and remove idle resources; fix requests and limits::right-siz|idle|request|unused",
"Pricing levers: savings plans, reserved, spot for tolerant workloads::savings plan|reserved|spot",
"Make teams accountable: budgets, alerts, unit cost::budget|alert|unit cost|account"],
"I start with visibility: every resource tagged and cost shown per team and service. Then the quick wins: idle resources, oversized instances and inflated Kubernetes requests. After that come pricing commitments and spot capacity for tolerant workloads. To keep it under control, teams see their own cost per unit of business value and get budget alerts.",
"How do you get engineers to care about cost?"),
Q("How do you manage cost in Kubernetes specifically?",[
"Requests drive cost: measure usage against requests::request|usage",
"Autoscaling at pod and node level with efficient bin-packing::autoscal|karpenter|bin|hpa",
"Allocate shared cluster cost by namespace or label::namespace|label|allocat|kubecost",
"Spot nodes for stateless work; scale down non-production out of hours::spot|non-prod|schedule|off hours"],
"In Kubernetes you pay for what pods request, not what they use, so I compare the two and right-size. Pod and node autoscaling with good bin-packing removes slack. Cost is allocated by namespace and label so teams see their share. Stateless workloads run on spot nodes and non-production scales down outside working hours.",
"What is the risk of setting requests too low?")])
]);
