---
{
  "id": 7,
  "title": "Cloud, virtualisation and modern network design",
  "tier": "Pro",
  "quiz": [
    {
      "question": "What does IaaS mean?",
      "options": [
        "The provider runs your application entirely",
        "The provider supplies infrastructure while you manage the OS and above",
        "The provider supplies only email"
      ],
      "answer": 1,
      "explanation": "IaaS gives you virtual infrastructure to configure."
    },
    {
      "question": "Which separates control from forwarding?",
      "options": [
        "STP",
        "PoE",
        "SDN"
      ],
      "answer": 2,
      "explanation": "Software-defined networking centralises decisions and distributes forwarding."
    },
    {
      "question": "What does a NAT gateway provide in a cloud VPC?",
      "options": [
        "Outbound access for private subnets without inbound exposure",
        "Faster storage",
        "DNS encryption"
      ],
      "answer": 0,
      "explanation": "It lets private instances reach out without being reachable from outside."
    },
    {
      "question": "What is infrastructure as code?",
      "options": [
        "Writing network cables as scripts",
        "Defining infrastructure in version-controlled files",
        "A type of firewall"
      ],
      "answer": 1,
      "explanation": "IaC makes builds repeatable and reviewable."
    },
    {
      "question": "Under shared responsibility, who secures your data and configuration in the cloud?",
      "options": [
        "Only the provider",
        "Nobody",
        "You do"
      ],
      "answer": 2,
      "explanation": "Providers secure the platform; customers secure their use of it."
    },
    {
      "question": "What can a layer 7 load balancer do that a layer 4 one cannot?",
      "options": [
        "Route by HTTP path or header",
        "Forward by IP and port",
        "Assign MAC addresses"
      ],
      "answer": 0,
      "explanation": "It inspects application content to make routing decisions."
    },
    {
      "question": "What does ZTNA grant access to?",
      "options": [
        "The whole internal network",
        "A specific application after verifying user and device",
        "Only guests"
      ],
      "answer": 1,
      "explanation": "Zero trust grants least-privilege access per application."
    }
  ]
}
---

## In plain words

The cloud is renting a furnished office instead of building one. You still decide who gets keys and which doors stay locked, and a design that is written as code can be rebuilt on demand.

## Learn

Modern networks extend into the cloud and into software. The exam, and real jobs, expect fluency in the vocabulary and the design trade-offs. See [cloud, containers and network policy](#lesson/35) and [WANs, overlays and SDN](#lesson/33).

**Cloud models.** **IaaS** (you manage the OS and above), **PaaS** (you manage applications), **SaaS** (you consume software). The **shared responsibility model** says the provider secures the underlying cloud and you secure what you put in it. Deployment types: public, private, hybrid, community.

**Cloud networking.** A **virtual private cloud (VPC/VNet)** is your isolated network inside a provider. You define **subnets** (public or private), **route tables**, **security groups** (stateful, per-instance) and **network ACLs** (often stateless, per-subnet), an **internet gateway** for public access and **NAT gateway** for outbound-only access from private subnets. Connect to on-premises through a **VPN** or a dedicated private link. **Peering** and **transit gateways** connect VPCs.

**Software-defined networking (SDN)** separates the **control plane** (decisions) from the **data plane** (forwarding), managed centrally through APIs. **SD-WAN** applies the idea to branch connectivity, steering traffic across internet and private links by policy. **Infrastructure as code** (Terraform, Ansible) describes networks in version-controlled files so builds are repeatable and reviewable. **Overlays** like **VXLAN** carry layer 2 networks over layer 3 for data centres.

**Virtualisation.** A **hypervisor** runs virtual machines with **virtual switches** and virtual NICs; containers share the host kernel and use virtual networks and policies.

## Worked example

Design a small web application in the cloud: a public subnet holding a load balancer, private subnets holding application servers and a database, security groups allowing only load balancer to application and application to database, outbound updates through a NAT gateway, and logging enabled. Draw it, then ask "what is reachable from the internet?" and verify it matches your intent.

## Going deeper: load balancing, edge services and zero trust

**Load balancers** spread traffic across servers. A **layer 4** balancer decides by IP and port and is fast; a **layer 7** balancer reads the application request (for example HTTP paths or headers) and can route and terminate TLS. A **CDN** caches content at locations near users to cut latency, and **DNS** can steer users by geography or health.

Cloud connectivity comes in two broad forms: over the public internet with an encrypted **VPN**, or a dedicated private circuit from a provider, which offers more predictable performance. **Peering** joins two virtual networks and **transit gateways** connect many.

Security models are shifting. **Zero trust network access (ZTNA)** grants access to a specific application after verifying user and device each time, instead of placing the user on a whole network like a traditional VPN. **SASE** combines wide-area networking with cloud-delivered security functions. In containerised environments, **network policies** decide which pods may talk to which, and **service meshes** add encrypted service-to-service traffic and observability. The common thread: assume the network is hostile, identify everything, and give the least access that works.

## Practice

1. Explain shared responsibility using one IaaS example.
2. List the differences between a security group and a network ACL.
3. Write the Terraform-style resources you would need for a VPC, two subnets and a route table, even as pseudocode.

## Common mistake

Opening a database to the internet "temporarily". Temporary exposure is how many breaches begin. Keep data tiers private and reach them through controlled paths.
