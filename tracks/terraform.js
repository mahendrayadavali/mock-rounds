TRACK("terraform","Terraform and IaC",["Core concepts","State","Modules and structure","Workflow and safety","Beyond Terraform"],[
T("core",0,"How Terraform works",[
Q("Explain what happens when you run terraform plan and terraform apply.",[
"Reads configuration, state, and refreshes real resources through providers::refresh|state|provider|read",
"Builds a dependency graph and computes the difference as a plan::graph|diff|difference|dependen",
"Apply executes the plan in dependency order, in parallel where possible::order|parallel|execut",
"State is updated after each resource; a saved plan file guarantees what is applied::update|saved plan|plan file|-out"],
"Terraform loads the configuration and the state, asks each provider for the current state of real resources, and builds a dependency graph. Comparing desired and actual gives the plan: what to create, change or destroy. Apply walks the graph in order, running independent resources in parallel, and records results in state. In pipelines I apply a saved plan file so nothing changes between review and apply.",
"The plan shows a change you did not make. What are the possible reasons?"),
Q("What is a provider, and how do you manage provider and Terraform versions?",[
"A plugin that maps resources to an API (AWS, Kubernetes and so on)::plugin|api",
"Pin versions with required_providers and required_version constraints::required_providers|required_version|pin|constraint",
"Commit the dependency lock file so everyone uses the same builds::lock file|.terraform.lock|lockfile",
"Upgrade deliberately: read changelogs, test in lower environments::upgrade|changelog|test|lower"],
"A provider is a plugin that translates resources into calls to a specific API. I pin the Terraform version and each provider with version constraints and commit the dependency lock file, so every engineer and pipeline run uses identical builds. Upgrades are their own change: read the changelog, run a plan in a lower environment and promote.",
"A provider upgrade wants to recreate half your resources. What do you do?")]),

T("hcl",0,"Language features",[
Q("count versus for_each: when do you use each, and what is the risk with count?",[
"count creates a list indexed by number::index|number|list",
"for_each creates instances keyed by a map or set key::key|map|set",
"Removing an item from the middle of a count list shifts indexes and recreates resources::shift|recreate|middle|reorder",
"Use count for simple on/off or identical copies; for_each for distinct items::on/off|conditional|toggle|identical|distinct"],
"count addresses instances by position, so deleting an element in the middle shifts every later index and Terraform destroys and recreates resources that did not change. for_each addresses instances by a stable key, so adding or removing one leaves the rest alone. I use count mainly as a zero-or-one switch and for_each for collections of distinct things.",
"How do you migrate existing resources from count to for_each without recreating them?"),
Q("How do variables, locals, outputs and data sources fit together?",[
"Variables are module inputs, with types and validation::variable|input|validation|type",
"Locals name computed expressions to avoid repetition::local",
"Outputs expose values to callers or other configurations::output",
"Data sources read existing infrastructure without managing it::data source|read|existing"],
"Variables are a module's inputs, and I give them types, descriptions and validation rules. Locals hold expressions computed once and reused. Outputs are the module's return values. Data sources look up things Terraform does not manage here, such as an existing VPC. Used together they keep a module's interface explicit and its body free of repetition.",
"When is a dynamic block appropriate, and when does it hurt readability?")]),

T("state",1,"State and backends",[
Q("What is Terraform state, and how do you store it for a team?",[
"Maps configuration to real resource IDs and stores attributes and dependencies::map|id|attribute|track",
"Remote backend, never local files or Git::remote|backend|s3|not in git",
"Locking so two applies cannot run at once::lock",
"Encryption, versioning and tight access, because state contains secrets::encrypt|version|access|secret|sensitive"],
"State is Terraform's record of which real resource belongs to each block, plus attributes it needs for planning. A team keeps it in a remote backend such as S3 or Terraform Cloud, with locking so only one apply runs at a time. Because state can contain secrets in plain text, the backend is encrypted, versioned for recovery and readable by few people.",
"A colleague's apply crashed and left the state locked. How do you handle it?"),
Q("How do you split state across a large estate?",[
"One huge state is slow and has a large blast radius::slow|blast",
"Split by environment, by layer (network, data, apps) and by team or service::environment|layer|team|service",
"Share values through outputs, remote state data sources or a parameter store::remote state|output|parameter store|ssm",
"Avoid tight coupling and cycles between states; apply in a clear order::coupling|cycle|order|dependen"],
"A single state makes every plan slow and every mistake wide. I separate states by environment and by layer, for example networking, shared data and each application, usually matching team ownership. Lower layers publish outputs that higher layers read, through remote state or a parameter store. Dependencies run one way so there is a clear order.",
"What are the downsides of reading another team's remote state directly?")]),

T("stateops",1,"State operations and drift",[
Q("How do you bring existing, manually created resources under Terraform?",[
"Write the resource configuration to match reality::write|configuration|match",
"Import: import blocks (plan-reviewable) or the terraform import command::import",
"Run plan until it shows no changes::no changes|plan|clean",
"Generate configuration where supported; do it in small batches::generat|batch|small"],
"I write configuration for the resource, then import it so Terraform links the block to the real object. Import blocks let the import appear in a plan and go through review, and Terraform can generate a first draft of the configuration. I adjust until the plan shows no changes, and work in small batches so mistakes are easy to spot.",
"The plan after import wants to change 12 attributes. How do you decide what to do?"),
Q("What is drift, and how do you detect and handle it?",[
"Real infrastructure differs from state and configuration, usually from manual changes::manual|differ|console|out of band",
"Detect with scheduled plans or refresh-only plans::scheduled|refresh-only|refresh only|detect",
"Decide: revert by applying, or adopt by updating the code::revert|adopt|update the code",
"Prevent: restrict console write access, break-glass with follow-up::restrict|read-only|break-glass|break glass|prevent"],
"Drift is when someone or something changes infrastructure outside Terraform. I detect it with scheduled plans that alert on any difference. For each case I decide whether the manual change was a mistake, in which case apply reverts it, or a needed fix, in which case the code is updated to match. Limiting write access to pipelines reduces it.",
"An emergency fix was made in the console at 2 am. What should happen the next morning?")]),

T("refactor",1,"Refactoring safely",[
Q("How do you rename or move resources without destroying them?",[
"Terraform identifies resources by address, so a rename looks like delete and create::address|delete and create|destroy",
"moved blocks record the rename in code and are reviewable::moved",
"terraform state mv as the manual alternative::state mv",
"Moving between states: remove from one and import into the other; verify with plan::remove|import|removed|plan"],
"Terraform tracks a resource by its address, so renaming a block or moving it into a module reads as destroy and recreate. A moved block tells Terraform the old and new address, and it travels with the code through review. The older way is the state mv command. Moving a resource to another state means removing it there and importing it here.",
"How do you stop managing a resource without deleting it?"),
Q("Which lifecycle settings do you use, and why?",[
"create_before_destroy for replacements without downtime::create_before_destroy",
"prevent_destroy on critical stateful resources::prevent_destroy",
"ignore_changes for attributes managed elsewhere, used sparingly::ignore_changes",
"replace_triggered_by or -replace to force recreation deliberately::replace_triggered_by|-replace|taint"],
"create_before_destroy builds the replacement first, which avoids downtime for things behind a load balancer. prevent_destroy guards databases and other stateful resources against accidental deletion. ignore_changes tells Terraform to leave an attribute alone when another system owns it, such as autoscaling capacity, though overuse hides drift. To force a rebuild I use the replace option.",
"What can go wrong with create_before_destroy when names must be unique?")]),

T("modules",2,"Module design",[
Q("What makes a good Terraform module?",[
"One clear purpose with a small, typed interface::purpose|interface|small|typed",
"Sensible, secure defaults; validation on inputs::default|secure|validation",
"Versioned releases with a changelog; consumers pin versions::version|changelog|pin|semver",
"Documentation, examples and tests; no hard-coded providers or environment values::document|example|test|hard-coded|hardcoded"],
"A good module does one thing and exposes a small set of typed, validated inputs with secure defaults, so the easy path is the safe path. It is released with semantic versions and a changelog, and consumers pin a version. It ships with examples and tests, and contains no environment-specific values or provider configuration.",
"How do you roll out a breaking module change to 100 consumers?"),
Q("When should you NOT write a module?",[
"A thin wrapper around a single resource adds indirection without value::wrapper|single resource|thin",
"Before the pattern has repeated: abstracting too early::early|premature|repeat",
"Too many variables means it models everything and enforces nothing::too many|variable|flexib",
"Prefer composition of small modules over deep nesting::composition|nest|flat"],
"A module must earn its place. Wrapping one resource and passing every argument through adds a layer to debug with no benefit. I wait until a pattern has appeared two or three times before abstracting. A module with dozens of variables has stopped expressing an opinion. I prefer composing a few small modules in a flat root over deep nesting.",
"How do you tell that a module has become too flexible?")]),

T("structure",2,"Environments and repo layout",[
Q("How do you manage dev, staging and production with Terraform?",[
"Same modules for all environments; only inputs differ::same module|same code|input|tfvars",
"Separate state and separate accounts or subscriptions per environment::separate state|account",
"Directory per environment, or workspaces, with the trade-off stated::director|workspace",
"Promote a tested version through environments::promot|version"],
"Every environment is built from the same module versions with different inputs, so staging really tests what production will get. Each has its own state and ideally its own cloud account. I prefer a directory per environment because differences are visible in code and access can be restricted. Changes promote from dev to production by version.",
"Why are CLI workspaces a weak way to separate production?"),
Q("Your Terraform code has heavy duplication across 30 environments. How do you reduce it?",[
"Extract shared modules; keep roots thin::module|thin",
"Generate or template the per-environment wiring (Terragrunt, stacks or code generation)::terragrunt|stack|generat|template",
"Central definitions for common values such as tags, regions and naming::tag|naming|common|central",
"Keep explicit what truly differs; avoid clever indirection::explicit|differ|indirection|readab"],
"First I move the repeated logic into versioned modules so each environment root only wires inputs. For the remaining boilerplate, such as backend and provider blocks, a tool like Terragrunt or generated configuration keeps it in one place. Common values such as tags and naming come from a shared definition. I stop before it becomes hard to read.",
"What does Terragrunt give you, and what does it cost?")]),

T("pipeline",3,"Terraform in CI/CD",[
Q("Design the pipeline for Terraform changes.",[
"On pull request: format, validate, lint, security scan, then plan posted for review::fmt|validate|lint|scan|plan",
"Apply only from the pipeline after approval, using the saved plan::apply|approv|saved plan",
"Short-lived credentials through OIDC; no static keys::oidc|short-lived|no static",
"Per-environment roles and approvals; state locking; plan and apply logs kept::role|environment|lock|audit|log"],
"A pull request runs format, validate, lint and security scanning, then a plan that is posted for reviewers. After approval and merge, the pipeline applies that saved plan. Nobody applies from a laptop. The pipeline authenticates with short-lived credentials through OIDC and uses a separate role per environment, with stricter approval for production.",
"The plan was approved on Monday and applied on Wednesday. What is the risk?"),
Q("How do you keep secrets out of Terraform code and state?",[
"Never commit secrets in tfvars or code; mark variables sensitive::never|sensitive|tfvars",
"State still stores values in plain text, so protect the backend::state|plain text|backend|encrypt",
"Fetch from a secret manager at runtime, or let the service generate and store the secret::secret manager|vault|runtime|generat",
"Prefer identity-based access (IAM roles) so there is no secret at all::iam|role|identity|no secret"],
"Marking a variable sensitive only hides it from output. The value still lands in state, so the state backend must be encrypted and tightly controlled. Better is to keep the secret out altogether: have the database or secret manager generate it and let applications read it at runtime, or use IAM roles so no password exists.",
"A database password is already in state. How do you clean that up?")]),

T("policy",3,"Policy and testing",[
Q("How do you enforce security and compliance rules on Terraform changes?",[
"Static scanners on code: Checkov, tfsec or Trivy, tflint::checkov|tfsec|trivy|tflint",
"Policy as code on the plan: OPA or Conftest, Sentinel::opa|conftest|sentinel|policy",
"Secure-by-default modules so most rules are met automatically::module|default",
"Advisory first, then blocking; exceptions with owner and expiry::advisory|blocking|exception|expir"],
"I layer controls. Scanners catch known misconfigurations in code. Policy as code evaluates the plan, which sees final values, to enforce rules such as mandatory tags, approved regions and no public buckets. Approved modules meet most rules by default. New policies start in advisory mode, then block, with a documented exception process.",
"Why evaluate policy on the plan instead of only on the source code?"),
Q("How do you test Terraform code?",[
"Static: fmt, validate, lint on every commit::validate|fmt|lint|static",
"Unit-style tests with the terraform test framework, including mocked plans::terraform test|mock|unit",
"Integration tests that apply to a sandbox and assert, then destroy (Terratest or terraform test)::terratest|sandbox|integration|apply",
"Variable validation, preconditions and postconditions in the code itself::precondition|postcondition|validation|check"],
"Fast checks run on every commit: format, validate and lint. Modules have tests written in Terraform's own test framework, some against plans only and some that apply to a sandbox account, assert on the outcome and destroy. Inside the code, variable validation and preconditions fail early with clear messages. Real applies in lower environments are the last test.",
"Integration tests take 40 minutes and cost money. How do you keep them useful?")]),

T("alternatives",4,"Terraform and its alternatives",[
Q("Compare Terraform with OpenTofu, Pulumi, CloudFormation and Crossplane.",[
"OpenTofu: open-source fork of Terraform, largely compatible::opentofu|fork",
"Pulumi: general-purpose languages instead of HCL::pulumi|language|python|typescript",
"CloudFormation or Bicep: cloud-native, managed state, single cloud::cloudformation|bicep|single cloud|native",
"Crossplane: Kubernetes control plane with continuous reconciliation::crossplane|kubernetes|reconcil"],
"OpenTofu is the open-source fork created after Terraform's licence change and stays close in syntax. Pulumi uses general-purpose languages, which helps with complex logic and testing. CloudFormation is AWS-native with state managed for you but only one cloud. Crossplane manages infrastructure as Kubernetes resources and reconciles continuously. I choose by team skills, multi-cloud needs and the existing estate.",
"What would make you move a team from Terraform to OpenTofu?"),
Q("Where does Terraform end and configuration management or GitOps begin?",[
"Terraform provisions infrastructure; it is weak at configuring inside machines::provision|inside|weak",
"Ansible or images (Packer) for OS configuration; prefer immutable images::ansible|packer|image|immutable",
"Kubernetes workloads belong to GitOps tools such as Argo CD or Flux::gitops|argo|flux|helm",
"Clear hand-off: Terraform creates the cluster and bootstrap, GitOps owns what runs on it::hand-off|handoff|bootstrap|boundary"],
"Terraform is best at creating cloud resources through APIs. Configuring software inside servers is better done by baking images or with a tool like Ansible. For Kubernetes I use Terraform to create the cluster and install the GitOps controller, then let Argo CD or Flux own everything deployed inside, because continuous reconciliation suits workloads better than occasional applies.",
"Why is managing Helm releases from Terraform often painful?")]),

T("troubleshoot",4,"Troubleshooting and scale",[
Q("Plans take 25 minutes and often hit API rate limits. How do you fix it?",[
"State is too large: split it into smaller states::split|smaller|too large",
"Reduce refresh cost and tune parallelism for rate limits::refresh|parallelism|rate limit",
"Run only affected states per change; orchestrate dependencies::affected|changed|orchestrat",
"Check for slow data sources and provider issues; upgrade versions::data source|provider|upgrade"],
"Slow plans mean one state manages too much. The real fix is splitting it by layer or service, so each plan refreshes fewer resources and a change only runs the states it touches. Short term I lower parallelism to stay under API limits, look for expensive data sources and upgrade the provider, since refresh performance improves between versions.",
"How do you split a live state without downtime or recreation?"),
Q("An apply failed halfway through. What state are you in, and how do you recover?",[
"Terraform has no rollback: completed resources stay and are in state::no rollback|not roll back|partial",
"Read the error, fix the cause, run plan and apply again::plan again|re-run|rerun|fix",
"Tainted or half-created resources may need replacement or import::taint|import|half",
"Check for a stuck lock; restore a state version only as a last resort::lock|restore|state version|last resort"],
"Terraform does not roll back. Everything created before the failure exists and is recorded in state, and the failed resource may be marked tainted. I read the error, fix the cause and run plan again: Terraform continues from where it stopped. If a resource was created but not recorded, I import it. Restoring an old state version is a last resort.",
"The failure left production half-migrated. Do you roll forward or back, and how do you decide?")])
]);
