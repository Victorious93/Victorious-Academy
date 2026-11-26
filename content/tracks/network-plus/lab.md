---
{
  "title": "Lab: design, build and verify a small subnetted network",
  "minutes": 120
}
---

## Goal

Plan a VLSM address scheme, build it in a simulator or with Linux network namespaces, and prove that routing and addressing work with evidence.

## Safety and scope

Use a simulator (Cisco Packet Tracer, GNS3, or similar), or Linux network namespaces on a VM that you own. Do not change your real home or work network.

## Steps

1. **Requirements.** Starting from 192.168.50.0/24, you need LAN A with 60 hosts, LAN B with 28 hosts, LAN C with 12 hosts, and a router-to-router link.
2. **Plan largest first.** LAN A /26 (192.168.50.0), LAN B /27 (192.168.50.64), LAN C /28 (192.168.50.96), link /30 (192.168.50.112). For each, write network, mask, first and last usable address, and broadcast. Check there is no overlap.
3. **Build.** Create one router with an interface in each LAN and a host in each LAN. In Linux namespaces: `sudo ip netns add hostA`, create `veth` pairs, assign addresses with `ip addr add`, bring links up, enable forwarding with `sysctl -w net.ipv4.ip_forward=1` inside the router namespace, and set default routes on hosts.
4. **Verify bottom-up.** Ping the local gateway, then a host in another LAN, then run `traceroute` between LANs. Save outputs.
5. **Break it.** Remove a default route on one host. Predict the symptom, observe it, and fix it.
6. **Summarise.** Work out the summary route that covers LAN A, B and C together, and confirm it with your own arithmetic.
7. **Document.** Draw the topology and add your address table.

## Check your result

- Every host can reach every other host and `traceroute` shows the router.
- Your table passes a second reader's check for overlaps.
- You can explain which layer each of your tests proves.

## Clean up

Delete the namespaces (`sudo ip netns del name`) or close the simulator. Save the diagram and address table.
