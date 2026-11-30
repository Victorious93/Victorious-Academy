---
{
  "title": "Build and verify a narrow tunnel",
  "minutes": 60
}
---

## Goal

Create a WireGuard split tunnel on two owned Linux VMs and prove that a peer change is reflected in the running and saved state.

## Safety and scope

Use only the two VMs you own or have written permission to administer. Use a host-only virtual network, keep a console open, and generate separate keys for the lab.

## Steps

1. List the underlay, overlay, and allowed host routes from [lesson 1](#track/wireguard/1).
2. Configure the temporary interface using [lesson 2](#track/wireguard/2). Verify the underlay and overlay routes separately.
3. Generate an authorized test packet and observe the handshake and return traffic.
4. Plan or perform the dedicated peer change from [lesson 4](#track/wireguard/4). Use the console for live changes and keep the original evidence private.

Make an address table before starting the interfaces. Give A and B both a transport address and a tunnel address. Write the expected output device for each remote destination. Before enabling anything, inspect the owner's existing routes and check that your proposed host routes have no conflicts. The exact test source and destination matter more than the fact that the application shows an enabled tunnel.

For the live portion, choose one direction and record the route and handshake before and after a small test packet. Repeat in the other direction. If the selected route points somewhere unexpected, review the host prefix before changing keys. If a handshake appears, check the chosen application or ICMP result separately. Keep the spoken or written evidence limited to public identifiers.

For the key-change portion, keep the console open and note which identity should remain. Mark any case you only completed on paper as a simulated verification and state which hardware test it would still require.

## Check your result

Record the expected interface, handshake, and application or ICMP result. Verify the running and persisted peer identities after the change.

## Clean up

Bring down the temporary lab interface on both consoles. This disconnects the overlay. Keep your key files in a protected directory if preserving the lab.
