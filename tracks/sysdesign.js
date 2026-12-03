TRACK("sysdesign","Classic system design",["Method","Building blocks","Data","Design problems"],[
T("approach",0,"Approach and estimation",[
Q("How do you structure a 45-minute system design interview?",[
"Clarify functional and non-functional requirements and scope::requirement|clarif|scope",
"Estimate scale: users, QPS, storage, read to write ratio::estimat|qps|scale|storage",
"API and data model, then high-level design::api|data model|high-level|high level",
"Deep-dive on bottlenecks and state trade-offs and failure modes::deep|bottleneck|trade|failure"],
"I spend the first minutes on requirements and what is out of scope, then estimate scale because it drives the design. Next I define the API and data model and draw a simple end-to-end design. The remaining time goes to the hardest parts, where I name bottlenecks, failure modes and the trade-offs behind each choice.",
"The interviewer says nothing about scale. What do you assume?"),
Q("Estimate the storage and throughput for a service with 100 million daily active users posting twice a day.",[
"Writes: 200 million a day, about 2,300 per second average::2,300|2300|2.3|per second",
"Plan for peak at several times the average::peak",
"Storage: size per item times count times retention, plus replication::replicat|retention|per item|size",
"Reads dominate; derive read QPS from the read to write ratio::read|ratio"],
"Two hundred million posts a day is about 2,300 writes a second on average, and I would plan for a peak several times that. At roughly 1 KB each, that is 200 GB a day before replication, so about 200 TB over three years with three copies. Reads usually far exceed writes, so I size the read path from an assumed ratio.",
"Which of these numbers changes the design the most?")]),

T("lbgw",1,"Load balancers and API gateways",[
Q("What is the difference between layer 4 and layer 7 load balancing, and what does an API gateway add?",[
"L4 routes by IP and port: fast, protocol-agnostic::l4|layer 4|tcp|port",
"L7 understands HTTP: path and header routing, TLS termination::l7|layer 7|http|path|header",
"Gateway adds auth, rate limiting, request transformation, versioning::auth|rate limit|transform|version",
"Health checks and an algorithm such as least connections::health|least connection|round robin"],
"A layer 4 balancer forwards connections by IP and port, which is fast and works for any protocol. A layer 7 balancer reads HTTP, so it can route by path or header and terminate TLS. An API gateway sits at layer 7 and adds cross-cutting features such as authentication, rate limiting and versioning. Both rely on health checks.",
"How do you avoid the load balancer being a single point of failure?"),
Q("How do you keep a service stateless, and why does it matter?",[
"Any instance can serve any request, so scaling out is simple::any instance|scale|horizontal",
"Move session state to a shared store or a signed token::session|redis|token|jwt",
"Avoid sticky sessions where possible::sticky",
"Easier deployments, failover and autoscaling::deploy|failover|autoscal"],
"A stateless service keeps nothing in instance memory that a later request depends on. Session data goes to a shared store such as Redis or into a signed token. Then any instance can handle any request, which makes horizontal scaling, rolling deployments and failover simple, and removes the need for sticky sessions.",
"What are the downsides of putting session data in a JWT?")]),

T("cache",1,"Caching",[
Q("Explain the main caching strategies and when to use them.",[
"Cache-aside: the app reads the cache, loads on miss and populates::cache-aside|cache aside|lazy",
"Write-through and write-behind keep the cache updated on writes::write-through|write-behind|write through|write behind",
"TTL and eviction policy such as LRU::ttl|lru|evict",
"Invalidation is the hard part: stale data and consistency::invalidat|stale|consisten"],
"Cache-aside is the usual default: read the cache, fall back to the database on a miss and store the result. Write-through updates the cache on every write for fresher reads, and write-behind batches writes for speed at some risk. Every cache needs a TTL and an eviction policy, and a clear plan for invalidation.",
"A hot key expires and a thousand requests hit the database together. How do you prevent that?"),
Q("Where can you cache in a web architecture, and what are the risks?",[
"Client and CDN for static and public content::cdn|browser|client",
"Application-level cache such as Redis for computed results::redis|memcached|application",
"Database-level: query cache, buffer pool, read replicas::database|replica|buffer",
"Risks: stale or inconsistent data, stampede, serving private data::stale|stampede|private|consisten"],
"Caching can happen at each layer: the browser and CDN for static or public responses, a distributed cache for computed results and sessions, and inside the database through buffer pools. Each layer trades freshness for speed. The risks are stale data, stampedes when popular entries expire, and serving one user's data to another.",
"How do you decide the TTL for a product price?")]),

T("queues",1,"Queues and event streaming",[
Q("When would you put a message queue between two services?",[
"Decouple producers and consumers; absorb traffic spikes::decoupl|spike|buffer",
"Asynchronous work and retries without blocking the caller::async|retry",
"Scale consumers independently::scale|consumer",
"Costs: eventual consistency, ordering, duplicates, operations::eventual|ordering|duplicat|complex"],
"A queue helps when the caller does not need the result immediately, when load is bursty, or when a slow or failing downstream should not affect the caller. It buffers work, allows retries and lets consumers scale on their own. The price is eventual consistency, possible duplicates and reordering, and one more system to run.",
"How do you handle a message that always fails processing?"),
Q("Kafka versus a traditional queue such as SQS or RabbitMQ: how do you choose?",[
"Kafka is a durable, replayable log read by many consumer groups::log|replay|consumer group",
"Queues deliver each message to one consumer and delete it on ack::ack|delete|one consumer",
"Kafka orders within a partition; scale by partitions::partition|order",
"Kafka for event streaming and high throughput; a queue for simple task distribution::stream|throughput|task"],
"Kafka stores events in a partitioned log that many consumer groups can read and replay, with ordering inside each partition. That suits event streaming, analytics and high throughput. A traditional queue hands each message to one worker and removes it when acknowledged, which is simpler for task distribution. I pick the queue unless I need replay or several independent consumers.",
"How do you get exactly-once processing with Kafka?")]),

T("dbscale",2,"Database scaling",[
Q("Your relational database is the bottleneck. What are your options, in order?",[
"Optimize first: indexes, query tuning, connection pooling::index|query|pool",
"Scale up, then add read replicas for read-heavy load::replica|vertical|scale up",
"Cache hot reads::cache",
"Partition or shard as the last step, because of its complexity::shard|partition"],
"I go from cheap to expensive. First fix queries and indexes and pool connections. Then scale the instance up, add read replicas and cache hot reads. Only when writes or data size exceed one node do I partition or shard, because that complicates queries, transactions and operations for good.",
"How do you deal with replication lag on read replicas?"),
Q("How do you choose a shard key, and what goes wrong with a bad one?",[
"Even distribution of data and load; avoid hot shards::even|hot|distribut|skew",
"Match the main query pattern so most queries hit one shard::query pattern|single shard|one shard",
"Cross-shard joins and transactions become expensive::cross-shard|join|transaction",
"Resharding is painful; consistent hashing helps::reshard|consistent hash|rebalanc"],
"A good shard key spreads data and traffic evenly and matches the main access pattern, so most queries touch one shard. A poor key creates hot shards or forces scatter queries. Cross-shard joins and transactions are costly, and changing the key later is a major migration, so I think about growth and rebalancing up front.",
"How would you shard a multi-tenant SaaS database with one very large tenant?")]),

T("sqlnosql",2,"SQL versus NoSQL",[
Q("How do you choose between a relational database and a NoSQL store?",[
"Relational: transactions, joins, flexible queries, strong consistency::transaction|join|acid",
"NoSQL: horizontal scale and flexible schema for known access patterns::horizontal|schema|access pattern",
"Types: key-value, document, wide-column, graph::key-value|document|wide-column|graph",
"Start from access patterns and consistency needs; mixing stores is fine::access pattern|consisten|polyglot|mix"],
"I start from the access patterns and consistency requirements. Relational databases are the default: transactions, joins and ad hoc queries. NoSQL stores trade some of that for horizontal scale, and you model data around known queries. Many systems use both, for example a relational core with a key-value store for sessions.",
"When did a NoSQL choice turn out to be wrong, and why?"),
Q("What is an index, and what does it cost?",[
"A sorted structure, usually a B-tree, that avoids full scans::b-tree|btree|scan|sorted",
"Faster reads; slower writes and extra storage::write|storage|slower",
"Composite index column order matters (leftmost prefix)::composite|order|leftmost|prefix",
"Use the query plan to verify; covering indexes avoid table lookups::explain|plan|covering"],
"An index is a sorted structure, usually a B-tree, that lets the database find rows without scanning the table. It speeds up reads but every write must update it, and it takes space. In a composite index the column order decides which queries can use it. I confirm with the query plan.",
"A query has the right index but the database does not use it. Why?")]),

T("consistency",2,"Consistency and transactions",[
Q("Explain the CAP theorem and what it means in practice.",[
"During a network partition you must choose consistency or availability::partition|consisten|availab",
"Partitions are unavoidable, so the real choice is CP or AP::cp|ap|unavoidable",
"Choose per use case: payments need consistency, feeds can be eventual::payment|eventual|use case",
"PACELC: without a partition the trade is latency against consistency::pacelc|latency"],
"When the network splits, a distributed system can either refuse some requests to stay consistent or keep serving and risk stale data. Since partitions will happen, the choice is between those two, made per use case: money needs consistency, while a social feed tolerates eventual consistency. Even without failures there is a trade between latency and consistency.",
"What does eventual consistency look like to an end user?"),
Q("How do you keep data consistent across several microservices?",[
"Avoid distributed transactions and two-phase commit where possible::2pc|two-phase|distributed transaction",
"Saga: local transactions with compensating actions::saga|compensat",
"Outbox pattern to publish events reliably with the database write::outbox",
"Idempotent consumers, since events may arrive more than once::idempot|duplicat"],
"I avoid two-phase commit across services because it couples them and blocks on failure. A saga breaks the operation into local transactions, each with a compensating action if a later step fails. The outbox pattern makes sure an event is published if and only if the local write commits. Consumers are idempotent because delivery is at least once.",
"Orchestration or choreography for a saga: which and why?")]),

T("idem",2,"Idempotency and retries",[
Q("A client retries a payment request after a timeout. How do you avoid charging twice?",[
"Client sends an idempotency key with the request::idempotency key|idempot",
"Server stores key and result; a repeat returns the stored result::store|same result|stored",
"Check and record atomically, with a unique constraint::atomic|unique|constraint",
"Keys expire; handle the in-progress case::expir|ttl|in progress|in-progress"],
"The client generates an idempotency key and sends it with every attempt. The server records the key atomically with the operation, using a unique constraint, and stores the outcome. A repeated key returns the stored outcome without charging again. I also handle a request still in progress and expire keys after a sensible period.",
"The first request is still running when the retry arrives. What does the server return?"),
Q("What makes a retry policy safe?",[
"Retry only idempotent operations and transient errors::idempot|transient",
"Exponential backoff with jitter::backoff|jitter",
"Limit attempts and use an overall deadline::limit|max|deadline",
"Retry budgets and circuit breakers to avoid retry storms::budget|circuit|storm|amplif"],
"Retries are safe only for idempotent operations and transient failures. I back off exponentially with jitter so clients do not retry in step, cap the attempts and respect an overall deadline. Across layers, retry budgets and circuit breakers stop a small outage turning into a retry storm that keeps the service down.",
"Three layers each retry three times. What happens at the bottom layer?")]),

T("ratelimiter",3,"Design a rate limiter",[
Q("Design a distributed rate limiter for an API.",[
"Algorithm: token bucket or sliding window, with reasons::token bucket|sliding window|leaky",
"Shared counters in Redis with atomic operations (Lua)::redis|atomic|lua",
"Keys per user, API key or IP, with configurable limits::per user|api key|ip|tenant",
"Return 429 with Retry-After; decide fail-open or fail-closed::429|retry-after|fail open|fail-open|fail closed"],
"I would use a token bucket because it allows short bursts while holding an average rate. Counters live in Redis and are updated atomically with a script, keyed by user or API key, with limits from configuration. Rejected calls get a 429 with Retry-After. If Redis is unavailable I must choose between failing open and failing closed.",
"How do you reduce the latency that the Redis call adds to every request?"),
Q("Compare fixed window, sliding window and token bucket rate limiting.",[
"Fixed window: simple, but allows double the rate at window edges::fixed|edge|boundary|double",
"Sliding window log: accurate, but memory heavy::log|accurate|memory",
"Sliding window counter: a cheap approximation::counter|approximat",
"Token bucket: allows bursts, smooth average; leaky bucket smooths output::token bucket|burst|leaky"],
"A fixed window counter is simplest but lets a client send twice the limit across a window boundary. A sliding log is exact but stores every request timestamp. The sliding window counter approximates it cheaply. A token bucket permits bursts up to the bucket size while enforcing an average rate, which fits most APIs.",
"Which would you pick for a login endpoint, and why?")]),

T("urlshort",3,"Design a URL shortener",[
Q("Design a URL shortening service.",[
"API: create a short URL and redirect; reads far outnumber writes::redirect|read-heavy|read heavy|api",
"ID generation: base62 of a counter or hash, with collision handling::base62|counter|hash|collision",
"Key-value storage, cache hot links, CDN or edge redirects::key-value|cache|cdn",
"Extras: expiry, custom aliases, analytics done asynchronously, abuse prevention::expir|alias|analytic|abuse"],
"Two operations matter: create and redirect, and redirects dominate. I generate IDs from a distributed counter encoded in base62, which avoids collisions. Mappings sit in a key-value store with a cache in front for hot links. Click analytics go through a queue so redirects stay fast. I would add expiry, custom aliases and abuse checks.",
"How do you generate unique IDs across many servers without coordination on every request?"),
Q("Should the redirect be a 301 or a 302, and how do you scale reads?",[
"301 is cached by browsers: less load, but analytics are lost::301|permanent",
"302 hits the server every time: accurate counts::302|temporary",
"Cache in memory and Redis; replicate the store::cache|redis|replica",
"Serve from several regions; rate limit and block malicious links::region|rate limit|malicious|geo"],
"A 301 is permanent, so browsers cache it and stop calling us, which cuts load but loses click data. A 302 keeps every click visible. I would use 302 when analytics matter. Reads scale with a cache in front of a replicated key-value store, served from several regions, with rate limiting against abuse.",
"A single short link goes viral. What breaks first?")]),

T("feed",3,"Design a news feed",[
Q("Design the home feed for a social network.",[
"Fan-out on write: precompute feeds, fast reads, costly for big accounts::fan-out on write|fanout on write|push|precompute",
"Fan-out on read: build at request time, slow reads::fan-out on read|fanout on read|pull",
"Hybrid: push for normal users, pull for celebrities::hybrid|celebrit",
"Feed cache, pagination by cursor, ranking service::cache|cursor|pagina|rank"],
"The core decision is when to build the feed. Fan-out on write pushes each post into followers' cached feeds, giving fast reads but heavy writes for accounts with millions of followers. Fan-out on read assembles at request time. I would combine them: push for ordinary users, pull for very large accounts, then rank and paginate by cursor.",
"A user with 50 million followers posts. Walk me through what happens."),
Q("Design a notification system that sends push, SMS and email.",[
"Event intake API, then queues per channel with workers::queue|worker|channel",
"User preferences, rate limits and deduplication::preference|dedup|rate limit",
"Retries with backoff, dead-letter queue, provider failover::retry|dead|failover|provider",
"Templates, delivery tracking and priority lanes::template|track|priorit"],
"Services publish notification events to an intake API. The system applies user preferences, deduplication and rate limits, then routes to a queue per channel where workers call the providers. Failures retry with backoff and fall over to a second provider, with a dead-letter queue for the rest. Urgent messages such as one-time passwords get a priority lane.",
"How do you make sure a user does not get the same notification twice?")]),
T("concurrency",1,"Concurrency and race conditions",[
Q("Two requests update the same account balance at the same time. What can go wrong, and how do you prevent it?",[
"Lost update: both read the old value and one write overwrites the other::lost update|overwrite|read the old|both read",
"Atomic database operations or transactions with proper isolation::atomic|transaction|isolation",
"Pessimistic locking: SELECT FOR UPDATE on the row::pessimistic|for update|row lock",
"Optimistic locking: version column, retry on conflict::optimistic|version|compare-and-swap|cas"],
"This is a lost update: both requests read the same balance and the second write wipes out the first. Simple cases use an atomic statement such as update balance = balance - amount with a check. Otherwise I lock the row inside a transaction, or use optimistic locking with a version column and retry on conflict. I choose by how often conflicts occur.",
"When would you choose optimistic over pessimistic locking?"),
Q("How do you handle race conditions across several service instances?",[
"In-process locks do not work across instances::in-process|across instances|single process|mutex",
"Push the guarantee to the database: unique constraints, conditional writes::unique|constraint|conditional",
"Distributed locks (Redis, ZooKeeper) with expiry and fencing tokens::distributed lock|redis|fencing|expir|ttl",
"Or avoid sharing: partitioned queues, single writer per key, idempotent operations::queue|partition|single writer|idempot"],
"A mutex in one process means nothing once there are several instances. I first let the database enforce correctness through unique constraints and conditional writes. Where a lock is truly needed, a distributed lock with an expiry and a fencing token guards against a paused holder. Often the cleaner design is one writer per key through a partitioned queue.",
"What goes wrong with a Redis lock when the holder pauses for a long garbage collection?")]),

T("payments",3,"Design a payment system",[
Q("Design a payment processing service that never charges a customer twice.",[
"Idempotency key per payment attempt, stored with a unique constraint::idempotency|idempot|unique",
"State machine for each payment: created, pending, succeeded, failed::state machine|state|pending",
"Ledger with immutable, double-entry records::ledger|double-entry|immutable|append",
"Handle provider timeouts: query status, reconcile, webhooks processed idempotently::reconcil|webhook|timeout|status"],
"Every payment attempt carries an idempotency key enforced by a unique constraint, so a retry returns the first result. Each payment moves through an explicit state machine, and money movement is recorded in an immutable double-entry ledger. A timeout from the provider is treated as unknown: I query its status, process webhooks idempotently and reconcile daily against provider reports.",
"The provider charged the card but your service crashed before saving the result. What happens next?"),
Q("How do you keep a payment consistent across the order, payment and inventory services?",[
"No distributed transaction; use a saga with compensating actions::saga|compensat",
"Outbox pattern so events are published reliably with the database write::outbox",
"Idempotent consumers and at-least-once delivery::idempot|at-least-once|at least once",
"Reconciliation jobs and alerts for stuck or mismatched states::reconcil|stuck|alert|mismatch"],
"I use a saga: reserve inventory, take payment, confirm the order, with a compensating step for each, such as a refund or release. Each service writes its state change and the outgoing event in one transaction through an outbox. Consumers are idempotent because events can repeat. A reconciliation job finds payments stuck in an intermediate state.",
"Payment succeeded but the inventory reservation expired. What does the customer see?")])
]);
