TRACK("python","Python",["Language core","Functions and classes","Concurrency","Production Python"],[
T("mutable",0,"Mutability and references",[
Q("Explain mutable versus immutable objects, and how arguments are passed in Python.",[
"Names are references to objects; assignment binds, it does not copy::reference|bind|name",
"Immutable: int, str, tuple, frozenset. Mutable: list, dict, set::immutable|tuple|str|list|dict",
"Arguments are passed by object reference (call by sharing)::object reference|sharing|by reference",
"Mutating inside a function affects the caller; rebinding does not::rebind|mutat|caller"],
"Variables are names bound to objects. Passing an argument passes a reference to the same object. If the function mutates a list or dict, the caller sees it. If it rebinds the name, the caller does not. Immutable types such as int, str and tuple cannot be changed in place, so operations create new objects.",
"Is a tuple that contains a list immutable? Is it hashable?"),
Q("What is wrong with def add(item, items=[]), and how do you fix it?",[
"Default values are evaluated once, at function definition::once|definition",
"The same list is shared across calls, so items accumulate::shared|accumul|same list",
"Fix: default None, create a new list inside::none",
"Shallow versus deep copy when you need independent data::copy|deepcopy|shallow"],
"The default list is created once when the function is defined, so every call without the argument shares and grows the same list. The fix is a None default and creating a fresh list inside the function. The same idea, shared references, explains why a shallow copy still shares nested objects and deepcopy does not.",
"Where else does this shared-state bug show up, for example in class attributes?")]),

T("scope",0,"Scope and closures",[
Q("How does Python resolve a variable name?",[
"LEGB order: local, enclosing, global, built-in::legb|local|enclosing|global|built",
"Assignment inside a function makes the name local to it::assign|local",
"global and nonlocal declare the intent to rebind outer names::nonlocal|global",
"UnboundLocalError when a local is read before assignment::unboundlocal"],
"Python looks in the local scope, then enclosing functions, then module globals, then built-ins. Assigning to a name anywhere in a function makes it local for the whole function, which is why reading it earlier raises UnboundLocalError. The global and nonlocal statements say that an assignment should rebind an outer name.",
"Why are module-level globals a problem in a multi-threaded service?"),
Q("What is a closure, and what is the late-binding trap with lambdas in a loop?",[
"A closure is a function that remembers variables from its enclosing scope::closure|enclosing|remember|captur",
"Variables are looked up when the function runs, not when it is defined::late binding|late|when called|run",
"All lambdas in the loop see the final loop value::final|last|same value",
"Fix with a default argument or functools.partial::default argument|partial|factory"],
"A closure is an inner function that keeps access to variables of the scope where it was created. It captures the variable, not its value, and reads it when called. So lambdas built in a loop all see the last value. Binding the value with a default argument or functools.partial fixes it.",
"Give a practical use of closures in real code.")]),

T("memory",0,"Memory management",[
Q("How does Python manage memory?",[
"Reference counting frees most objects immediately::reference count|refcount",
"A cyclic garbage collector handles reference cycles::cycl|garbage",
"Generational collection: young objects are checked more often::generation",
"Private heap with pooled small-object allocation; memory may not return to the OS::heap|pool|pymalloc|arena"],
"CPython counts references to each object and frees it when the count reaches zero. Reference cycles are found by a generational garbage collector. Objects live on a private heap, with small objects served from pools, which is why a process may not hand memory back to the operating system right after objects are freed.",
"When would you use weakref?"),
Q("A long-running Python service keeps growing in memory. How do you investigate?",[
"Confirm growth with metrics over time (RSS)::rss|metric|trend",
"tracemalloc snapshots to compare allocations::tracemalloc|snapshot",
"Usual causes: unbounded caches, globals, listeners, cycles with finalizers::cache|global|unbounded|listener",
"Tools such as objgraph or memray; C extensions can leak too::objgraph|memray|extension|native"],
"I first confirm the trend in resident memory. Then I take tracemalloc snapshots at intervals and compare which lines allocate the growth. Common causes are caches or dicts without bounds, module-level collections and lingering references in callbacks. If Python-level memory is flat, I suspect a native extension and use a tool such as memray.",
"How do you bound an in-process cache properly?")]),

T("dict",0,"Dicts, sets and hashing",[
Q("How do dictionaries work, and what can be a key?",[
"Hash table: average constant-time lookup, insert and delete::hash table|o(1)|constant",
"Keys must be hashable, which in practice means immutable::hashable|immutable",
"Equal objects must have equal hashes: __hash__ and __eq__::__hash__|__eq__|equal",
"Dicts preserve insertion order since Python 3.7::insertion order|order|3.7"],
"A dict is a hash table. It hashes the key to find a slot, giving constant time on average for lookup and insert. Keys must be hashable, and objects that compare equal must hash equally, so custom classes define __eq__ and __hash__ together. Since Python 3.7 dicts keep insertion order.",
"What happens when two keys have the same hash?"),
Q("When do you choose a list, a tuple, a set or a deque?",[
"List: ordered, mutable; membership test is linear::list|linear|o(n)",
"Tuple: immutable, hashable, fixed records::tuple|immutable|hashable",
"Set: unique items, fast membership and set algebra::set|membership|unique",
"Deque: fast appends and pops at both ends::deque|both ends|queue"],
"A list is the default ordered, changeable sequence, but checking membership scans it. A tuple is a fixed record that can be a dict key. A set gives fast membership tests and removes duplicates. A deque is right for queues because adding or removing at either end is constant time, unlike a list's front.",
"How would you find duplicates in a list of ten million strings?")]),

T("gen",1,"Iterators and generators",[
Q("What is a generator, and why use one?",[
"A function with yield that produces values lazily::yield|lazy",
"It implements the iterator protocol: __iter__ and __next__::__next__|__iter__|iterator protocol",
"Memory efficient for large or infinite streams::memory|large|stream",
"Single pass; state is suspended between values::single|once|suspend|exhaust"],
"A generator function uses yield to produce values one at a time, pausing between them. It is an iterator, so it works in for loops, but holds only the current state in memory. That makes it ideal for large files or streams and for pipelines of steps. It can be consumed only once.",
"How would you process a 50 GB log file in Python?"),
Q("List comprehension versus generator expression: what is the difference?",[
"A list comprehension builds the whole list in memory at once::whole|memory|eager",
"A generator expression yields items on demand::on demand|lazy",
"Use a generator when you only iterate once or feed sum, any, all::once|sum|any|all",
"Use a list when you need length, indexing or several passes::index|len|multiple|several"],
"A list comprehension creates the full list immediately, which is right when you need to index it, take its length or loop over it more than once. A generator expression produces items as they are requested, so memory stays flat. It is the better choice when feeding functions such as sum or any, or when the data is large.",
"What does itertools give you here?")]),

T("deco",1,"Decorators",[
Q("What is a decorator, and how would you write one that times a function?",[
"A callable that takes a function and returns a wrapped function::takes a function|wrap|returns",
"The wrapper accepts *args and **kwargs and calls the original::args|kwargs",
"functools.wraps preserves the name and docstring::wraps",
"The @ syntax is shorthand for func = decorator(func)::@|shorthand|syntax"],
"A decorator takes a function and returns another that adds behavior around it. For timing, the wrapper accepts any arguments, records the start, calls the original, logs the duration and returns the result. I apply functools.wraps so the wrapped function keeps its name and docstring. The @ line just means func = decorator(func).",
"How do you write a decorator that takes its own arguments?"),
Q("Where do decorators help in production code, and what are the pitfalls?",[
"Cross-cutting concerns: retries, caching, auth, logging, metrics::retry|cach|auth|log|metric",
"Standard library examples: lru_cache, property, dataclass::lru_cache|property|dataclass",
"Pitfalls: hidden behavior, harder debugging, order of stacking::hidden|order|debug",
"Async functions need an async-aware wrapper::async|await"],
"Decorators keep cross-cutting behavior such as retries, caching, authorization and metrics out of business logic. The standard library uses them widely, for example lru_cache and property. The risks are behavior hidden from the reader, surprises from stacking order, and wrappers that break async functions unless they await the call.",
"What goes wrong if you put lru_cache on an instance method?")]),

T("ctx",1,"Context managers and errors",[
Q("What does the with statement do, and how do you write your own context manager?",[
"Guarantees cleanup even when an exception occurs::cleanup|guarantee|exception|release",
"Protocol: __enter__ and __exit__::__enter__|__exit__",
"contextlib.contextmanager with yield and try/finally::contextmanager|contextlib|finally",
"Typical uses: files, locks, connections, transactions::file|lock|connection|transaction"],
"The with statement runs setup and guarantees teardown, even if the block raises. A class provides this through __enter__ and __exit__. The shorter way is a generator decorated with contextlib.contextmanager: code before yield is setup, and cleanup goes in a finally block. I use it for files, locks, connections and transactions.",
"How can __exit__ suppress an exception, and should it?"),
Q("What are your rules for exception handling in production Python?",[
"Catch specific exceptions; no bare except or blanket Exception::specific|bare|blanket",
"Do not swallow errors: log with context and re-raise or handle::swallow|log|re-raise|reraise",
"finally or context managers for cleanup; raise from to keep the cause::finally|raise from|cause",
"Custom exception types at boundaries; retries only for transient errors::custom|transient|retry|boundar"],
"I catch only what I can handle, and by specific type. Errors are never silently swallowed: they are logged with context and either handled or re-raised, using raise from to keep the original cause. Cleanup lives in finally or context managers. At service boundaries I map failures to custom exception types and retry only transient ones.",
"When is catching Exception acceptable?")]),

T("oop",1,"Classes and data models",[
Q("Explain instance, class and static methods, and when to use each.",[
"Instance methods take self and work on object state::self|instance",
"Class methods take cls; common as alternative constructors::cls|classmethod|constructor|factory",
"Static methods take neither; a namespaced helper::static",
"property exposes computed attributes with validation::property"],
"An instance method receives self and works with that object's state. A class method receives the class and is mostly used for alternative constructors such as from_json. A static method receives neither and is a plain function grouped with the class. I use property when an attribute needs computing or validating without changing how callers access it.",
"What is the difference between __init__ and __new__?"),
Q("What are dunder methods and dataclasses, and how does method resolution work with multiple inheritance?",[
"Dunder methods hook into language behavior: __repr__, __eq__, __len__::__repr__|__eq__|dunder|special method",
"dataclass generates __init__, __repr__, __eq__; frozen makes it immutable::dataclass|frozen",
"MRO uses C3 linearization; super() follows the MRO::mro|c3|super",
"Prefer composition; use Protocol or ABC for interfaces::composition|protocol|abc"],
"Dunder methods let objects take part in language features such as printing, equality and len. A dataclass writes the common ones for you, and frozen makes instances immutable and hashable. With multiple inheritance Python computes a method resolution order by C3 linearization, and super follows that order. I still favor composition and small interfaces.",
"When would you use __slots__?")]),

T("gil",2,"GIL and concurrency choices",[
Q("What is the GIL, and how does it affect your design?",[
"A lock that lets one thread run Python bytecode at a time in CPython::one thread|bytecode|lock",
"Threads do not speed up CPU-bound Python code::cpu-bound|cpu bound",
"Threads still help I/O-bound work because the GIL is released while waiting::i/o|io-bound|released|wait",
"For CPU work use multiprocessing or native code; note free-threaded builds::multiprocess|native|numpy|free-thread"],
"In CPython the global interpreter lock allows one thread at a time to execute Python bytecode. Threads therefore do not make CPU-heavy Python faster, though they work well for I/O because the lock is released while waiting. For CPU-bound work I use processes or libraries that run native code. Recent versions also offer an optional free-threaded build.",
"Does the GIL make your code thread-safe?"),
Q("Threading, multiprocessing or asyncio: how do you choose?",[
"asyncio: many concurrent I/O tasks on one thread, needs async libraries::asyncio|async|many connections",
"Threads: I/O-bound work with blocking libraries::thread|blocking",
"Processes: CPU-bound work, at the cost of memory and pickling::process|cpu|pickl",
"concurrent.futures executors give one simple interface::concurrent.futures|executor|pool"],
"I match the tool to the bottleneck. For thousands of network calls, asyncio is efficient if the libraries are async. For I/O with blocking libraries, a thread pool is simplest. For CPU-heavy work I use a process pool and accept the memory and serialization cost. concurrent.futures gives the same interface for threads and processes.",
"You must call 500 REST APIs as fast as possible. Which do you pick and why?")]),

T("asyncio",2,"asyncio",[
Q("How does asyncio work under the hood?",[
"An event loop runs coroutines on a single thread::event loop|single thread",
"await yields control to the loop while waiting on I/O::await|yield|suspend",
"Cooperative scheduling: tasks switch only at await points::cooperative|await point",
"Tasks and gather or TaskGroup run coroutines concurrently::gather|create_task|taskgroup|task"],
"asyncio runs an event loop on one thread. A coroutine runs until it awaits something, then hands control back to the loop, which runs another ready task. Scheduling is cooperative, so switches happen only at await points. Wrapping coroutines in tasks, or using gather or a TaskGroup, runs them concurrently.",
"What happens to the other tasks when one task in gather raises?"),
Q("What are the common mistakes in asyncio code?",[
"Blocking the loop with sync I/O, time.sleep or CPU work::block|time.sleep|sync",
"Offload blocking calls with to_thread or an executor::to_thread|executor",
"Forgetting to await, or losing references to tasks::forget|never awaited|reference",
"No timeouts, no concurrency limit, poor cancellation handling::timeout|semaphore|cancel|limit"],
"The worst mistake is blocking the event loop with a synchronous call, which freezes every task. Blocking work belongs in to_thread or an executor. Others are forgetting to await a coroutine, firing tasks without keeping a reference, and unbounded concurrency. I add timeouts, cap concurrency with a semaphore and handle cancellation cleanly.",
"How do you limit an async crawler to 20 concurrent requests?")]),

T("testing",3,"Testing",[
Q("How do you structure tests for a Python service?",[
"pytest with fixtures for setup and parametrize for cases::pytest|fixture|parametriz",
"Many fast unit tests, fewer integration and end-to-end tests::unit|integration|pyramid",
"Mock at boundaries only; prefer fakes or real dependencies in containers::mock|fake|boundar|container",
"Run in CI with coverage as a signal, not a target::ci|coverage"],
"I use pytest. Fixtures provide setup, and parametrized tests cover many cases compactly. Most tests are fast unit tests of logic, with a smaller set of integration tests against real dependencies in containers. I mock only at external boundaries, since heavy mocking tests the mocks. Everything runs in CI, and coverage is read as a signal.",
"How do you test code that calls an external API?"),
Q("What makes tests flaky, and how do you fix them?",[
"Time, randomness and ordering dependencies::time|random|order",
"Shared state between tests; isolate with fixtures::shared state|isolat|global",
"Real network or slow external services::network|external",
"Concurrency and timing: no sleeps, wait on conditions; quarantine and track::sleep|timing|race|quarantine"],
"Flaky tests usually depend on something they do not control: the clock, random values, test order, shared state or a live network. I inject time and seeds, isolate state with fixtures, replace external calls with fakes, and wait on conditions instead of sleeping. Known flaky tests are quarantined and tracked until fixed, not ignored.",
"How do you freeze time in a test?")]),

T("packaging",3,"Packaging and dependencies",[
Q("How do you manage dependencies for a Python application in production?",[
"Isolated virtual environment per project::virtual|venv|isolat",
"Declare in pyproject.toml; pin exact versions with a lock file::pyproject|lock|pin",
"Reproducible builds: same lock in CI and production, hashes verified::reproducib|hash|same",
"Scan for vulnerabilities and update regularly through automation::scan|vulnerab|update|dependabot|renovate"],
"Each project has its own virtual environment. Direct dependencies are declared in pyproject.toml and the full tree is pinned in a lock file, using a tool such as uv, Poetry or pip-tools. CI and production install from the same lock with hash checking. A bot proposes updates and a scanner flags known vulnerabilities.",
"Two libraries need conflicting versions of the same dependency. What do you do?"),
Q("How do you build a small, secure container image for a Python service?",[
"Slim base image and multi-stage build::slim|multi-stage|multi stage|distroless",
"Order layers so dependencies cache separately from code::layer|cache",
"Run as non-root; no secrets or build tools in the final image::non-root|nonroot|secret|root",
"Pin versions, scan the image, set a proper entrypoint and signals::pin|scan|entrypoint|signal"],
"I use a multi-stage build on a slim base: dependencies install in a builder stage and only the environment and code reach the final image. The dependency layer comes before the code so it caches. The container runs as a non-root user with no secrets inside, the image is scanned, and the entrypoint handles shutdown signals.",
"Why can Alpine be a poor base for Python images?")]),

T("perf",3,"Performance and typing",[
Q("A Python endpoint is slow. How do you find and fix the bottleneck?",[
"Measure before optimizing: cProfile, py-spy, tracing::profile|cprofile|py-spy|measure",
"Most problems are I/O: N+1 queries, sequential calls, missing indexes::n+1|query|i/o|sequential",
"Better algorithms and data structures before micro-tuning::algorithm|data structure|complexity",
"Cache, batch, go concurrent, or move hot loops to native libraries::cache|batch|concurren|numpy|native"],
"I measure first, with a profiler such as py-spy on the running process or cProfile locally. In services the cause is usually I/O: repeated database queries or sequential remote calls. Next come algorithm and data-structure fixes. After that I consider caching, batching and concurrency, and only for real CPU hot spots a native library.",
"How do you profile in production without hurting users?"),
Q("What do type hints give you, and how do you use them on a team?",[
"Static checking with mypy or pyright catches bugs before runtime::mypy|pyright|static",
"Hints are not enforced at runtime::not enforced|runtime",
"Better editor support and documentation of interfaces::editor|document|interface|autocomplete",
"Adopt gradually; validate external data with pydantic at boundaries::gradual|pydantic|boundar|validat"],
"Type hints let a checker such as mypy or pyright find mismatches before the code runs, and they document interfaces and improve editor support. Python does not enforce them at runtime, so data from outside is validated with something like pydantic. On a team I adopt typing gradually, strict for new code, checked in CI.",
"What is the difference between a Protocol and an abstract base class?")]),
T("fastapi",3,"FastAPI and API services",[
Q("How does FastAPI work, and when should an endpoint be async def or plain def?",[
"ASGI framework: routing plus validation from type hints with pydantic::asgi|pydantic|type hint|validat",
"async def runs on the event loop; use it with async I/O libraries::event loop|async",
"Plain def runs in a thread pool; use it for blocking libraries::thread pool|threadpool|blocking",
"Blocking code inside async def stalls every request; CPU work goes to workers::stall|block|worker|cpu"],
"FastAPI is an ASGI framework that builds validation, serialization and documentation from type hints and pydantic models. An async def endpoint runs on the event loop and suits async database and HTTP clients. A plain def endpoint runs in a thread pool, the safe choice for blocking libraries. Blocking calls inside async def freeze all requests on that worker.",
"How many worker processes would you run, and what decides it?"),
Q("How do you structure a production FastAPI service?",[
"Routers by domain; a service layer separate from HTTP handlers::router|service layer|separat",
"Dependency injection for database sessions, auth and settings::dependenc|depends|inject",
"Pydantic request and response models; consistent error handling::pydantic|response model|error|exception handler",
"Lifespan for startup and shutdown; middleware for logging, tracing, timeouts; tests override dependencies::lifespan|middleware|timeout|override|test"],
"I split routes by domain and keep business logic in a service layer the HTTP handlers call. Dependencies provide database sessions, the current user and settings, which makes tests simple because dependencies can be overridden. Pydantic models define each request and response. Connections are opened in the lifespan handler, and middleware adds request IDs, logging, tracing and timeouts.",
"How do you serve a model call that takes 60 seconds through this API?")]),

T("lld",1,"Low-level design",[
Q("How do you approach a low-level design question, such as designing a parking lot or a rate limiter class?",[
"Clarify requirements and the main use cases first::requirement|clarif|use case",
"Identify entities, their responsibilities and relationships::entit|class|responsib|relationship",
"Define interfaces and key methods; show the main flow::interface|method|flow",
"Apply SOLID and patterns only where they help; cover edge cases, concurrency and tests::solid|pattern|edge|concurren|test"],
"I confirm the requirements and the two or three main use cases. Then I name the core entities, give each one responsibility and sketch how they relate. I define the interfaces and walk one use case through the code. Patterns such as strategy or factory come in only where variation calls for them. I finish with edge cases, thread safety and how I would test it.",
"Which SOLID principle do you see broken most often, and what does it cost?"),
Q("Design an in-memory LRU cache in Python. What are the key decisions?",[
"Constant-time get and put: hash map plus doubly linked list, or OrderedDict::ordereddict|linked list|hash map|dict|o(1)",
"On access move the item to the most recent end; on overflow evict the oldest::evict|move|recent|oldest",
"Thread safety with a lock if shared::lock|thread",
"Extensions: TTL, size limits, hit and miss metrics; functools.lru_cache for simple cases::ttl|metric|lru_cache|size"],
"Both operations must be constant time, so I pair a dictionary for lookup with a doubly linked list for recency order, which is what OrderedDict provides. A read moves the key to the recent end, and a write past capacity evicts from the old end. If threads share the cache, a lock protects both structures. I would then discuss TTLs and hit-rate metrics.",
"How would you turn this into a cache shared by several servers?")])
]);
