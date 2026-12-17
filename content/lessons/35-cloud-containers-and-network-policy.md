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
    "S76",
    "S312",
    "S313",
    "S314"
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
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "How many usable addresses does an AWS /24 subnet have?",
      "answer": [
        "251"
      ],
      "explanation": "AWS reserves five addresses per subnet: 256 - 5 = 251 (reference S313)."
    },
    {
      "question": "Can an AWS security group rule deny traffic?",
      "options": [
        "Yes, with a lower rule number",
        "No, rules can only allow",
        "Only for outbound traffic"
      ],
      "answer": 1,
      "explanation": "Security group rules are allow-only and aggregated (reference S312)."
    },
    {
      "question": "In the lab, what happened with only the inbound rule on a drop policy?",
      "options": [
        "curl was refused at once",
        "The router answered for the server",
        "curl timed out because the replies could not get back"
      ],
      "answer": 2,
      "explanation": "A stateless rule set needs a separate rule for return traffic, as a network ACL does."
    },
    {
      "type": "multi",
      "question": "Which are true of Kubernetes NetworkPolicy?",
      "options": [
        "Policies are additive",
        "Without a plugin that enforces it, a policy has no effect",
        "The most recently applied policy wins"
      ],
      "answer": [
        0,
        1
      ],
      "explanation": "Allowed connections are the union of applicable policies, and enforcement depends on the network plugin (reference S75)."
    },
    {
      "question": "What does -p 127.0.0.1:8080:80 change in Docker?",
      "options": [
        "Only the Docker host can reach the published port",
        "The container listens only on its own loopback",
        "Port 80 is closed inside the container"
      ],
      "answer": 0,
      "explanation": "Without an address Docker publishes on all host addresses (reference S314)."
    },
    {
      "type": "typed",
      "numeric": true,
      "question": "In the lab, what was the lowest port in vn-client's ephemeral port range?",
      "answer": [
        "32768"
      ],
      "explanation": "Linux's default net.ipv4.ip_local_port_range is 32768 to 60999."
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

## Security groups and network ACLs, precisely

AWS security group rules can only allow; there are no deny rules. When a resource has several security groups, their rules are aggregated into one set. A new group has no inbound rules, so nothing gets in, and one outbound rule that allows all traffic (reference S312). Responses to allowed traffic are allowed whatever the rules in the other direction say, because security groups are stateful (reference S73).

Network ACL rules are numbered from 1 to 32766 and evaluated from the lowest number; the first matching rule decides, and each rule can allow or deny. Network ACLs are stateless, so allowing a request in does not allow its response out (reference S74). The response goes to the client's ephemeral port, so an ACL in front of a server needs an outbound rule for the clients' port range. Linux uses 32768 to 60999 by default, as the lab shows; other systems use other ranges, which is why a wide range such as 1024 to 65535 is common.

## Addresses you cannot use

AWS reserves five addresses in every IPv4 subnet: the network address, the VPC router (.1), the Amazon DNS server (.2), one for future use (.3) and the last address (reference S313). A /24 therefore has 256 − 5 = 251 usable addresses, and a /28, the smallest allowed, has 16 − 5 = 11. Subnets can be between /16 and /28.

## Containers, ports and loopback

Docker publishes ports to all host addresses, 0.0.0.0 and [::], unless you name one, and its documentation says that publishing container ports is insecure by default. `-p 127.0.0.1:8080:80` limits a published port to the Docker host itself (reference S314). A process inside a container or network namespace that listens on 127.0.0.1 listens on that namespace's own loopback, which the host cannot reach.

## How Kubernetes NetworkPolicy combines

A pod that no policy selects accepts all inbound connections and may make any outbound ones. A pod becomes isolated for ingress, or for egress, when any policy that selects it lists that direction in `policyTypes`. Policies are additive: the allowed connections are the union of every applicable policy, so the order of evaluation does not matter and no policy can take away what another grants. A connection between two pods needs both the source pod's egress and the destination pod's ingress to allow it. And creating a policy without a network plugin that implements it has no effect (reference S75).

## Worked example

An application pod can reach an external database but should not accept requests from unrelated workloads. A policy must describe the intended sources and ports, and the cluster networking must implement that policy. A successful YAML apply command proves the API accepted the object, not that the intended security outcome holds.

A minimal policy for this case lets only pods labeled `app: frontend` reach the `app: api` pods on TCP 8080. It was not applied to a cluster for the course.

```yaml
apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-from-frontend
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes:
  - Ingress
  ingress:
  - from:
    - podSelector:
        matchLabels:
          app: frontend
    ports:
    - protocol: TCP
      port: 8080
```

If the api pods also get an egress policy, it must allow DNS to the cluster resolver and the database, or the application fails in ways that look like an outage rather than a policy.


## Lab: a namespace's own loopback, and a stateless rule that forgets replies

Run this as root in the disposable VM from the `labkit` directory. A network namespace is the same isolation a container's network uses, so the routed lab can show both points without Docker.

```sh
python3 labs/netlab.py up
ip netns exec vn-server python3 labs/local_service.py --host 127.0.0.1 --port 8090 &
until ip netns exec vn-server curl -s -o /dev/null -m 1 http://127.0.0.1:8090/health; do sleep 1; done
ip netns exec vn-server curl -s http://127.0.0.1:8090/health; echo
curl -s -m 2 -o /dev/null -w '%{exitcode}\n' http://127.0.0.1:8090/health
ip netns exec vn-client curl -s -m 2 -o /dev/null -w '%{exitcode}\n' http://10.20.0.10:8090/health
kill $!
ip netns exec vn-server python3 labs/local_service.py --host 10.20.0.10 --port 8091 &
until ip netns exec vn-client curl -s -o /dev/null -m 1 http://10.20.0.10:8091/health; do sleep 1; done
ip netns exec vn-router nft -f - <<'EOF'
table inet vn_nacl {
  chain forward {
    type filter hook forward priority 0; policy drop;
    iifname "lan0" ip saddr 10.10.0.0/24 ip daddr 10.20.0.10 tcp dport 8091 accept
  }
}
EOF
ip netns exec vn-client curl -s -m 3 -o /dev/null -w '%{exitcode}\n' http://10.20.0.10:8091/health
ip netns exec vn-router nft add rule inet vn_nacl forward iifname "lan1" ip saddr 10.20.0.10 tcp sport 8091 ip daddr 10.10.0.0/24 tcp dport 1024-65535 accept
ip netns exec vn-client curl -s -m 3 http://10.20.0.10:8091/health; echo
ip netns exec vn-client sysctl net.ipv4.ip_local_port_range
kill $!
python3 labs/netlab.py down
```

When this lab was run for the course, on an IPv4-only copy of the routed topology, the service bound to 127.0.0.1 inside vn-server answered there, while curl on the host's own loopback and from vn-client both exited with status 7, could not connect. With only the inbound rule on a drop policy, curl exited with 28, a timeout: the connection could not complete because nothing let the server's replies back through. After the return rule for ports 1024 to 65535 was added, the request succeeded. vn-client's ephemeral range was 32768 to 60999. That is a network ACL in miniature; [lesson 25](#lesson/25) shows the stateful version, which is how a security group behaves.

## Practice

Complete Lab 18's cloud and container design review. Trace a request through public listener, load balancer, private application and database. Mark route tables, policy objects and return paths. Keep the exercise on paper or in an isolated test account with explicit cleanup; no cloud purchase is required.

For a /26 and a /27 subnet in AWS, work out how many addresses you can actually assign. Then write the outbound network ACL rule a web server on TCP 443 needs for Linux clients.


## Common mistake

A "private subnet" label does not define every reachable path. Read the actual route and policy configuration.

## Evidence to keep

A service-path diagram and an enforcement test matrix. Reading: S73, S74, S75, S76. Further reading: S312, S313, S314.
