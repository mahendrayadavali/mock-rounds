TRACK("aiops","AIOps",["Detection","Diagnosis","Action","Running AIOps"],[
T("anomaly",0,"Anomaly detection",[
Q("How would you detect anomalies in operational metrics?",[
"Static thresholds fail on seasonal or trending metrics::static|threshold|seasonal",
"Baselines that learn daily and weekly patterns::baseline|seasonal|pattern|learn",
"Methods: statistical bands, forecasting residuals, isolation forest::statistic|forecast|isolation|z-score|residual",
"Control false positives: tie to user impact, tune sensitivity, suppress during changes::false positive|impact|sensitiv|suppress"],
"Fixed thresholds break on metrics with daily and weekly cycles, so I learn a baseline per metric and flag deviations from the expected range, starting with simple statistical methods. The hard part is noise: I tune sensitivity, require a deviation to persist, and give priority to anomalies on signals tied to user impact.",
"Your model flags an anomaly every Monday morning. What is wrong?"),
Q("Where does anomaly detection work poorly, and what do you do instead?",[
"Sparse, new or highly irregular metrics with no stable baseline::sparse|new|irregular|no baseline",
"After deployments or planned events the normal changes::deploy|planned|event|change",
"An anomaly is not necessarily a problem: keep SLO alerts as the base::slo|not a problem|not necessarily",
"Use as supporting evidence and for unknown unknowns, with feedback loops::evidence|unknown|feedback|supplement"],
"It struggles where there is no stable normal: new services, sparse metrics, or right after a release. And unusual is not the same as broken. I keep SLO-based alerts as the paging foundation and use anomaly detection as supporting evidence and to catch what nobody thought to alert on, with engineers marking results as useful or not.",
"How do you collect feedback from engineers without adding toil?")]),

T("noise",0,"Alert correlation and noise",[
Q("On-call receives thousands of alerts a week. How do you reduce the noise?",[
"Measure first: top noisy alerts, actionability, duplicates::measure|top|actionab|duplicate",
"Delete or fix alerts nobody acts on; page on symptoms::delete|remove|symptom|slo",
"Deduplicate and group by time, service and topology::dedup|group|topology|correlat",
"Suppress during maintenance and downstream of a known root alert::suppress|maintenance|downstream|inhibit"],
"I start with data: which alerts fire most and which lead to action. Many can be deleted or changed to tickets, with paging reserved for user-facing symptoms. Then I deduplicate and group related alerts by time window, service and dependency, so one failure creates one incident. Maintenance windows and dependency-based suppression remove the rest.",
"How do you prove noise fell without hiding real incidents?"),
Q("How does alert correlation work in an AIOps platform?",[
"Time-based clustering of alerts that fire together::time|cluster|window",
"Topology or dependency-based grouping from a service map::topology|dependen|service map|cmdb",
"Text similarity and learned co-occurrence patterns from history::similar|pattern|history|co-occur",
"Output: one incident with a probable cause and the affected services::one incident|probable|root|single"],
"Correlation combines several signals. Alerts close in time are candidates. A service dependency map shows which of them sit on the same path. Historical data reveals alerts that usually fire together, and text similarity links alerts describing the same thing. The result is one incident with a probable origin.",
"Your dependency map is out of date. How does that affect correlation?")]),

T("logs",0,"Log intelligence",[
Q("How can machine learning help with logs at scale?",[
"Parse logs into templates to cluster similar messages::template|cluster|pars|pattern",
"Detect new or rare patterns and frequency changes::new|rare|frequen|spike",
"Compare patterns before and after a deployment::deploy|before|compare",
"LLMs to summarize and explain, on a filtered subset::llm|summar|explain|subset"],
"Raw log volume is beyond human reading. Log lines are reduced to templates, so millions of messages become a few hundred patterns. Then the system flags patterns that are new, rare or suddenly more frequent, especially after a deployment. An LLM can summarize the unusual patterns for the engineer, but only after that filtering.",
"Why not send all logs straight to an LLM?"),
Q("An engineer wants to ask questions about production in plain language. How do you build that?",[
"Translate questions into queries over metrics, logs and traces::translat|query|promql|sql",
"Ground it with schema, service catalog and metric names::schema|catalog|ground|context",
"Show the generated query and the data so results can be verified::show|verify|transparen",
"Read-only access with the user's permissions; evaluate accuracy::read-only|read only|permission|eval"],
"The assistant turns a question into queries against the observability tools, so it needs the service catalog, metric names and log schemas as context. It shows the query it ran and the data returned, so engineers can check the answer. Access is read-only under the user's own permissions, and I test it on real questions before rollout.",
"It answers confidently from the wrong metric. How do you reduce that?")]),

T("rca",1,"Root cause analysis",[
Q("How can AI assist root cause analysis?",[
"Correlate the incident with recent changes: deploys, config, flags::change|deploy|config|flag",
"Use topology to trace from symptom to upstream cause::topology|upstream|dependen|trace",
"Rank likely causes with supporting evidence, not a single verdict::rank|evidence|hypothes|likely",
"Retrieve similar past incidents and their fixes::similar|past|history|postmortem"],
"Most incidents follow a change, so the first job is lining up the incident with recent deployments and configuration changes. Dependency data helps trace from the symptom to the service where trouble began. I want ranked hypotheses with evidence attached, plus similar past incidents and what fixed them. The engineer still decides.",
"The tool says the cause is a deployment that was actually unrelated. How do you handle the loss of trust?"),
Q("Correlation is not causation. How do you keep an AIOps tool from misleading people?",[
"Present findings as hypotheses with confidence and evidence::hypothes|confiden|evidence",
"Let engineers confirm or reject, and learn from that::confirm|reject|feedback|learn",
"Test causality where possible: rollback, comparison with unaffected instances::rollback|compar|unaffected|experiment",
"Evaluate against past incidents with known causes::past incident|known|eval|backtest"],
"The tool must show its reasoning. Each suggested cause comes with its evidence and a confidence level, phrased as a hypothesis. Engineers can confirm or reject it, which improves later ranking. Where possible we test the hypothesis, for instance by rolling back or comparing with healthy instances. I measure accuracy against past incidents with known causes.",
"What accuracy would you need before showing suggestions to on-call?")]),

T("forecast",1,"Forecasting and capacity",[
Q("How would you forecast capacity needs for a platform?",[
"Use historical usage with trend and seasonality::trend|seasonal|histor",
"Include business drivers: launches, campaigns, growth plans::business|launch|campaign|growth",
"Forecast the constraining resource per service, with confidence ranges::constrain|bottleneck|range|confiden|interval",
"Add headroom and lead time; compare forecast with actuals regularly::headroom|lead time|actual|review"],
"I forecast from past usage, capturing trend and seasonality, then adjust for what history cannot know, such as launches. The forecast targets whichever resource runs out first for each service and comes with a range. Capacity plans add headroom and account for lead time. I compare forecasts with actuals to keep improving.",
"With cloud autoscaling, do you still need capacity forecasting?"),
Q("How can prediction prevent incidents instead of only reacting to them?",[
"Predict resource exhaustion: disk, memory leaks, certificates, quotas::disk|leak|certificate|quota|exhaust",
"Risk-score changes before deployment from past failures::risk|score|change|deploy",
"Detect slow degradation trends before SLOs are breached::degrad|trend|slow|before",
"Act through tickets or automation with enough lead time; track precision::ticket|automat|lead time|precision"],
"The practical wins are simple. Trend lines predict when a disk fills, a memory leak hits its limit or a certificate expires. Change-risk scoring uses past failures to flag risky deployments for extra care. Slow degradation can be caught before it breaches an SLO. Each prediction must arrive early enough to act on.",
"How do you measure incidents that never happened?")]),

T("remed",2,"Auto-remediation",[
Q("How do you introduce automated remediation safely?",[
"Start with frequent, well-understood, low-risk fixes from runbooks::runbook|frequent|low-risk|low risk|known",
"Progress in stages: recommend, one-click with approval, then automatic::recommend|approv|stage|one-click",
"Guardrails: rate limits, blast-radius caps, preconditions, stop on failure::rate limit|blast|precondition|stop",
"Verify the outcome, roll back, log everything, review regularly::verify|roll back|rollback|log|audit"],
"I pick remediations that are frequent, documented and low risk, such as restarting a stuck process. Each starts as a recommendation, then runs with one-click approval, and becomes automatic only after a clean record. Every automation checks preconditions, limits how much it can touch, verifies the result, and logs what it did.",
"An automation restarted a healthy database primary. What controls were missing?"),
Q("How do you decide which operational tasks to automate first?",[
"Rank by frequency times effort, from ticket and incident data::frequen|toil|ticket|data",
"Prefer deterministic tasks with clear success criteria::determin|clear|success",
"Consider risk and reversibility::risk|reversib",
"Fix the underlying cause where automation would only hide it::underlying|root cause|hide|eliminate"],
"I use incident and ticket data to find where the time goes, ranking tasks by how often they occur and how long they take. The best first candidates are deterministic, easy to verify and reversible. Before automating a recurring fix, I ask whether the cause can be removed, because automating a symptom can hide a defect.",
"When is automating a fix the wrong answer?")]),

T("llmops",2,"LLM assistants in operations",[
Q("Where do LLMs add value in operations, and where do they not?",[
"Good: summarizing incidents, drafting updates and postmortems, explaining alerts::summar|draft|postmortem|explain",
"Good: finding runbooks and past incidents; query generation::runbook|search|query|retriev",
"Poor: precise numeric detection and real-time decisions; use classical methods::numeric|real-time|classical|statistic",
"Risks: confident errors and stale knowledge, so ground and cite::ground|cite|confident|stale|hallucinat"],
"LLMs are strong at language work in operations: summarizing a noisy incident channel, drafting stakeholder updates and postmortems, explaining an alert and finding the right runbook. They are poor at detecting numeric anomalies or making split-second decisions, where statistical methods are better. Since they can be confidently wrong, I ground them in live data and show sources.",
"How would you combine a statistical detector with an LLM in one workflow?"),
Q("Design an incident assistant that joins the incident channel.",[
"Reads context: alerts, recent changes, dashboards, past incidents::alert|change|dashboard|past",
"Produces a running summary, timeline and suggested next checks::summar|timeline|suggest",
"Read-only tools by default; actions need human approval::read-only|read only|approv|human",
"Evaluated on past incidents; measured by time saved and usefulness ratings::eval|past incident|time saved|rating|feedback"],
"The assistant gathers what a responder would look up: firing alerts, recent deployments, dashboards and similar past incidents. It keeps a running summary and timeline, proposes next checks and drafts updates. Its tools are read-only, and any change needs a human to approve. I test it by replaying past incidents and track usefulness ratings.",
"Responders start ignoring the assistant. What do you check?")]),

T("data",3,"Data foundations",[
Q("What data do you need in place before AIOps can work?",[
"Consistent, good-quality telemetry: metrics, logs, traces, events::metric|log|trace|telemetry",
"Change data: deployments, config changes, feature flags::change|deploy|config|flag",
"Topology and ownership: service map, CMDB, team mapping::topology|cmdb|service map|owner",
"Incident history with labeled causes; common identifiers across sources::incident history|label|identifier|tag"],
"AIOps is only as good as its data. It needs consistent telemetry with shared service names and tags, a feed of every change, an accurate map of dependencies and ownership, and incident history with causes recorded. Most failed AIOps projects lacked these basics, so I check them before choosing any tool.",
"Your CMDB is 40 percent wrong. Do you fix it first or work around it?"),
Q("How do you keep service topology accurate enough to rely on?",[
"Discover automatically from traces, network flows and cloud APIs::discover|trace|flow|cloud api|automat",
"Take declared metadata from the service catalog and deployment config::catalog|declar|config|metadata",
"Reconcile discovered and declared data; flag differences::reconcil|differ|flag|drift",
"Give teams ownership of the data through the platform::owner|platform|pipeline|responsib"],
"Hand-maintained topology decays, so I generate it. Runtime dependencies come from distributed traces and network flows, and resources from cloud APIs. Ownership and tier come from the service catalog, kept current because the deployment pipeline requires it. The two views are reconciled automatically and differences are flagged to the owning team.",
"How do you capture dependencies on third-party services?")]),

T("value",3,"Value and adoption",[
Q("How do you measure whether AIOps is worth the investment?",[
"Incident metrics: time to detect, time to resolve, incident count::mttr|mttd|detect|resolve",
"Noise: alert volume, pages per shift, actionable ratio::noise|alert volume|page|actionab",
"Toil hours saved and automated resolution rate::toil|hours|automat",
"Baseline before starting; watch for missed incidents and false positives::baseline|missed|false"],
"I set a baseline before starting, then track detection and resolution times, alert volume and pages per on-call shift, the share of alerts that are actionable, and hours of manual work removed. I also track the counter-metrics, missed incidents and false positives, because cutting noise by hiding real problems would look good on paper.",
"Resolution time improved 20 percent. How do you know AIOps caused it?"),
Q("Build or buy an AIOps capability, and how do you get teams to trust it?",[
"Buy the commodity parts; build where your context matters::buy|commodity|build|context",
"Integration with existing tools and data matters more than features::integrat|existing",
"Start with one or two use cases and prove them::start|use case|pilot|prove",
"Trust: transparent reasoning, feedback loop, humans in control::trust|transparen|feedback|control"],
"I buy standard capabilities such as correlation and anomaly detection from the observability vendor we already use, and build where our own context matters, such as runbooks and remediation. I start with one painful use case, usually alert noise. Trust comes from showing the reasoning behind every suggestion, acting on feedback and keeping humans in control.",
"A vendor promises 90 percent noise reduction. What do you ask them?")])
]);
