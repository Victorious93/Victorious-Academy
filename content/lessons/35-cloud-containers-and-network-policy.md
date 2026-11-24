---
{
  "id": 35,
  "title": "Cloud containers and network policy",
  "level": 6,
  "visual": null,
  "references": [
    "S73",
    "S74",
    "S75",
    "S76"
  ],
  "quiz": [
    {
      "question": "What is required for Kubernetes NetworkPolicy enforcement?",
      "options": [
        "Only a pod name",
        "A networking implementation that enforces it",
        "Only successful YAML submission"
      ],
      "answer": 1,
      "explanation": "API acceptance alone does not establish packet filtering."
    },
    {
      "question": "In AWS, which comparison is correct?",
      "options": [
        "Security groups are stateful and network ACLs are stateless",
        "Neither affects return traffic",
        "Both are always stateful"
      ],
      "answer": 0,
      "explanation": "Their differing state models change how return flows must be reasoned about."
    },
    {
      "question": "Does a container's loopback normally mean the host's loopback?",
      "options": [
        "Only on IPv6",
        "Yes",
        "No"
      ],
      "answer": 2,
      "explanation": "Network namespaces provide separate networking contexts unless a specific shared mode is chosen."
    }
  ]
}
---

## Learn

Map virtual networks onto familiar routing and firewall concepts. Distinguish a container's namespace from the host. Verify that policy enforcement exists.

## Virtual does not mean boundary-free

A cloud virtual network has address ranges, subnets, routes, interfaces and policy controls. Provider abstractions differ from a physical LAN, so confirm exact behavior rather than transferring every broadcast assumption. An internet gateway, NAT service, private endpoint and load balancer solve different tasks.

AWS security groups and network ACLs are a useful concrete comparison. Security groups are stateful controls associated with resources such as network interfaces, while network ACLs provide stateless subnet-boundary rules. Return traffic and ephemeral ports therefore require different reasoning. Do not assume other providers use the same object names or defaults.

Containers often use network namespaces and virtual links. A container's loopback is normally its own context, not the host's loopback. Port publishing, service discovery and ingress proxies add paths and enforcement points. A service reachable on the host may not be exposed through a container's intended path.

Kubernetes NetworkPolicy depends on a network implementation that enforces it. Merely creating a policy object is not evidence that packets are filtered. Policies can isolate ingress and egress separately. Workloads may still need DNS and explicitly allowed dependencies. Test both a permitted request and a denied request from the appropriate identities and namespaces.

## Worked example

An application pod can reach an external database but should not accept requests from unrelated workloads. A policy must describe the intended sources and ports, and the cluster networking must implement that policy. A successful YAML apply command proves the API accepted the object, not that the intended security outcome holds.

## Practice

Complete Lab 18's cloud and container design review. Trace a request through public listener, load balancer, private application and database. Mark route tables, policy objects and return paths. Keep the exercise on paper or in an isolated test account with explicit cleanup; no cloud purchase is required.

## Common mistake

A "private subnet" label does not define every reachable path. Read the actual route and policy configuration.

## Evidence to keep

A service-path diagram and an enforcement test matrix. Reading: S73, S74, S75, S76.
