TRACK("k8saws","Kubernetes and AWS deep dive",["Kubernetes troubleshooting","Kubernetes operations","AWS containers","AWS foundations"],[
T("pods",0,"Pod failures",[
Q("A pod is in CrashLoopBackOff. Walk me through your debugging.",[
"kubectl describe for events, exit code and last state::describe|event|exit code",
"Logs from the previous container (logs --previous)::previous|logs",
"Common causes: bad config or secret, failing probe, OOMKilled, missing dependency::config|probe|oom|dependen|secret",
"Reproduce with a debug container or an overridden command::debug|ephemeral|override|exec"],
"I run describe to read events, the last state and the exit code, then fetch logs from the previous container. Exit code 137 points to an OOM kill, a probe failure shows in events, and an immediate exit usually means bad configuration or a missing dependency. If logs are empty, I override the command or attach a debug container.",
"The container exits before writing any logs. What next?"),
Q("A pod is stuck in Pending. What could be wrong?",[
"Insufficient CPU or memory on nodes; check the scheduler events::insufficient|cpu|memory|resource",
"Node selectors, affinity, taints and tolerations do not match::taint|toleration|affinity|selector",
"PersistentVolumeClaim unbound or volume in another zone::pvc|volume|zone|storage",
"Quota exceeded or the cluster autoscaler cannot add nodes::quota|autoscal|node group|limit"],
"Pending means the scheduler found no node. The events on describe say why: not enough CPU or memory, taints without tolerations, affinity rules that cannot be met, or a volume claim that is unbound or tied to another zone. I also check namespace quota and whether the node autoscaler is blocked by limits or instance availability.",
"The autoscaler is not adding a node. How do you find out why?")]),

T("k8snet",0,"Kubernetes networking",[
Q("A service is unreachable from another pod. How do you troubleshoot?",[
"Check Service endpoints: selector matches pod labels and pods are Ready::endpoint|selector|label|ready",
"DNS resolution from inside a pod (CoreDNS)::dns|coredns|nslookup",
"Network policies blocking traffic::network polic",
"Port and targetPort mismatch; test pod IP directly to isolate::targetport|port|pod ip|curl"],
"I work from the service inward. If the Service has no endpoints, the selector does not match or pods are not Ready. Then I test DNS from a client pod, and call the pod IP directly to separate a Service problem from an application problem. I check port mappings and any network policy that denies the traffic.",
"DNS lookups are slow or fail now and then across the cluster. What do you check?"),
Q("Users get 502 and 504 errors through the ingress during deployments. Why?",[
"Pods receive traffic before ready or after termination begins::readiness|terminat|before ready",
"Readiness probes and a preStop delay with graceful shutdown::prestop|graceful|sigterm|readiness",
"Load balancer deregistration delay and target health timing::deregistration|target|drain|health check",
"Keep-alive and idle timeout mismatch between load balancer and app::keep-alive|keepalive|idle timeout|timeout"],
"These errors come from timing gaps. A pod may get traffic before it is ready, or keep receiving it after shutdown starts because the load balancer has not deregistered it yet. The fix is accurate readiness probes, a preStop pause with graceful SIGTERM handling, a matching deregistration delay, and application keep-alive longer than the load balancer idle timeout.",
"How long should the preStop sleep be, and why?")]),

T("resources",0,"Resources and OOM",[
Q("Explain requests and limits, and what happens when a container exceeds each.",[
"Requests are used for scheduling and guaranteed share::schedul|request|guarantee",
"CPU over limit is throttled, not killed::throttl",
"Memory over limit is OOMKilled::oom|kill",
"QoS classes (Guaranteed, Burstable, BestEffort) decide eviction order::qos|guaranteed|burstable|evict"],
"Requests tell the scheduler how much to reserve. Limits cap usage: CPU above the limit is throttled, memory above the limit gets the container OOM killed. The combination sets the QoS class, which decides who is evicted first under node pressure. I set memory request equal to limit for critical services and am careful with CPU limits because throttling hurts latency.",
"Would you set CPU limits at all? Why or why not?"),
Q("A Java service keeps getting OOMKilled although the heap looks fine. Why?",[
"Container memory is heap plus non-heap: metaspace, threads, direct buffers::metaspace|non-heap|thread|direct|off-heap|native",
"Heap must be sized as a share of the container limit::maxrampercentage|xmx|percentage|container",
"Compare working set against the limit over time::working set|metric|rss",
"A real leak needs heap dump or native memory tracking::leak|dump|native memory tracking"],
"The kernel counts all memory, not just heap. Metaspace, thread stacks, direct buffers and native allocations sit on top of the heap, so a heap sized close to the limit will be killed. I size the heap as a percentage of the limit, watch working-set memory, and use native memory tracking or heap dumps if it keeps growing.",
"How do you capture a heap dump from a pod that keeps dying?")]),

T("rollout",1,"Rollouts and availability",[
Q("How do you make a Deployment update with zero downtime?",[
"Rolling update tuned with maxSurge and maxUnavailable::maxsurge|maxunavailable|rolling",
"Readiness probes gate traffic to new pods::readiness",
"Graceful shutdown and preStop for old pods::graceful|prestop|sigterm",
"PodDisruptionBudgets and spreading across zones and nodes::pdb|disruption|topology|anti-affinity|zone"],
"I use a rolling update with surge capacity so serving capacity never drops. Readiness probes hold traffic until new pods can serve, and old pods shut down gracefully after a preStop pause. PodDisruptionBudgets and topology spread keep replicas available during node drains and across zones.",
"A rollout is stuck halfway. How do you investigate and recover?"),
Q("How do you upgrade a Kubernetes cluster with no downtime for workloads?",[
"Check deprecated APIs and add-on compatibility first::deprecat|api|compatib|add-on",
"Upgrade the control plane, then nodes, one minor version at a time::control plane|minor|one version",
"Replace nodes by cordon and drain, or blue/green node groups::drain|cordon|node group|blue",
"PDBs and replicas protect workloads; rehearse in lower environments::pdb|replica|lower|test|rehears"],
"Preparation matters most: I scan for removed APIs and check add-on compatibility. Then the control plane is upgraded one minor version, followed by nodes, using new node groups and draining old ones. PodDisruptionBudgets and multiple replicas keep services up. The whole sequence is rehearsed in lower environments first.",
"A pod with a PDB of zero disruptions blocks the drain. What do you do?")]),

T("hpa",1,"Autoscaling",[
Q("How do HPA, VPA and the cluster autoscaler work together?",[
"HPA changes replica count on metrics such as CPU or custom metrics::hpa|replica|horizontal",
"VPA adjusts requests; avoid running it on the same metric as HPA::vpa|vertical",
"Cluster autoscaler or Karpenter adds nodes for unschedulable pods::cluster autoscaler|karpenter|node|unschedul",
"Accurate requests are the foundation; KEDA for event-driven scaling::request|keda|event"],
"HPA scales the number of pods on a metric. VPA right-sizes requests, and I keep it in recommendation mode when HPA uses the same metric. When new pods do not fit, the cluster autoscaler or Karpenter adds nodes. All of it depends on accurate requests. For queue-driven workloads I use KEDA to scale on backlog.",
"Scaling up takes five minutes during a spike. How do you shorten it?"),
Q("Your HPA is flapping, scaling up and down every few minutes. How do you fix it?",[
"Stabilization windows and scaling policies in the behavior section::stabiliz|behavior|window|policy",
"The metric is noisy or lags; choose a better signal::noisy|lag|metric|signal",
"Requests are wrong, so percent utilization is misleading::request|utiliz",
"Slow startup: add readiness and startup probes; keep headroom::startup|readiness|headroom|warm"],
"Flapping means the signal or the tuning is wrong. I add a scale-down stabilization window and rate policies, and check that the metric reflects load without a long lag. Wrong requests distort utilization percentages. If pods start slowly, new replicas add no capacity for a while, so I fix startup and keep some headroom.",
"Which metric would you scale an API on, and why?")]),

T("eks",2,"EKS",[
Q("How do pods on EKS get AWS permissions securely?",[
"IAM Roles for Service Accounts (IRSA) or EKS Pod Identity::irsa|pod identity|service account",
"OIDC federation gives each service account its own role::oidc|federat",
"Least privilege per workload, not the node instance role::least privilege|node role|instance role",
"Short-lived credentials through the SDK chain; no static keys::short-lived|static|temporary|sts"],
"Pods should never share the node's role or hold static keys. With IRSA or EKS Pod Identity a Kubernetes service account maps to an IAM role, and the SDK exchanges the pod's token for short-lived credentials. Each workload gets its own least-privilege role, and access is visible in CloudTrail.",
"A pod gets AccessDenied although the role looks right. How do you debug it?"),
Q("What are the networking pitfalls on EKS?",[
"VPC CNI gives pods VPC IPs, so subnets can run out of addresses::cni|ip exhaust|subnet|ip address",
"Mitigations: prefix delegation, secondary CIDR, custom networking::prefix|secondary cidr|custom networking",
"Security groups for pods and network policy support::security group|network polic",
"Load balancer controller and target type (IP versus instance)::load balancer controller|target type|alb|nlb"],
"With the VPC CNI every pod takes a VPC address, so IP exhaustion is the classic problem. I plan subnets generously and use prefix delegation or a secondary CIDR. I also decide early how to isolate traffic, with security groups for pods or network policies, and configure the load balancer controller with IP targets for direct pod routing.",
"How do you size subnets for a cluster that may grow to 5,000 pods?")]),

T("ecs",2,"ECS and Fargate",[
Q("ECS on Fargate versus EKS: how do you choose?",[
"Fargate with ECS: least operations, good for simple services::simple|less operation|no node|serverless",
"EKS: Kubernetes ecosystem, portability, complex platforms::ecosystem|portab|operator|helm",
"Team skills and the existing platform matter more than features::skill|team|existing",
"Cost and limits: Fargate price premium, no daemonsets or GPUs::cost|daemonset|gpu|limit"],
"ECS on Fargate is the quickest path for straightforward services because there are no nodes or control plane to run. EKS earns its overhead when you need the Kubernetes ecosystem, portability or advanced scheduling. I weigh team skills and what the organization already operates, and note that Fargate costs more per unit and has limits such as no daemonsets.",
"How would you support both for hundreds of teams without doubling the work?"),
Q("An ECS service keeps restarting tasks. How do you find the cause?",[
"Service events and the stopped reason on tasks::stopped reason|event",
"Health check failures from the load balancer or container::health check|target group|grace",
"Exit codes and OOM; task memory versus container memory::exit code|oom|memory",
"Image pull, secret or IAM execution role failures; logs in CloudWatch::pull|execution role|secret|cloudwatch"],
"I read the service events and the stopped reason on recent tasks. Usual causes are load balancer health checks failing before the app is ready, which needs a grace period, memory exhaustion, or startup failures such as image pull or secret access through the execution role. Container logs in CloudWatch confirm which one it is.",
"Tasks pass the container health check but fail the ALB one. Why might that be?")]),

T("vpc",3,"VPC networking",[
Q("Design the VPC layout for a production workload.",[
"Multiple availability zones with public and private subnets::availability zone|multi-az|public|private",
"Workloads in private subnets; load balancers public; NAT for egress::nat|private|egress",
"Security groups (stateful) and NACLs (stateless) layered::security group|nacl",
"VPC endpoints for AWS services; Transit Gateway for many VPCs::endpoint|privatelink|transit gateway"],
"I spread across three availability zones, each with public and private subnets. Only load balancers face the internet; workloads and databases sit in private subnets and reach out through NAT or, better, VPC endpoints. Security groups reference each other for least-privilege flows. Multiple VPCs and on-premises links connect through a Transit Gateway.",
"NAT gateway costs are very high. What are your options?"),
Q("An instance in a private subnet cannot reach an external API. What do you check?",[
"Route table has a default route to a NAT gateway::route|nat",
"Security group egress and NACL rules in both directions::security group|nacl|egress",
"DNS resolution inside the VPC::dns|resolv",
"Flow logs or Reachability Analyzer; proxy or firewall on the path::flow log|reachability|proxy|firewall"],
"I follow the packet. The subnet route table needs a default route to a NAT gateway that itself sits in a public subnet. Then security group egress and NACLs, remembering NACLs are stateless. I confirm DNS resolves, and use VPC Flow Logs or Reachability Analyzer to see where traffic is dropped, including any proxy or firewall.",
"How do you tell from flow logs whether a security group or a NACL blocked it?")]),

T("iam",3,"IAM",[
Q("How does AWS evaluate whether a request is allowed?",[
"Default deny; an explicit deny always wins::explicit deny|default deny",
"Identity policies and resource policies both considered::identity|resource polic",
"Service control policies and permission boundaries cap permissions::scp|boundar",
"Cross-account needs trust on both sides; session policies narrow further::cross-account|trust|assume|session"],
"Everything starts as denied. An explicit deny anywhere wins. Otherwise the request needs an allow from identity or resource policies, within the caps set by service control policies and permission boundaries. Cross-account access needs the resource side to trust the caller and the caller's own policy to allow it.",
"A role has AdministratorAccess but still gets denied. Why could that be?"),
Q("How do you implement least privilege across many accounts and teams?",[
"Roles and federation with short-lived credentials; no long-lived user keys::federat|sso|short-lived|role",
"Guardrails through SCPs and permission boundaries::scp|boundar|guardrail",
"Refine policies from real usage: Access Analyzer, CloudTrail::access analyzer|cloudtrail|usage|unused",
"Policies as code with review; break-glass access audited::code|review|break-glass|break glass"],
"People and pipelines assume roles through federation and get short-lived credentials. Organization-level guardrails set what no account may do, and permission boundaries let teams create roles safely. I tighten policies from actual usage data, manage them as reviewed code, and keep an audited break-glass path for emergencies.",
"Developers say least privilege slows them down. How do you respond?")]),

T("dr",3,"High availability and DR",[
Q("Explain RTO and RPO, and the main disaster recovery strategies on AWS.",[
"RTO is time to recover; RPO is acceptable data loss::rto|rpo",
"Backup and restore, pilot light, warm standby, active-active::pilot light|warm standby|backup|active",
"Cost rises as RTO and RPO shrink::cost|trade",
"Data replication and automated, tested failover::replicat|failover|test|drill"],
"RTO is how long recovery may take and RPO is how much data we can lose. The strategies trade cost for speed: backup and restore, pilot light, warm standby and multi-site active-active. I choose per service tier from business impact, replicate data to match the RPO, automate failover, and run drills because an untested plan is a guess.",
"How do you test a regional failover without hurting customers?"),
Q("Your service runs in one region across three zones. Is that enough?",[
"Multi-AZ covers zone failure, which is the common case::zone|multi-az",
"Regional outages and control-plane dependencies remain::region|control plane",
"Decide from business impact and regulation, not by default::business|regulat|tier|requirement",
"Multi-region adds data consistency, cost and operational complexity::consisten|complex|cost|replicat"],
"Multi-AZ handles the most likely failures and is enough for many services. It does not cover a regional event or a dependency on regional control planes. Whether to go multi-region depends on business impact and regulation, because it brings data replication, consistency and operational complexity that must be paid for and practiced.",
"What is the hardest part of active-active across regions?")]),
T("nodes",0,"Node NotReady and disk pressure",[
Q("A node shows NotReady. How do you troubleshoot it?",[
"kubectl describe node: conditions, events, last heartbeat::describe node|condition|heartbeat|event",
"Check the kubelet: service status and logs on the node::kubelet|journalctl|systemctl",
"Check container runtime, CNI plugin and network path to the API server::runtime|containerd|cni|network|api server",
"Check resource pressure, certificates and the instance itself; cordon and drain or replace::pressure|certificate|cordon|drain|replace"],
"NotReady means the control plane stopped getting healthy status from the kubelet. I describe the node for conditions and events, then go to the node: is the kubelet running, and what do its logs say? Usual causes are a stopped kubelet or container runtime, a broken CNI plugin, lost connectivity to the API server, exhausted disk or memory, or expired certificates. On cloud I often cordon, drain and replace it.",
"Several nodes go NotReady at the same moment. What does that suggest?"),
Q("A node reports DiskPressure and pods are being evicted. What do you do?",[
"Kubelet eviction thresholds on nodefs and imagefs trigger it::evict|threshold|nodefs|imagefs",
"Find what uses the disk: images, container logs, emptyDir volumes, writable layers::image|log|emptydir|du|df",
"Free space: prune unused images, rotate logs, remove the offending pod::prune|rotat|garbage|clean",
"Prevent: ephemeral-storage requests and limits, log rotation, bigger disks, alerts::ephemeral|limit|alert|bigger|prevent"],
"The kubelet sets DiskPressure when free space or inodes drop below its eviction thresholds, then evicts pods to recover. On the node I check df and find the consumer: unused images, unrotated container logs, or a pod writing heavily to emptyDir or its own filesystem. I free space and fix that workload. To prevent a repeat I set ephemeral-storage limits, enforce log rotation and alert on disk usage.",
"df shows free space but the node still has DiskPressure. What else could be exhausted?")]),

T("containererr",0,"Container create and run errors",[
Q("What is the difference between CreateContainerConfigError and CreateContainerError, and how do you fix each?",[
"CreateContainerConfigError: a referenced ConfigMap or Secret, or a key in it, is missing::configmap|secret|missing|key",
"CreateContainerError: the runtime could not create the container::runtime|could not create|cannot create",
"Causes of the latter: bad command or entrypoint, volume mount problems, name conflict::command|entrypoint|mount|volume|conflict",
"kubectl describe pod events give the exact reason::describe|event"],
"CreateContainerConfigError happens before the runtime is involved: the kubelet cannot assemble the container's configuration, almost always because a ConfigMap, Secret or key the pod references does not exist in that namespace. CreateContainerError means the runtime tried and failed, for example a missing entrypoint, a bad volume mount or a leftover container with the same name. The pod's events state the exact reason.",
"The Secret exists but the pod still reports CreateContainerConfigError. What do you check?"),
Q("A pod is stuck with RunContainerError. What does it mean, and how do you debug it?",[
"The container was created but failed to start::created|failed to start|start",
"Common causes: executable not found or not permitted, wrong command or args::not found|permission|executable|command|args",
"Also mounts over needed paths, read-only filesystem, security context or missing capabilities::mount|read-only|security context|capabilit|user",
"Read describe events for the runtime message; run the image locally or with an overridden command::describe|event|locally|override|debug"],
"RunContainerError means the container was created but the runtime could not start its process. Typical reasons are a command that does not exist in the image, a file without execute permission, a volume mounted over the directory holding the binary, or a security context that blocks what the process needs. The events show the runtime's message, and I reproduce it by running the image with the same command.",
"How do you inspect an image that has no shell?")]),

T("imagepull",0,"ImagePullBackOff",[
Q("A pod is in ImagePullBackOff. Walk me through the causes and fixes.",[
"ErrImagePull first, then back-off between retries::errimagepull|back-off|backoff|retry",
"Wrong image name or tag, or the image does not exist::name|tag|not exist|typo",
"Authentication: missing or wrong imagePullSecrets, or node role lacks registry access::imagepullsecret|auth|credential|unauthorized|role",
"Network or registry: DNS, egress, proxy, rate limits; describe pod shows which::network|dns|rate limit|proxy|describe"],
"The kubelet failed to pull the image and is retrying with increasing delay. The events from describe tell me which kind of failure: not found means a wrong name or tag, unauthorized means missing or incorrect pull credentials, and a timeout points to network, DNS or a registry problem. Registry rate limits also show up here. I fix the cause and the next retry succeeds.",
"The image pulls on one node but not on another. Why might that be?"),
Q("How do you make image pulls reliable and safe across many clusters?",[
"Internal registry or pull-through cache to avoid public rate limits and outages::internal registry|cache|mirror|rate limit",
"Pin by digest or immutable tags; avoid latest::digest|immutable|latest",
"Node-level registry access through cloud identity, not secrets copied everywhere::identity|node role|irsa|instance",
"Admission policy for allowed registries; pre-pull large images::admission|allowed|policy|pre-pull|prepull"],
"I put a private registry or pull-through cache in front of public registries, so rate limits and outages elsewhere do not break deployments. Images are referenced by immutable tag or digest, never latest. Nodes authenticate to the registry with their cloud identity. An admission policy allows only approved registries, and very large images are pre-pulled to keep scale-up fast.",
"What breaks when teams deploy with the latest tag?")]),

T("oom",0,"OOMKilled",[
Q("A container keeps getting OOMKilled. How do you diagnose and fix it?",[
"Confirm: last state OOMKilled, exit code 137::137|oomkilled|last state",
"The container exceeded its memory limit; compare usage with the limit over time::limit|usage|metric|working set",
"Decide: limit too low for normal load, or a leak or spike in the application::leak|too low|spike|growth",
"Fix: right-size the limit, fix the leak, tune runtime heap settings; consider VPA recommendations::right-siz|heap|vpa|raise|tune"],
"I confirm it in describe: last state OOMKilled with exit code 137. That means the kernel killed the process for exceeding the container's memory limit. Memory graphs tell me which case it is. A flat usage level just above the limit means the limit is too low. Steady growth until death means a leak. I right-size the limit or fix the application, and check runtime heap settings.",
"Memory usage looks well below the limit on the dashboard, yet it is OOMKilled. How?"),
Q("What is the difference between a container OOM kill and a node running out of memory?",[
"Container OOM: the cgroup limit is hit; only that container is killed and restarted::cgroup|container limit|restart",
"Node memory pressure: the kubelet evicts pods, starting with those over their requests::evict|memory pressure|kubelet",
"QoS order: BestEffort first, then Burstable, Guaranteed last::qos|besteffort|burstable|guaranteed",
"Prevent node OOM with accurate requests and system and kube reserved memory::request|reserved|overcommit"],
"A container OOM kill is local: the container crossed its own limit and the kernel kills it, then it restarts. Node memory pressure is wider: total usage is too high, so the kubelet evicts whole pods, and if it is too slow the kernel kills processes by priority. BestEffort pods go first and Guaranteed last. Accurate requests and reserved memory for system daemons prevent it.",
"Why can a pod be evicted even though it never exceeded its own limit?")])
]);
