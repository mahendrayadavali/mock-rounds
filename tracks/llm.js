TRACK("llm","LLM system design",["Reliability","Gateway and routing","Latency","Cost and context","Caching","Inference serving","Pipelines and agents"],[
T("fallback",0,"Model fallbacks",[
Q("Your primary LLM provider is down. How does your system keep serving requests?",[
"Detect failure fast from errors, timeouts or health checks::error|timeout|health",
"Ordered fallback chain across models or providers::chain|secondary|backup|fallback",
"Fallbacks validated with evals; prompts adapted per model::eval|prompt|quality",
"Track and alert on fallback rate; restore via breaker probes::alert|metric|rate|probe|half"],
"The gateway detects failures through errors, timeouts or health checks and retries on an ordered fallback chain, such as a second provider hosting a similar model, then a smaller model. Each fallback is evaluated offline so its quality is known, and prompts are adapted per model. I track the fallback rate and alert on it, and a circuit breaker probes the primary so traffic returns when it recovers.",
"What if the fallback model has a smaller context window?"),
Q("When should you NOT fall back automatically?",[
"Different model breaks output format or schema that downstream code parses::format|schema|json|parse",
"Compliance or data residency limits which provider may see the data::complian|residen|privacy|region|data",
"Fallback is far more expensive than the budget allows::cost|expens|budget",
"Quality-critical tasks: degrade gracefully or return a clear error::quality|error|degrade|critical"],
"Skip automatic fallback when the alternative cannot meet constraints: data residency or compliance rules, strict output schemas the other model breaks, or a much higher cost than budgeted. For quality-critical tasks, fail clearly or degrade gracefully (a cached or partial answer) rather than silently returning a worse answer.",
"How do you let callers declare which fallbacks are acceptable?")]),

T("timeout",0,"Timeouts",[
Q("How do you set timeouts for an LLM call that streams a long answer?",[
"Separate connect, first-token and idle (inter-token) timeouts::first|ttft|idle|inter",
"Overall deadline tied to the user SLA and passed down the call chain::deadline|sla|total|end-to-end",
"Cancel upstream generation when the client disconnects or a timeout fires::cancel|disconnect|abort",
"Retry only idempotent, pre-first-token failures, with backoff::retry|idempot|backoff"],
"A single total timeout is wrong for streaming. I use a connect timeout, a first-token timeout and an idle timeout between tokens, all inside an end-to-end deadline derived from the user SLA and propagated downstream. On timeout or client disconnect I cancel the upstream request so we stop paying for tokens. Retries happen only before the first token, with backoff.",
"What happens to tokens already streamed when a mid-stream failure occurs?"),
Q("Why can generous timeouts take down a whole service?",[
"Slow requests hold connections, threads and workers::thread|connection|worker|pool",
"Queues build and latency grows for everyone (cascading failure)::queue|cascad|backlog",
"Client retries amplify the load::retry|amplif|storm",
"Use timeout budgets, bulkheads and load shedding::budget|bulkhead|shed|isolat"],
"Long waits tie up connection and worker pools, so queues grow and healthy requests slow down too. Client retries then multiply the load, causing a cascading failure. Tight per-stage timeouts inside a timeout budget, bulkheads per provider and load shedding keep one slow dependency from exhausting shared resources.",
"How do you choose the actual timeout numbers?")]),

T("breaker",0,"Circuit breakers",[
Q("Explain a circuit breaker and its states for an LLM provider.",[
"Closed: normal traffic while tracking failure rate or latency over a window::closed|window|rate",
"Open: fail fast or route to a fallback after the threshold trips::open|fail fast|threshold|fallback",
"Half-open: allow a few probe requests after a cooldown::half|probe|cooldown",
"Close on success, reopen on failure; scope per provider, model and region::scope|reopen|success"],
"The breaker tracks error rate or slow calls over a rolling window. When the threshold trips it opens, and requests fail fast or go to a fallback, protecting the provider and my own resources. After a cooldown it goes half-open and lets a few probes through; success closes it and failure reopens it. I scope breakers per provider, model and region so one bad endpoint does not block the others.",
"How do you avoid tripping on a handful of failures at low traffic?"),
Q("Which failures should count toward opening the breaker?",[
"5xx, timeouts, connection errors and very slow responses::5xx|timeout|connection|slow",
"429 rate limits handled separately with backoff or key rotation::429|rate",
"Not 4xx caused by invalid requests (client errors)::4xx|client|bad request|invalid",
"Minimum request volume plus a failure percentage threshold::minimum|volume|percent|threshold"],
"Count server errors, timeouts, connection failures and abnormally slow calls. Treat 429 separately with backoff or key rotation, and ignore 4xx caused by invalid requests, which would otherwise trip the breaker for a bug on my side. Require a minimum request volume plus a failure-percentage threshold so noise does not open it.",
"Where does the breaker state live when you run many gateway replicas?")]),

T("ratelimit",0,"Provider rate limits",[
Q("You are getting 429s from your provider at peak. What do you do?",[
"Honor Retry-After; exponential backoff with jitter::retry-after|backoff|jitter",
"Client-side limiter (token bucket) on RPM and TPM before sending::token bucket|limiter|rpm|tpm",
"Spread load across keys, projects and regions; request more quota::key|region|quota|increase",
"Queue and prioritize, shed low priority, or fall back to another provider::queue|priorit|shed|fallback"],
"First stop blind retries: honor Retry-After and use exponential backoff with jitter. Add a client-side token bucket sized to RPM and TPM so I rarely hit the limit. Spread traffic across keys, projects and regions, and ask for higher quota. Under sustained pressure, prioritize interactive traffic, queue or shed batch work, and fall back to another provider.",
"How do you rate limit by tokens when output length is unknown?"),
Q("Why do LLM rate limits need both RPM and TPM tracking?",[
"Providers enforce requests and tokens per minute separately::separate|both|either",
"Estimate tokens before the call (prompt plus max_tokens), reconcile after::estimate|max_tokens|reconcile|tokenizer",
"A few large prompts can exhaust TPM while RPM is low::large|prompt|few",
"Shared counters (for example Redis) across replicas::redis|shared|distributed|replica"],
"Providers enforce both, so a few huge prompts can exhaust TPM while RPM is low, and many tiny calls do the opposite. I estimate tokens up front from the prompt and max_tokens, then reconcile with actual usage. Counters live in shared storage such as Redis so all gateway replicas enforce the same limit.",
"What if you reserve tokens for max_tokens but most responses are much shorter?")]),

T("shed",0,"Load shedding",[
Q("Traffic spikes 5x and your GPUs saturate. How do you protect the system?",[
"Admission control: reject early with 429 or 503 and Retry-After::reject|429|503|admission",
"Priority tiers: shed batch and free tier first, protect interactive and paid::priorit|tier|batch|free",
"Bounded queues with queue-time deadlines::bounded|queue|deadline",
"Degrade (smaller model, shorter output, cache) while autoscaling catches up::degrad|smaller|cache|autoscal"],
"I would rather serve some users well than all users badly. Admission control rejects excess work early with 429 or 503 and Retry-After. Priority tiers shed batch and free-tier traffic first. Queues are bounded and requests carry a deadline so we do not process work whose client has already left. Where possible I degrade by routing to a smaller model or serving cached answers while autoscaling catches up.",
"How do clients avoid hammering you when told to retry?"),
Q("Load shedding versus rate limiting: what is the difference?",[
"Rate limiting is per-client fairness or quota::per|quota|fair|client",
"Load shedding is global protection based on system health::global|health|overload|saturat",
"Signals: queue depth, latency, GPU utilization, KV cache pressure::queue|latency|gpu|utiliz",
"Both return 429 or 503 but with different semantics and priorities::429|503|semantic|priorit"],
"Rate limits enforce fairness per tenant or key regardless of load. Load shedding reacts to the system's own health, using signals like queue depth, latency or GPU and KV-cache pressure, and drops the lowest-priority work when overloaded. They complement each other: limits keep tenants fair, shedding keeps the platform alive.",
"Which signal would you trust most for an LLM serving fleet?")]),

T("gateway",1,"LLM gateways (LiteLLM)",[
Q("Why put an LLM gateway such as LiteLLM in front of providers?",[
"One unified, OpenAI-compatible API across providers::unified|single|openai|compatible",
"Central keys, budgets, rate limits and auth per team::key|budget|rate|auth",
"Routing, retries, fallbacks and caching implemented once::routing|retry|fallback|cach",
"Observability, cost attribution and policy such as PII redaction::observab|cost|log|guardrail|pii"],
"A gateway gives every team one compatible API while hiding provider differences. It centralizes secrets, authentication, budgets and rate limits, and implements retries, fallbacks, routing and caching once instead of in every app. It is also the best place for logging, cost attribution per team and policy such as PII redaction or model allow-lists.",
"What are the downsides of adding this extra hop?"),
Q("How do you make the gateway itself highly available?",[
"Stateless replicas behind a load balancer across AZs::stateless|replica|multi-az|az",
"Shared state in Redis or a database, with a defined failure mode::redis|database|db|shared",
"Async logging off the hot path (queue)::async|queue|off|hot path",
"Health checks, autoscaling and graceful degradation::health|autoscal|degrad|fail"],
"Run stateless gateway replicas across AZs behind a load balancer with health checks and autoscaling. Keep rate-limit counters, budgets and config in Redis or a database, and decide the failure mode (fail open or closed) if they are unreachable. Usage logging goes through an async queue so the request path stays fast.",
"Fail open or fail closed when Redis is down, and why?")]),

T("lb",1,"Load balancing",[
Q("How would you load balance across several LLM endpoints or keys?",[
"Weight by capacity or remaining quota::weight|quota|capacity",
"Latency-aware or least-outstanding-requests rather than plain round robin::latency|least|outstanding",
"Health checks plus breakers to eject bad targets::health|breaker|eject",
"Affinity for prefix-cache locality::sticky|affinity|prefix|locality"],
"Round robin ignores that requests vary hugely in cost. I prefer least-outstanding-requests or latency-aware weighted routing, weighted by quota and capacity, with health checks and breakers to eject bad targets. For self-hosted GPUs I add affinity so requests sharing a prefix land on the same replica and hit its KV cache.",
"What is the tradeoff of sticky routing?"),
Q("Why is round robin a poor fit for LLM traffic?",[
"Request cost varies by orders of magnitude with token counts::vary|token|length|cost",
"Long generations hold GPU slots and cause imbalance::long|gpu|slot|imbalance",
"It ignores queue depth and KV cache pressure::queue|kv|pressure|depth",
"Use least-loaded or power-of-two-choices with token-aware load::least|two choices|load"],
"A request may take 200 ms or 60 s depending on tokens, so equal request counts mean unequal load. Round robin ignores queue depth and KV-cache pressure, so some replicas saturate while others idle. Least-loaded or power-of-two-choices using token-aware load metrics balances far better.",
"How do you measure the load of a vLLM replica?")]),

T("routing",1,"Model routing",[
Q("Design routing between a small cheap model and a frontier model.",[
"Classify by task type or complexity (rules, small classifier, embeddings)::classif|complex|rule|embedding",
"Cascade: try small, escalate on low confidence or failed validation::cascade|escalat|confidence|validat",
"Measure the quality and cost tradeoff with eval sets and online metrics::eval|metric|quality",
"Per-tenant overrides, fallbacks and logged routing decisions::fallback|override|log|tenant"],
"Start with rules by task type, then add a lightweight classifier on complexity. Use a cascade: the small model answers first and we escalate when a verifier, schema check or confidence signal fails. I validate with an offline eval set and online monitoring of quality, cost and escalation rate, and keep per-tenant overrides and a log of each routing decision.",
"How do you detect that the router is sending hard queries to the small model?"),
Q("Routing upfront versus cascading: what are the tradeoffs?",[
"Upfront: one call and lower latency, but misroutes hurt quality::upfront|one call|misroute",
"Cascade: a safety net, but extra latency and cost on escalations::latency|extra|escalat",
"It depends on how reliably you can verify output::verif|check",
"Hybrid: route obvious cases, cascade when uncertain::hybrid|obvious|uncertain"],
"Upfront routing makes one call and is faster, but a misroute silently lowers quality. A cascade adds a safety net but costs extra latency and tokens when it escalates, and only works if outputs can be verified. A hybrid routes clear-cut cases directly and cascades only when the router is uncertain.",
"What would you use as a verifier for free-form text?")]),

T("tenant",1,"Multi-tenant design",[
Q("How do you stop one tenant from degrading others on a shared LLM platform?",[
"Per-tenant quotas: RPM, TPM, concurrency and budget::quota|rpm|tpm|concurren|budget",
"Fair or weighted scheduling and priority tiers::fair|weighted|queue|priorit",
"Bulkheads: dedicated capacity for large tenants::bulkhead|dedicated|isolat",
"Per-tenant metrics, alerts and cost attribution::observab|alert|cost|attribut"],
"Each tenant gets quotas for request rate, tokens, concurrency and spend, enforced at the gateway. A fair or weighted scheduler prevents one tenant filling shared queues, and large tenants can get dedicated capacity. Per-tenant metrics, alerts and cost attribution make noisy neighbors visible and chargeable.",
"How do you handle a tenant that legitimately needs a 10x burst?"),
Q("How do you isolate tenant data in caches and vector stores?",[
"Tenant ID in cache keys, separate namespaces or indexes::namespace|key|index|tenant id",
"Apply permission filters at retrieval, before content reaches the prompt::acl|filter|permission",
"Scope or avoid sharing the semantic cache across tenants::semantic|scope|never",
"Encryption, per-tenant keys for sensitive tenants, audit logs::encrypt|key|audit"],
"Every cache key, vector namespace and index carries the tenant ID, and permission filters run at retrieval time so unauthorized content never enters a prompt. Semantic caches are scoped per tenant. Sensitive tenants get separate indexes, encryption keys and audit logging.",
"Pooled versus siloed: when would you choose silos?")]),

T("stream",2,"Streaming responses",[
Q("How do you implement streaming from LLM to browser, and what can go wrong?",[
"SSE or WebSocket with chunked tokens; disable proxy buffering::sse|websocket|buffer",
"On client disconnect, cancel upstream generation::disconnect|cancel|abort",
"Mid-stream errors need an in-band error event and a retry or resume plan::error|event|resume|retry",
"Output moderation needs chunk-level checks or a short buffer::moderat|guardrail|buffer"],
"Use Server-Sent Events for one-way token streaming, making sure proxies and CDNs do not buffer. On client disconnect, cancel the upstream request to save tokens. Since the HTTP status was already sent, mid-stream failures need an in-band error event and a retry or resume strategy. Output guardrails require chunk-level checks or a short buffer.",
"SSE versus WebSocket: which and why?"),
Q("Why does streaming improve UX even though total time is unchanged?",[
"Perceived latency is time to first token, not total time::perceived|ttft|first",
"Users read while it generates::read",
"Users can stop early; the UI renders progressively::cancel|stop|progress",
"Costs: harder retries, moderation and observability::cost|retry|moderat|harder"],
"People judge responsiveness by when something appears, so time to first token matters more than total duration, and reading speed is slower than generation. Streaming also lets users stop early. The costs are harder retries, moderation and measurement, since you now track TTFT and inter-token latency.",
"What metrics would you add for streaming?")]),

T("ttft",2,"Time to first token",[
Q("TTFT doubled after a release. How do you debug it?",[
"Break it down: gateway and network, queue wait, prefill, provider::queue|prefill|breakdown|network",
"Check prompt growth: RAG chunks, system prompt changes::prompt|length|rag|system",
"Check for a cache hit rate regression (prefix or semantic)::cache|hit",
"Check load, batch saturation, routing or model version changes::load|batch|rout|version"],
"I split TTFT into stages: gateway and network, queue wait, prefill compute and provider time, using traces. Then I look for the release's cause: longer prompts from added context or retrieval, a lost prefix-cache hit because the prompt prefix changed, a routing or model version change, or saturated batches causing queueing. Roll back or fix the biggest contributor and add TTFT p95 alerts.",
"Which dashboard panels would have caught it earlier?"),
Q("What reduces TTFT for a self-hosted model?",[
"Shorter prompts and prefix caching::short|prefix",
"Less queueing: capacity, autoscaling, load shedding::queue|capacity|autoscal",
"Chunked prefill so long prompts do not block decoding::chunked",
"Quantization, smaller models, faster GPUs or tensor parallelism::quantiz|smaller|gpu|parallel"],
"TTFT is queue time plus prefill. Cut prefill with shorter prompts and prefix caching, reduce queueing with capacity and load shedding, and use chunked prefill so a long prompt does not stall other requests. Quantization, smaller models or tensor parallelism reduce raw compute time.",
"What is the effect of a larger batch size on TTFT?")]),

T("tput",2,"Throughput vs latency",[
Q("Explain the throughput versus latency tradeoff in LLM serving.",[
"Bigger batches raise tokens per second per GPU but slow each request::batch",
"Prefill is compute-bound, decode is memory-bandwidth-bound::prefill|decode|memory|compute",
"Interactive chat prioritizes latency; offline prioritizes throughput::interactive|offline|chat",
"Separate pools or priorities for the two workloads::separate|pool|priorit"],
"Batching more sequences keeps the GPU busy and increases total tokens per second, but each request waits longer and decodes slower. Prefill is compute-bound while decode is memory-bandwidth-bound, so they behave differently. I run latency-sensitive chat on a pool with small batch limits and send offline jobs to a throughput-tuned pool or a batch API.",
"What SLO would you set for chat versus batch?"),
Q("How do you measure the success of an inference serving system?",[
"TTFT and inter-token latency at p50, p95 and p99::ttft|inter-token|p95|p99",
"Tokens per second per GPU and utilization::tokens|gpu|utiliz",
"Cost per million tokens or per successful task::cost|per",
"Error rate, queue depth and goodput under the SLO::error|queue|goodput|slo"],
"Track TTFT and inter-token latency at tail percentiles, throughput as tokens per second per GPU, utilization, and error and queue metrics. The headline numbers are goodput (requests meeting the SLO) and cost per million tokens, because raw throughput can look good while users wait.",
"What is goodput and why prefer it?")]),

T("budget",3,"Token budgets",[
Q("Design token budgets for 200 teams under a shared monthly spend cap.",[
"Hierarchical budgets (org, team, key) with per-model price weights::hierarch|team|org|price",
"Enforce at the gateway using estimated and actual usage::gateway|estimate|actual",
"Soft limits with alerts, hard limits with clear errors::soft|alert|hard",
"Reporting and chargeback; anomaly detection for runaway agents::report|chargeback|anomal|runaway"],
"Budgets form a hierarchy from org to team to key. The gateway enforces them using token estimates before the call and actual usage after, normalized by model price. Soft limits alert at thresholds, hard limits return clear errors, and per-request caps stop runaway loops. Dashboards give chargeback by team and anomaly alerts flag spikes.",
"How do you handle a team that hits its cap mid-month during a critical launch?"),
Q("How do you prevent an agent loop from burning budget?",[
"Max steps, iterations and tokens per run::max|step|iteration",
"Per-run and per-user spend caps::per-run|spend|cap",
"Timeouts and loop or duplicate-call detection::timeout|loop|duplicate",
"Alerts, a kill switch and human approval for expensive actions::alert|kill|approval"],
"Set hard limits on steps, tokens and wall-clock time per run, plus per-user and per-tenant spend caps enforced at the gateway. Detect repeated identical tool calls, alert on anomalies and keep a kill switch. Require human approval before expensive or irreversible actions.",
"How do you pick the max step count?")]),

T("ctx",3,"Context window management",[
Q("A chat grows beyond the context window. What are your options?",[
"Sliding window of recent turns::sliding|recent|window",
"Summarize older turns into memory::summar",
"Retrieve relevant past information on demand::retriev|rag|memory",
"Pin a stable system prompt first; count tokens and truncate deterministically::system|stable|token count|truncat"],
"Keep the system prompt and key facts pinned, use a sliding window of recent turns, summarize older conversation, and retrieve relevant past details on demand from a memory store. Count tokens and apply deterministic truncation rules so we never exceed the limit or lose critical instructions.",
"What is the risk of summarization?"),
Q("Long context window versus RAG: when do you pick which?",[
"Long context is simple and fits small bounded corpora, but costs more and is slower::simple|small|cost|slow",
"RAG scales to large corpora, is cheaper per query and supports citations::scale|large|cheap|citation",
"Lost-in-the-middle: accuracy drops with irrelevant context::middle|degrad|irrelevant",
"Often combine: retrieve focused context; prefix caching for static docs::combine|focus|prefix|cach"],
"Long context is simplest for a small, bounded set of documents but increases cost and latency and can suffer from lost-in-the-middle effects. RAG scales to large corpora, costs less per query and supports citations. In practice I retrieve a focused set, and use prefix caching when a large static document is reused.",
"How do you measure whether retrieval helps?")]),

T("cost",3,"Cost optimization",[
Q("Your LLM bill doubled. Where do you look and what levers do you pull?",[
"Attribute cost by team, feature, model, input versus output tokens::attribut|team|feature|model",
"Caching: exact, semantic and prefix::cache|prefix|semantic",
"Route to smaller models, trim prompts, cap max_tokens::rout|smaller|prompt|max_tokens",
"Batch offline work; self-host only for steady volume::batch|self-host|steady"],
"First attribute spend by team, feature, model and input versus output tokens to find the driver. Then pull levers in order of safety: caching including prefix caching, trimming prompts and capping max_tokens, routing easy work to smaller models, moving offline work to batch pricing, and self-hosting only if volume is steady. I track cost per successful task, not per token.",
"How do you know an optimization did not hurt quality?"),
Q("What metric would you track for cost efficiency?",[
"Cost per successful task or resolution, not per token::per successful|task|resolution",
"Cache hit rate and tokens saved::cache|saved",
"Escalation rate from small to large model::escalat",
"A quality score (eval pass rate) next to cost::quality|eval"],
"Cost per successful outcome is the headline because cheap but wrong answers cost more later. Supporting metrics are cache hit rate, tokens saved, routing escalation rate and an eval-based quality score, so cost cuts are always paired with quality.",
"Give an example where a cheaper model increased total cost.")]),

T("semcache",4,"Semantic caching",[
Q("How does a semantic cache work, and what are the risks?",[
"Embed the query, nearest-neighbor lookup, serve if similarity beats a threshold::embed|similarity|threshold|nearest",
"False positives return a wrong answer; tune the threshold and verify::false|wrong|tune",
"Scope by tenant, model, prompt version and permissions::tenant|scope|version|permission",
"TTL and invalidation; skip personalized, time-sensitive or sensitive answers::ttl|invalid|personal|sensitive"],
"Embed the incoming query, look up nearest neighbors, and return the stored answer if similarity beats a threshold. The main risk is a false positive returning an answer to a subtly different question, so tune the threshold on real data, optionally verify with a cheap check, and scope entries by tenant, model and prompt version. Use TTLs and avoid caching personalized, time-sensitive or sensitive responses.",
"How do you choose the similarity threshold?"),
Q("How do you evaluate whether semantic caching is worth it?",[
"Measure hit rate by replaying real traffic::hit rate|replay|traffic",
"Measure the wrong-hit rate through human or LLM review::wrong|review|precision",
"Compare savings with embedding and lookup cost and latency::saving|latency|cost",
"Roll out in shadow mode first::shadow|rollout|canary"],
"Replay real traffic to estimate hit rate, then sample hits and review them for correctness to get precision. Compare tokens and latency saved against the added embedding and lookup overhead. Start in shadow mode, where the cache decides but is not served, before turning it on.",
"Which use cases have the highest hit rates?")]),

T("prefix",4,"Prefix caching",[
Q("What is prefix caching and how do you structure prompts to benefit?",[
"Reuse the KV cache of an identical prompt prefix, skipping prefill::kv|prefill|reuse",
"Static content first (system prompt, tools, docs), variable content last::static|first|variable|last",
"Exact-prefix match: no timestamps or IDs early in the prompt::exact|timestamp|id",
"Lower TTFT and cost; some providers discount cached tokens::ttft|cost|discount"],
"The server stores the KV cache for a prompt prefix and reuses it when another request starts with the same tokens, skipping most prefill work. To benefit, put stable content first (system prompt, tool definitions, shared documents) and variable user input last, and avoid dynamic values like timestamps near the top. It reduces TTFT and cost, and some providers discount cached tokens.",
"How does load balancing interact with prefix caching?"),
Q("Prefix caching versus semantic caching: what are the differences?",[
"Prefix reuses computation on an exact token prefix; the model still generates fresh output::exact|fresh|generate",
"Semantic reuses whole answers for similar queries and skips the model::whole|answer|no model|skip",
"Prefix is safe; semantic risks wrong answers::safe|risk|wrong",
"They stack together::together|stack|both|combine"],
"Prefix caching saves compute on the shared start of a prompt, but the model still generates a new answer, so correctness is unchanged. Semantic caching skips the model by returning a stored answer for a similar query, which saves more but can be wrong. Use both: prefix caching everywhere, semantic caching for safe, repetitive queries.",
"What invalidates a prefix cache entry?")]),

T("single",4,"Single-flight locks",[
Q("What is a cache stampede and how do single-flight locks fix it?",[
"Many identical requests miss at once and all call the LLM::miss|identical|concurrent|stampede",
"The first request becomes leader; others wait for its result::leader|lock|wait",
"Lock TTL and wait timeouts so a crashed leader does not block::ttl|timeout|crash",
"Distributed lock (Redis) across replicas, with a fallback::redis|distributed|fallback"],
"When a popular entry expires or is cold, many identical requests miss together and all hit the provider. Single-flight lets the first request become the leader that calls the LLM while followers wait for its result and share it. Locks need a TTL and wait timeout so a crashed leader does not block everyone, and across replicas the lock lives in something like Redis.",
"Can you share a streaming response among followers?"),
Q("When is single-flight not appropriate for LLM calls?",[
"Creative requests where users expect distinct outputs::creative|distinct|non-determin",
"Personalized prompts that are not truly identical::personal|differ",
"Requests with side effects or tool calls::side effect|tool",
"Low duplication: pure overhead::overhead|low|benefit"],
"Avoid it when users expect different outputs (temperature-driven creative tasks), when prompts include personalization so they are not truly identical, or when the call triggers side effects. Also skip it where duplicate rates are low, since lock coordination is pure overhead.",
"What key would you use for deduplication?")]),

T("cdn",4,"CDNs",[
Q("Where does a CDN help in an LLM application?",[
"Static frontend assets and edge TLS termination::static|asset|tls|frontend",
"Cache public, non-personalized responses and documents::public|non-personal|cache",
"Edge routing, DDoS and WAF protection::ddos|waf|edge",
"Streaming caveat: no SSE buffering; never cache per-user output::buffer|sse|per-user"],
"A CDN serves the web app and static assets close to users, terminates TLS at the edge, gives DDoS and WAF protection, and can cache public content such as documentation. For streamed or personalized LLM responses I make sure the CDN does not buffer SSE and does not cache per-user answers.",
"How would you cache a public FAQ answer at the edge safely?"),
Q("What are the risks of caching LLM responses at the edge?",[
"Leaking one user's answer to another when the key ignores auth::leak|vary|auth|key",
"Stale answers when knowledge or prompts change::stale|invalid|ttl",
"Cache poisoning through crafted queries::poison",
"Short TTLs; cache only explicitly public routes::ttl|public|explicit"],
"The big risks are serving one user's response to another when the cache key ignores auth or tenant, stale answers after content or prompt changes, and cache poisoning. Only cache explicitly public routes, include all relevant request attributes in the key, and use short TTLs plus purge hooks.",
"How do you purge when the prompt template changes?")]),

T("vllm",5,"Inference serving with vLLM",[
Q("Why use vLLM instead of a naive Hugging Face generate loop?",[
"Continuous batching keeps the GPU busy::continuous",
"PagedAttention reduces KV cache waste and fits more concurrent requests::paged|kv",
"OpenAI-compatible server, prefix caching, quantization, tensor parallelism::openai|prefix|quant|tensor",
"Higher throughput and lower cost per token::throughput|cost"],
"vLLM combines continuous batching with PagedAttention so the GPU stays busy and KV-cache memory is not wasted, which allows many more concurrent sequences. It provides an OpenAI-compatible server and features like prefix caching, quantization and tensor parallelism, delivering far higher throughput per GPU than a simple generate loop.",
"What would make you choose a managed API over vLLM?"),
Q("How would you size and deploy a vLLM fleet for a 70B model?",[
"Memory: weights (quantization) plus KV cache; choose GPUs and tensor parallel degree::memory|weights|kv|tensor",
"Autoscale on queue depth or concurrent requests, not CPU::autoscal|queue|concurrent",
"Slow model loading: keep minimum warm replicas::warm|loading|min",
"Health checks, metrics (TTFT, tokens/s, KV usage), rolling deploys::health|metric|rolling"],
"Estimate memory as weights plus KV cache for target concurrency and context, then choose GPU type, quantization and tensor-parallel degree accordingly. Autoscale on queue depth or concurrent requests, keep minimum warm replicas because model loading is slow, and monitor TTFT, tokens per second and KV-cache usage. Roll out new versions gradually.",
"How do you handle model loading time during scale-out?")]),

T("cbatch",5,"Continuous batching",[
Q("Explain continuous batching to a non-ML engineer.",[
"Static batching waits for the slowest request in the batch::static|slowest|wait",
"Continuous batching schedules at every decoding step::iteration|step|each",
"Finished requests leave and new ones join immediately::join|leave|finish",
"Result: higher GPU utilization and throughput, less queue wait::utiliz|throughput|queue"],
"With static batching, a group of requests starts and ends together, so short ones sit idle waiting for the longest. Continuous batching makes scheduling decisions at every token step: finished requests leave and waiting requests join immediately. The GPU stays full, throughput goes up and new requests wait less.",
"What is chunked prefill and why does it matter here?"),
Q("What limits how many requests you can batch?",[
"KV cache memory per sequence::kv|memory",
"Configured max sequences and batched tokens::max|tokens|sequence",
"Latency SLOs: bigger batches slow inter-token latency::latency|slo|inter",
"Compute or memory bandwidth saturation::bandwidth|compute|saturat"],
"Mostly KV-cache memory, since each sequence stores keys and values for its context. Configured limits on sequences and batched tokens also apply, and latency SLOs cap batch size because bigger batches slow per-token latency. Eventually compute or memory bandwidth saturates and extra batching stops helping.",
"What happens when the KV cache is full?")]),

T("paged",5,"PagedAttention",[
Q("What problem does PagedAttention solve?",[
"KV cache fragmentation and over-reservation::fragment|reserv|waste",
"Fixed-size blocks mapped by a block table, like OS paging::block|table|paging|page",
"Non-contiguous allocation fits more sequences::contiguous|more|fit",
"Block sharing enables prefix caching and parallel sampling::shar|prefix|sampling|copy"],
"Before it, serving engines reserved contiguous memory for the maximum possible sequence length, wasting much of the KV cache through fragmentation. PagedAttention splits the KV cache into fixed-size blocks tracked by a block table, like virtual memory pages, so memory is allocated on demand and non-contiguously. That fits more concurrent sequences and enables sharing blocks between requests with a common prefix.",
"What happens when GPU memory runs out of blocks?"),
Q("How does PagedAttention enable prefix sharing?",[
"Identical prefix tokens map to the same physical blocks::same|physical|identical",
"Reference counting on blocks::reference|count",
"Copy-on-write when sequences diverge::copy-on-write|cow|diverge",
"Saves memory and prefill compute::memory|prefill|compute"],
"Sequences with the same prefix point their block tables at the same physical blocks, tracked with reference counts. When a sequence diverges, a block is copied on write. This saves both memory and the prefill compute for the shared tokens.",
"Why does this matter for parallel sampling or beam search?")]),

T("spec",5,"Speculative decoding",[
Q("How does speculative decoding speed up generation without changing output quality?",[
"A small draft model proposes several tokens::draft|propose",
"The large model verifies them in one parallel pass::verif|parallel|target",
"Accepted tokens are kept; the first rejection is corrected, preserving the target distribution::accept|reject|distribution",
"Speedup depends on acceptance rate and draft cost::acceptance|rate|cost"],
"A cheap draft model proposes several next tokens, and the large model verifies them all in a single parallel pass. Tokens matching the target's distribution are accepted, and at the first mismatch the target's token is used, so the output distribution is the same as the large model alone. The speedup depends on acceptance rate and draft overhead.",
"When does speculative decoding give little benefit?"),
Q("When is speculative decoding a good or bad idea in production?",[
"Good for latency at low or medium batch sizes where decode is memory-bound::latency|low|memory",
"Gains shrink when GPUs are saturated with large batches::saturat|large batch|shrink",
"Needs a good draft model (or n-gram or Medusa variants) and extra memory::draft|memory|medusa|n-gram",
"Best on predictable text such as code or structured output::code|predictable|structured"],
"It helps latency-sensitive workloads when the GPU is not saturated, because decoding is memory-bound and verifying multiple tokens is almost free. With large batches the benefit shrinks. It needs a well-matched draft model and extra memory, and works best with predictable text like code or structured output.",
"What alternatives exist besides a separate draft model?")]),

T("gpuapi",5,"GPU vs API cost",[
Q("How do you decide between self-hosting on GPUs and using a model API?",[
"Volume and utilization: GPUs pay off at high, steady load::volume|utiliz|steady",
"Total cost: GPU hours, idle time, engineers and ops::idle|ops|engineer|total",
"Control: data privacy, custom or fine-tuned models, latency::privacy|custom|fine-tun|control",
"Quality: frontier APIs may be better; do a break-even analysis, consider hybrid::quality|break-even|hybrid"],
"APIs win at low or spiky volume and when frontier quality matters. Self-hosting wins with steady high utilization, data control needs or custom models. I compute break-even as monthly tokens times API price against GPU cost divided by realistic utilization, plus the cost of operating it. Many teams go hybrid: APIs for hard tasks, self-hosted small models for volume.",
"What utilization do you need to beat the API?"),
Q("Walk me through a break-even calculation.",[
"Monthly input and output tokens times API price::tokens|price",
"GPUs needed for peak, hourly price times hours in the month::gpu|hour|730|peak",
"Adjust for achievable utilization and throughput::utiliz|throughput",
"Add ops, redundancy, engineering and growth::ops|redundan|engineer|growth"],
"API cost is monthly input and output tokens times their prices. Self-host cost is the GPUs needed for peak throughput and redundancy times hourly price times hours in the month, adjusted for realistic utilization, plus engineering and operations. Compare the two at current and projected volume to find the crossover point.",
"Which assumptions make this estimate wrong most often?")]),

T("async",6,"Async job pipelines",[
Q("Design an async pipeline for long-running LLM jobs, such as summarizing 10,000 documents.",[
"API accepts the job and returns a job ID; status endpoint or webhook::job id|status|webhook",
"Queue plus worker pool; autoscale on queue depth::queue|worker|autoscal",
"Idempotency keys, retries with backoff, dead-letter queue::idempot|retry|dead|dlq",
"Persist results and progress; throttle workers to provider quota::persist|progress|result|quota"],
"The API enqueues the job and returns a job ID; clients poll a status endpoint or receive a webhook. Workers pull from a queue, scaled on queue depth, and are throttled to provider quotas. Each task uses an idempotency key and retries with backoff, and failures go to a dead-letter queue. Results and progress are persisted so jobs can resume.",
"How do you make workers resumable after a crash?"),
Q("Polling, webhooks or SSE for job status?",[
"Polling: simplest and works everywhere, but wasteful::poll|simple|wasteful",
"Webhooks: push to backends; need signing and retries::webhook|sign|retry",
"SSE or WebSocket: live progress for a UI::sse|websocket|live|progress",
"Choose by client type; keep a status endpoint as the source of truth::client|source of truth|status"],
"Polling is simplest and robust. Webhooks suit server-to-server integrations but require signing, retries and idempotent receivers. SSE or WebSocket gives live progress to a UI. I always keep a status endpoint as the source of truth and layer push on top.",
"How do you deliver webhooks reliably?")]),

T("batch",6,"Batch inference",[
Q("When would you use batch inference and how?",[
"Offline, non-urgent work: evals, embedding backfills, summarization, classification::offline|eval|embedding|backfill",
"Provider batch APIs: lower price, higher limits, delayed turnaround::50|discount|24|cheaper",
"Self-hosted: large batches on off-peak GPUs for throughput::off-peak|throughput|self",
"Chunk inputs, checkpoint, handle partial failures, idempotent outputs::chunk|checkpoint|partial|idempot"],
"Use it for anything where nobody waits: evals, embedding backfills, bulk classification or summarization. Provider batch APIs typically offer a discount and higher limits in exchange for delayed completion. On our own GPUs I run large batches off-peak. I chunk inputs, checkpoint progress and write results idempotently to handle partial failures.",
"How would you prioritize batch against interactive traffic on shared GPUs?"),
Q("How do you handle partial failures in a batch job over 1 million records?",[
"Process in chunks with per-record status::chunk|status|per-record",
"Retry failures with backoff; dead-letter after N attempts::retry|dead|attempt",
"Idempotent writes keyed by record ID::idempot|key|record id",
"Checkpoint and report success and failure counts::checkpoint|report|count"],
"Split into chunks and track a per-record status. Retry failures with backoff and send repeat failures to a dead-letter store for inspection. Writes are idempotent by record ID so reruns are safe, and checkpoints let the job resume. A final report lists success and failure counts.",
"How do you validate batch outputs at scale?")]),

T("ragft",6,"RAG vs fine-tuning",[
Q("RAG or fine-tuning for a support bot on frequently changing policies?",[
"RAG: fresh knowledge without retraining, citations, access control::fresh|retrain|citation|access",
"Fine-tuning teaches style, format and behavior, not reliable facts::style|format|behavior",
"Start with prompting plus RAG; fine-tune only if evals show a gap::start|prompt|eval",
"They can combine: fine-tune for tone, RAG for knowledge::combine|both"],
"RAG, because policies change often and RAG updates by re-indexing, supports citations and respects access control. Fine-tuning is better for tone, format and task behavior, and is a poor way to inject facts. Start with prompting plus RAG, measure with evals, and fine-tune only for remaining gaps, possibly combining both.",
"What would make you add fine-tuning?"),
Q("How do you evaluate a RAG system?",[
"Retrieval metrics: recall@k, MRR, nDCG on labeled queries::recall|mrr|ndcg",
"Generation: groundedness, correctness, citation accuracy::grounded|faithful|correct|citation",
"Component-level and end-to-end evals on a golden set::golden|end-to-end|component",
"Online feedback and regression tests on every change::feedback|regression|online"],
"Evaluate retrieval and generation separately: recall@k and ranking quality for retrieval, groundedness, correctness and citation accuracy for answers. Maintain a golden set for regression tests on every change to chunking, embeddings, prompts or models, and complement it with online user feedback.",
"Where does RAG usually fail first in production?")]),

T("agents",6,"Agents",[
Q("How do you make an LLM agent reliable and safe in production?",[
"Bound the loop: max steps, tokens, time and spend::max|step|bound|spend",
"Tools with typed schemas, validation, idempotency and least privilege::schema|valid|idempot|privilege",
"Human approval for risky actions; sandboxing::approval|human|sandbox",
"Tracing, trajectory evals, state checkpointing and retries::trac|eval|checkpoint|retry"],
"Bound the agent with limits on steps, tokens, time and spend. Give it tools with typed schemas, validation, least privilege and idempotency, and require human approval or a sandbox for risky actions. Trace every step, evaluate whole trajectories and not just final answers, and checkpoint state so runs can resume or be retried.",
"How do you defend against prompt injection through tool outputs?"),
Q("Single agent or multi-agent: how do you decide?",[
"Start with a single agent plus tools; simplest and cheapest::single|simple|start",
"Multi-agent for specialization, parallelism or context isolation::special|parallel|isolat",
"Costs: more tokens, latency, coordination failures, harder debugging::cost|latency|coordination|debug",
"Verify with evals that splitting improves task success::eval|success|measure"],
"Start with one agent and good tools. Move to multiple agents only when there is clear specialization, parallelizable work or a need to isolate context. They add tokens, latency, coordination failures and debugging difficulty, so I would verify with evals that splitting actually improves task success.",
"How do agents share state safely?")])
]);
