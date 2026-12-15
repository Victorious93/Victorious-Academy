# Optional FRRouting VM pair

These are complete small integrated FRR configuration examples, not a claim of a
tested physical router deployment. Use two disposable Ubuntu VMs on one isolated
internal virtual network, with console access. Do not connect their BGP sessions
to any external router. Record the installed FRR version.

Each VM needs one lab interface plus loopback. Identify the actual lab interface
with `ip -br link`. The files use `eth0` as the lab interface; replace that name
consistently in the configuration if yours differs. Do not use an internet-facing
management interface in place of the isolated lab interface.

R1: lab address 10.255.0.1/30, loopback 10.61.1.1/32.
R2: lab address 10.255.0.2/30, loopback 10.62.2.2/32.

On each VM install `frr` using its supported distribution package. Enable zebra
and the chosen protocol daemon through that package's `/etc/frr/daemons` file.
Use only OSPF or only BGP for the first experiment; the files are separate
alternatives, not a request to merge all routing at once. Save the original
configuration and follow the installed package's integrated-configuration and
permissions conventions before starting/restarting the service.

On R1, after confirming the interface is really named eth0:

```bash
sudo ip address add 10.255.0.1/30 dev eth0
sudo ip link set eth0 up
sudo ip address add 10.61.1.1/32 dev lo
```

On R2:

```bash
sudo ip address add 10.255.0.2/30 dev eth0
sudo ip link set eth0 up
sudo ip address add 10.62.2.2/32 dev lo
```

These are runtime settings for a disposable lab, not persistent deployment
instructions. Install the matching `ospf-r1.conf` and `ospf-r2.conf`, or the BGP
pair, as each VM's integrated FRR config through the documented package workflow.
Do not replace configuration on a router with unrelated existing work.

In FRR's `vtysh` console, check:

```text
show version
show ip ospf neighbor
show ip ospf database
show ip route
```

For the BGP alternative:

```text
show bgp ipv4 unicast summary
show bgp ipv4 unicast
show ip route
```

Expected OSPF result: adjacency on the isolated point-to-point link and a learned
remote loopback route. Expected BGP result: session between private ASNs 65001
and 65002, each importing only the other's exact /32. Verify next-hop resolution
and kernel installation separately. Restrictive policies are intentional.

The examples do not enable forwarding for general transit; this first exercise
tests reachability of the routers' own loopbacks. A larger routed topology needs
explicit forwarding, firewall and return-path design. Clean up by reverting or
deleting only these disposable VMs, or restoring the saved configuration and
removing just the addresses added in this lab.
