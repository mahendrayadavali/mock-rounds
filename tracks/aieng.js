TRACK("aieng","AI engineering",["Retrieval","Prompts and outputs","Agents","Quality and models"],[
T("chunk",0,"Chunking and embeddings",[
Q("How do you choose a chunking strategy for a RAG system?",[
"Chunk by document structure (headings, paragraphs), not blind fixed size::structure|heading|paragraph|semantic",
"Size is a trade-off: small chunks retrieve precisely, large ones keep context::size|small|large|precis",
"Overlap, or attach parent and title context to each chunk::overlap|parent|title|context",
"Tune with retrieval evals on real queries, per document type::eval|test|measure|document type"],
"I start from the document's own structure, splitting on headings and paragraphs, because meaning follows structure. Chunk size trades retrieval precision against context, so I keep chunks small and attach the title or parent section, or use some overlap. Tables and code need their own handling. I pick final settings by measuring retrieval quality on real questions.",
"How would you handle tables and scanned PDFs?"),
Q("What is an embedding, and how do you choose an embedding model?",[
"A vector that places similar meaning close together::vector|similar|meaning|semantic",
"Choose by retrieval quality on your own data, not only public benchmarks::your own data|own data|benchmark|domain",
"Consider dimensions, cost, latency, languages and maximum input length::dimension|cost|latency|language|length",
"Changing the model means re-embedding everything; version the index::re-embed|reindex|re-index|version"],
"An embedding turns text into a vector so that texts with similar meaning are close together. I shortlist models from benchmarks but decide by testing retrieval on our own queries and documents. Cost, latency, vector size, language coverage and input limits all matter. Because switching models requires re-embedding the corpus, I version the index.",
"When is keyword search better than embeddings?")]),

T("search",0,"Vector and hybrid search",[
Q("How does vector search work at scale, and what are its limits?",[
"Approximate nearest neighbor indexes such as HNSW or IVF::hnsw|ivf|approximate|ann",
"Trade recall against latency and memory through index parameters::recall|latency|memory",
"Metadata filtering for tenant and permissions::filter|metadata|permission|tenant",
"Weak on exact terms, IDs and rare words::exact|keyword|id|rare"],
"At scale you cannot compare a query with every vector, so indexes such as HNSW find approximate neighbors quickly, trading some recall for speed and memory. Real systems also filter by metadata, for example tenant and access rights. Vector search is weak on exact identifiers, codes and rare terms, which is why I rarely use it alone.",
"Would you use a dedicated vector database or pgvector, and why?"),
Q("What is hybrid search, and why add a reranker?",[
"Combine keyword search (BM25) with vector search::bm25|keyword|combine|hybrid",
"Merge the results, for example with reciprocal rank fusion::fusion|rrf|merge",
"A cross-encoder reranker scores query and passage together for precision::rerank|cross-encoder|cross encoder",
"Retrieve broadly, rerank to a few; costs latency::latency|top|broad|few"],
"Hybrid search runs keyword and vector retrieval together and merges the lists, so exact terms and meaning are both covered. I retrieve a broad set, then a reranker scores each passage against the query and keeps the best few. That usually improves answer quality more than changing the generator, at the cost of some latency.",
"How do you decide how many chunks to pass to the model?")]),

T("ragfail",0,"RAG failure modes",[
Q("Your RAG system gives wrong answers. How do you find out why?",[
"Separate retrieval failure from generation failure::retrieval|generation|separate",
"Check whether the right chunk was retrieved (recall at k)::recall|right chunk|retrieved",
"If retrieved but ignored: prompt, context order, too much noise::ignored|prompt|order|noise",
"Also check ingestion: parsing, stale or missing documents; use traces::ingest|pars|stale|missing|trace"],
"I split the problem first. For failed questions I check whether the right passage was retrieved. If not, the issue is in ingestion, chunking or search. If it was retrieved and the answer is still wrong, the issue is in generation: the prompt, too much noisy context or conflicting passages. Traces of each step make this quick.",
"The right document exists but is never retrieved. What do you try?"),
Q("How do you reduce hallucination in a RAG application?",[
"Instruct the model to answer only from the context and to say when it does not know::only from|do not know|don't know|abstain",
"Improve retrieval quality; poor context causes invention::retrieval|context quality",
"Require citations and verify them::citation|cite|verify|source",
"Measure groundedness with evals; route low-confidence cases to a fallback::grounded|faithful|eval|fallback"],
"Most hallucination in RAG starts with poor retrieval, so I fix that first. The prompt tells the model to use only the supplied context and to say when the answer is not there. Answers carry citations that can be checked. I measure groundedness on a test set and send low-confidence cases to a fallback such as a human.",
"How do you check automatically that a citation supports the claim?")]),

T("prompt",1,"Prompt design",[
Q("What makes a production prompt reliable?",[
"Clear role, task, context and constraints; specific over clever::clear|specific|task|constraint",
"Examples (few-shot) for format and edge cases::example|few-shot|few shot",
"Structure: delimiters or tags separating instructions from data::delimiter|tag|separat|structure",
"Tested against an eval set and versioned; iterate on failures::eval|test|version|iterat"],
"A reliable prompt states the task, the context and the constraints plainly, as you would brief a capable new colleague. Examples show the expected format and tricky cases. Instructions are kept apart from user data with clear delimiters. Then I treat it as code: versioned, tested against an evaluation set, and revised from real failures.",
"A prompt works in testing but fails on real user inputs. Why?"),
Q("When do you break one prompt into a chain of several calls?",[
"When one task mixes distinct steps: extract, reason, format::step|distinct|extract|stage",
"Each step is easier to test, debug and assign to a suitable model::test|debug|model",
"Costs: more latency, more tokens, error propagation::latency|token|cost|propagat",
"Parallelize independent steps; keep it single when it works::parallel|single|simple"],
"I split a prompt when it asks for several different kinds of work and quality suffers. Separate steps can be tested and debugged individually, and simple steps can run on a cheaper model. The costs are latency, tokens and errors carried forward. Independent steps run in parallel, and if one prompt already works I leave it alone.",
"How do you stop an error in step one from corrupting later steps?")]),

T("struct",1,"Structured output and tool calling",[
Q("How do you get reliable structured output from an LLM?",[
"Use the provider's structured output or JSON schema mode::schema|structured output|json mode",
"Validate every response in code (for example with pydantic)::valid|pydantic",
"On failure, retry with the error or repair::retry|repair",
"Keep schemas simple, with clear field descriptions::simple|description|flat"],
"I use the model's structured output feature with a JSON schema where it exists, and still validate every response in code. When validation fails, I retry once with the error message. Simple schemas with clear field descriptions work better than deeply nested ones, and optional fields let the model express missing information without inventing it.",
"The model returns valid JSON with wrong values. How do you catch that?"),
Q("How does tool calling work, and what makes it go wrong?",[
"The model emits a tool name and arguments; your code executes and returns the result::your code|execut|arguments|returns",
"Tool descriptions and parameter schemas drive correct use::description|schema|parameter",
"Failures: wrong tool, invented arguments, too many similar tools::wrong tool|invent|hallucinat|too many",
"Validate arguments, return clear errors, limit the tool set::valid|error|limit|fewer"],
"The model does not run anything. It outputs a tool name and arguments, the application executes the call and returns the result, and the model continues. Quality depends on tool names, descriptions and schemas. Problems are choosing the wrong tool, invented arguments and confusion among similar tools. I validate arguments, return actionable errors and keep the tool list short.",
"You have 80 tools. How do you keep selection accurate?")]),

T("agentpat",2,"Agent design",[
Q("When do you need an agent instead of a fixed workflow?",[
"Workflow: steps are known in advance; predictable and cheap::workflow|known|predictab|fixed",
"Agent: the path depends on what it finds; open-ended tasks::open-ended|dynamic|depends|path",
"Agents cost more, are slower and harder to test::cost|slow|test",
"Start with the simplest design that works; add autonomy only where needed::simple|start|only where"],
"If I can draw the steps beforehand, I build a workflow: fixed code calling the model at certain points. It is cheaper and testable. An agent, where the model decides the next step in a loop, earns its place only when the path depends on what is discovered along the way. I start simple and add autonomy where it pays off.",
"Give an example of a task that looked like it needed an agent but did not."),
Q("Describe the common agent patterns and their trade-offs.",[
"Single agent loop with tools (reason, act, observe)::loop|react|observe|single",
"Planner and executor: plan first, then carry out::plan",
"Orchestrator with sub-agents for specialization or parallel work::orchestrat|sub-agent|subagent|multi",
"Evaluator or reflection loop to check and improve output::evaluat|reflect|critic|review"],
"The base pattern is one agent in a loop: decide, call a tool, read the result. A planner and executor split adds structure for long tasks. An orchestrator delegates to sub-agents with their own context, useful for parallel or specialized work. An evaluator loop reviews output before it is accepted. Each layer adds cost and coordination risk.",
"What goes wrong when sub-agents hand work to each other?")]),

T("agentmem",2,"Agent state and memory",[
Q("How do you manage context for an agent on a long task?",[
"The context window fills up; quality drops as it grows::fill|window|degrad|limit",
"Compact: summarize old steps, keep decisions and open items::summar|compact",
"Store state outside the context: files, notes, a database::external|file|note|database|store",
"Retrieve on demand; isolate sub-tasks in sub-agents::retriev|sub-agent|subagent|isolat"],
"A long task overflows the context window, and quality falls before the limit. I keep the context lean: old tool output is summarized, decisions and open items are kept, and bulky results go to files or a store the agent can read back. Sub-tasks with heavy reading run in sub-agents that return only a summary.",
"What must never be lost when you summarize an agent's history?"),
Q("How would you give an assistant memory across sessions?",[
"Decide what is worth keeping: preferences, facts, decisions, not everything::preference|decision|what to|selective",
"Storage: structured profile plus retrievable notes::profile|structured|vector|notes",
"Retrieve only what is relevant to the current request::relevant|retriev",
"User control and privacy: view, correct, delete; handle stale memories::privacy|delete|control|stale|correct"],
"Memory is a product decision before a technical one. I keep durable things such as preferences, key facts and decisions in a small structured profile, with longer notes stored for retrieval. Only what is relevant to the current request is loaded. Users can see, correct and delete what is stored, and old entries are updated.",
"How do you stop a wrong memory from corrupting future sessions?")]),

T("evals",3,"Evaluation",[
Q("How do you evaluate an LLM application?",[
"Define success criteria and build a dataset from real cases::criteria|dataset|real",
"Code-based checks where possible; LLM judges with rubrics for the rest::judge|rubric|code|assert",
"Human review to calibrate the judges::human|calibrat",
"Offline evals before release plus online monitoring and feedback::offline|online|monitor|feedback"],
"I begin by writing down what good means for the use case and collecting real examples, including hard ones. Anything checkable by code is checked by code. Subjective qualities use an LLM judge with a rubric, calibrated against human ratings. The suite runs before each release, and in production I sample outputs and collect user feedback.",
"Your eval score went up but users are less happy. What happened?"),
Q("How do you evaluate an agent, as opposed to a single response?",[
"Judge the outcome: was the task completed correctly::outcome|task complet|success|end state",
"Also the trajectory: right tools, sensible steps, no harmful actions::trajector|tool|step",
"Cost, time and number of steps per task::cost|time|steps",
"Run in a sandbox with repeatable scenarios, several trials each::sandbox|scenario|repeat|trial"],
"For an agent the main question is whether the task was done, so I check the end state in a sandbox. I also review the path: correct tools, no unsafe actions and no wasted loops. Cost, time and step count are tracked per task. Because runs vary, each scenario is repeated and I look at success rates.",
"How do you build realistic test scenarios without touching production?")]),

T("models",3,"Model choice and fine-tuning",[
Q("How do you choose which model to use for a feature?",[
"Start with a strong model to prove it works, then optimize::start|strong|then|prove",
"Compare candidates on your own eval set::eval|own",
"Balance quality, latency, cost and context size::latency|cost|context",
"Also privacy, deployment and vendor constraints; keep it swappable::privacy|vendor|swap|abstraction|deploy"],
"I prove the feature with the most capable model first, so that failures are about design and not model limits. Then I test smaller or cheaper models on the same evaluation set and pick the cheapest that meets the quality bar and latency target. Data and deployment constraints narrow the list, and the code keeps models swappable.",
"A new model is released next month. How do you decide whether to switch?"),
Q("When is fine-tuning worth it?",[
"After prompting, examples and RAG have been tried::after|prompt|rag|first",
"For consistent style, format or a narrow task; or a small model at lower cost::style|format|narrow|small model|cost",
"Needs quality training data and evals::data|eval",
"Ongoing cost: retraining for new base models, hosting; not for changing facts::retrain|maintain|hosting|facts"],
"Fine-tuning comes late. I first try better prompts, examples and retrieval. It pays off when I need consistent behavior or format that prompting cannot hold, or when a small tuned model can replace a large one at volume. It needs good training data and evaluations, and it adds maintenance. It is a poor way to add changing facts.",
"What is LoRA, and why is it popular?")]),

T("safety",3,"Guardrails",[
Q("What guardrails do you put around an LLM feature?",[
"Input checks: prompt injection, off-topic, sensitive data::input|injection|pii|sensitive",
"Output checks: harmful content, leaks, format, grounding::output|harmful|leak|grounding",
"Limits on actions: least privilege, human confirmation::least privilege|confirm|human|permission",
"Monitoring, red-teaming and a way to turn the feature off::monitor|red-team|red team|kill|off"],
"I layer controls. Inputs are screened for injection attempts and sensitive data. Outputs are checked for harmful content, leaked data and format before they reach users. Whatever the model can do is limited by least-privilege tools and confirmation for risky actions. Monitoring and red-team testing show what gets through, and a switch can disable the feature.",
"Guardrail checks add 800 ms. How do you reduce the impact?"),
Q("How do you handle personal data in LLM applications?",[
"Minimize: send only what the task needs::minimi|only what",
"Redact or pseudonymize before the model call where possible::redact|pseudonym|mask|token",
"Know vendor terms: retention, training use, region::retention|training|region|vendor",
"Protect logs and traces; honor deletion requests::log|trace|delet|access"],
"I send the model the least data the task needs, and redact or pseudonymize identifiers when the task allows. I check the provider's retention, training-use and data-location terms. Logged prompts and traces often become the real exposure, so they are redacted and access-controlled, and deletion requests cover caches, indexes and logs.",
"A user asks you to delete their data. Where could it still be hiding?")]),
T("metrics",3,"LLM evaluation metrics",[
Q("Explain BLEU, ROUGE, BERTScore, F1 and faithfulness. When is each useful?",[
"BLEU: n-gram precision against references, built for translation::bleu|precision|translation",
"ROUGE: n-gram recall or overlap, built for summarization::rouge|recall|summar",
"BERTScore: embedding similarity, so it tolerates paraphrase::bertscore|embedding|paraphras|semantic",
"F1 for classification or extraction; faithfulness checks claims against the source::f1|faithful|grounded|claim"],
"BLEU measures n-gram precision against reference texts and comes from translation. ROUGE measures overlap with a recall focus and comes from summarization. BERTScore compares embeddings, so paraphrases score well. F1 balances precision and recall for classification and extraction. Faithfulness asks whether each claim in the answer is supported by the source, which matters most for RAG.",
"Why are BLEU and ROUGE weak for judging chatbot answers?"),
Q("How do you measure hallucination and accuracy for a RAG system in practice?",[
"Faithfulness or groundedness: share of claims supported by retrieved context::faithful|grounded|supported",
"Answer correctness against a labeled golden set::correct|golden|label|ground truth",
"Retrieval metrics separately: recall at k, precision, MRR or nDCG::recall|precision|mrr|ndcg",
"LLM judge calibrated with human review; track over time in CI and production::judge|human|calibrat|ci|production"],
"I measure the two stages separately. For retrieval: recall at k and a ranking metric such as MRR. For generation: faithfulness, the share of claims supported by the retrieved context, and correctness against a golden set of answers. An LLM judge does the scoring at scale, calibrated against human review, and the scores are tracked in CI and on sampled production traffic.",
"Faithfulness is high but users say answers are wrong. How is that possible?")]),

T("ragopt",0,"Optimizing RAG pipelines",[
Q("Your RAG pipeline works but is slow and mediocre. How do you optimize it?",[
"Measure each stage first: retrieval quality, latency and cost per step::measure|stage|latency|trace",
"Retrieval quality: better chunking, hybrid search, reranking, query rewriting::chunk|hybrid|rerank|rewrit",
"Tune top-k and context size: enough to answer, not so much it adds noise::top-k|top k|context size|noise",
"Speed and cost: caching, smaller models for sub-steps, parallel calls, streaming::cach|smaller|parallel|stream"],
"I trace each stage to see where quality and time are lost. Quality usually improves most through retrieval: structure-aware chunking, hybrid search, a reranker and query rewriting. Then I tune how many chunks reach the model. For speed and cost I cache embeddings and frequent answers, use small models for rewriting, run steps in parallel and stream the response.",
"How do you choose the value of k?"),
Q("What is query rewriting, and when does it help retrieval?",[
"User queries are short, vague or depend on chat history::vague|short|history|follow-up",
"Rewrite into a standalone, specific query using the conversation::standalone|rewrit|specific",
"Variants: multi-query expansion, decomposition, hypothetical answer (HyDE)::multi-query|expan|decompos|hyde",
"Costs an extra model call; verify the gain with retrieval evals::extra|latency|cost|eval"],
"Users write short or context-dependent questions, such as a follow-up that only makes sense with the chat history. Rewriting turns it into a standalone, specific query before search. Variants generate several phrasings, split a complex question into parts, or search with a hypothetical answer. Each adds a model call, so I keep it only where evaluations show better retrieval.",
"A rewritten query drifts from what the user meant. How do you guard against that?")]),

T("ranking",0,"Ranking and scoring",[
Q("How are search results scored and ranked in a retrieval system?",[
"Lexical scoring: BM25 uses term frequency, rarity and length normalization::bm25|term frequency|tf|idf",
"Vector scoring: cosine similarity or dot product between embeddings::cosine|dot product|similarity",
"Fusion of lists, for example reciprocal rank fusion::fusion|rrf|reciprocal",
"Second-stage reranking with a cross-encoder or learned model plus business signals::rerank|cross-encoder|learn|recency|signal"],
"Ranking usually has stages. Keyword retrieval scores with BM25, which rewards rare query terms appearing often in a short document. Vector retrieval scores by cosine similarity of embeddings. The two lists are merged, commonly by reciprocal rank fusion. A second stage reranks the top candidates with a stronger model and may add signals such as recency or authority.",
"Why can you not simply add a BM25 score to a cosine score?"),
Q("How do you evaluate ranking quality?",[
"Recall at k: is the relevant item in the top k::recall",
"Precision at k: how many of the top k are relevant::precision",
"MRR: how high the first relevant result appears::mrr|reciprocal rank",
"nDCG: graded relevance with position discount; needs labeled judgments::ndcg|graded|label|judgment"],
"I choose metrics by what the consumer needs. Recall at k tells me whether the right passage reached the model at all. Precision at k shows how much noise came with it. MRR rewards putting the first relevant result near the top, and nDCG handles graded relevance with a position discount. All of them need labeled query and document pairs.",
"Where do you get relevance labels for a new system?")]),
T("ragbasics",0,"RAG fundamentals",[
Q("What is RAG, and why do we need an LLM if the vector database already holds the relevant documents?",[
"RAG retrieves relevant passages and gives them to the model as context::retriev|context|passage",
"The vector database only finds text; it does not answer the question::only finds|search|does not answer|return chunks",
"The LLM reads, combines and reasons over passages and writes a direct answer::synthes|combin|reason|answer",
"Benefits: fresh and private knowledge, citations, fewer hallucinations::fresh|private|citation|hallucinat"],
"RAG retrieves passages relevant to a question and supplies them to the model as context. The vector database is a search engine: it returns chunks that look similar to the query, which the user would still have to read. The LLM turns those chunks into a direct answer, combining several sources and adapting to the exact question. Retrieval supplies knowledge and the model supplies language and reasoning.",
"When is plain search without an LLM the better product?"),
Q("Walk through the stages of a RAG pipeline, from a document to an answer.",[
"Ingest: parse, chunk, embed and index documents with metadata::ingest|chunk|embed|index",
"Query: embed the question and retrieve the top k, often hybrid with reranking::top k|top-k|retriev|rerank|hybrid",
"Prompt: combine instructions, retrieved context and the question::prompt|instruction|context",
"Generate with citations; evaluate and monitor each stage::citation|evaluat|monitor"],
"Offline, documents are parsed, split into chunks, embedded and stored in an index with metadata such as source and permissions. At query time the question is embedded, the top matching chunks are retrieved, often with keyword search and a reranker, and placed in a prompt with instructions. The model answers from that context with citations. Each stage is evaluated separately.",
"Which stage usually limits answer quality, and how do you find out?")]),

T("prompttech",1,"Prompting techniques",[
Q("Explain the main prompting techniques and when you use each.",[
"Zero-shot with clear instructions; few-shot with examples for format and edge cases::zero-shot|few-shot|example",
"Chain of thought or step-by-step reasoning for complex problems::chain of thought|step by step|step-by-step|reason",
"Role and context setting, with delimiters or tags around data::role|delimiter|tag|context",
"Prompt chaining, self-check or structured output for reliability::chain|self-check|structured|json"],
"Zero-shot is a clear instruction with no examples and is enough for simple tasks. Few-shot adds examples to fix format and show edge cases. Asking the model to reason step by step helps on multi-step problems. Giving a role and context, and wrapping data in tags, reduces confusion. For harder workflows I chain prompts or require structured output.",
"When can few-shot examples make results worse?"),
Q("An LLM feature gives mediocre answers. How do you improve response quality?",[
"Look at failures first and group them by cause::failure|group|cause|error analysis",
"Fix the prompt: clearer task, context, examples, output format::prompt|clear|example|format",
"Fix the inputs: better retrieval or missing context::retriev|context|input",
"Then model choice, chaining or fine-tuning; measure every change on an eval set::model|fine-tun|eval|measure"],
"I read a sample of bad outputs and group them by cause before changing anything. Most fixes are in the prompt: a clearer task, the missing context, a few examples and an explicit output format. If the model lacked information, I improve retrieval. Only then do I consider a stronger model, splitting the task or fine-tuning. Every change is checked against an evaluation set.",
"How do you know a prompt change did not break cases that used to work?")]),

T("genaiapp",3,"Enterprise GenAI application design",[
Q("How would you design an enterprise GenAI application using LangChain, embeddings and a vector database?",[
"Ingestion pipeline: loaders, chunking, embeddings, vector store with metadata and access control::loader|chunk|embed|vector|metadata|access",
"Query chain: retriever, prompt template, LLM, output parser; memory for conversations::retriever|prompt template|chain|parser|memory",
"Enterprise needs: authentication, permission-filtered retrieval, PII handling, audit logs::auth|permission|pii|audit",
"Production needs: evaluation, tracing, caching, fallbacks, cost control::eval|trac|cach|fallback|cost"],
"I split it into ingestion and query. Ingestion loads documents, chunks them, creates embeddings and stores them in a vector database with source and permission metadata. The query path is a chain: a retriever filtered by the user's permissions, a prompt template, the LLM and an output parser, with conversation memory. Around that sit authentication, PII controls, audit logs, tracing, evaluation and cost limits.",
"What are the drawbacks of building on a framework such as LangChain?"),
Q("How do you take a GenAI proof of concept to production in an enterprise?",[
"Define success metrics and build an evaluation set from real cases::metric|eval|real",
"Harden: error handling, timeouts, rate limits, monitoring, security review::error|timeout|rate limit|monitor|security",
"Governance: data classification, model approval, human oversight::governance|classif|approv|human",
"Roll out gradually with feedback loops and cost tracking::gradual|pilot|feedback|cost"],
"A proof of concept shows it can work once. Production needs it to work reliably and safely. I define success metrics and an evaluation set from real cases, add error handling, timeouts, monitoring and a security review, and pass data and model governance. Rollout is gradual, starting with a pilot group, with user feedback and cost tracked from the first day.",
"The demo impressed leadership but accuracy on real data is 70 percent. What do you tell them?")]),

T("mldeploy",3,"Deploying models on Docker and Kubernetes",[
Q("How do you containerize an ML application and deploy it on Kubernetes?",[
"Dockerfile: slim base, pinned dependencies, model baked in or pulled at start::dockerfile|slim|pin|model",
"Serve through an API (FastAPI or a model server) with health and readiness endpoints::fastapi|api|health|readiness|model server",
"Deployment with resource requests and limits, GPU node selection if needed::deployment|request|limit|gpu",
"Service and ingress, config and secrets, rolling updates::service|ingress|configmap|secret|rolling"],
"I package the inference code behind an API such as FastAPI or a model server, in an image with pinned dependencies. Large models are pulled from storage at startup. On Kubernetes it runs as a Deployment with resource requests and limits, GPU node selectors where needed, and a readiness probe that passes only after the model has loaded. A Service and ingress expose it.",
"The model takes three minutes to load. How does that change your probes and rollout?"),
Q("How do you scale inference pods?",[
"Horizontal Pod Autoscaler on a meaningful metric: requests, queue depth, GPU utilization::hpa|autoscal|queue|gpu util|requests",
"CPU percentage is a poor signal for GPU inference; use custom metrics or KEDA::custom metric|keda|cpu",
"Node autoscaling for capacity; plan for slow GPU node startup::node|karpenter|cluster autoscaler|startup",
"Efficiency: batching, right-sizing, warm replicas, scale to zero for rare models::batch|right-siz|warm|scale to zero"],
"Inference pods scale horizontally, but on the right signal. For GPU serving, CPU utilization says little, so I scale on requests in flight, queue depth or GPU utilization through custom metrics or KEDA. The cluster must add nodes too, and GPU nodes start slowly, so I keep warm replicas for latency-sensitive models. Request batching raises throughput per pod.",
"How do you handle a traffic spike that arrives faster than new GPU nodes can start?")]),

T("project",3,"Your project deep dive",[
Q("Explain your most recent AI or GenAI project, including the architecture and your own contribution.",[
"Business problem and why it mattered, in one or two sentences::problem|business|why",
"Architecture end to end: data, model, serving, integration::architecture|data|model|serving",
"Your individual contribution and key decisions (say I, not we)::i |my |decision|contribut",
"Result with a number, plus challenges and what you would change::result|challenge|metric|learn"],
"Structure it in four parts. Start with the business problem. Describe the architecture end to end in a few sentences. Then be specific about what you did yourself and the two or three decisions you made, with the trade-offs. Finish with a measured result, the hardest challenge and what you would do differently. Claim only what you built, because every statement invites a follow-up.",
"What was the hardest technical trade-off in that project?"),
Q("An interviewer drills into a part of your project that a teammate built. How do you answer?",[
"Be honest about what you did and did not build::honest|did not|teammate",
"Explain what you understand of it and how it connected to your part::understand|connect|interface",
"Reason aloud about how you would approach it::reason|approach|would",
"Never bluff; bring the discussion back to your own contribution::bluff|own contribution|redirect"],
"I say plainly that a teammate owned that part, then explain what I know about how it worked and how it connected to mine. If asked to go deeper, I reason about how I would design it and say that I am reasoning, not recalling. Bluffing is easy to spot and costs more than the gap. Then I offer more depth on what I built.",
"Your resume lists a tool you only used briefly. How do you handle questions on it?")])
]);
