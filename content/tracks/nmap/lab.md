---
{
  "title": "Verify an exposure baseline on loopback",
  "minutes": 35
}
---

## Goal

Create a before, running, and after inventory for a harmless service you control.

## Safety and scope

Use equipment you own or have written permission to inventory. Keep the lab target at IPv4 loopback and the port list at two known high ports.

## Steps

1. Preview the sole target using [lesson 1](#track/nmap/1).
2. Measure both ports before starting the temporary fixture from [lesson 2](#track/nmap/2). Save the original result.
3. Start the loopback fixture, verify its HTTP marker, and save a second XML snapshot.
4. Stop it, repeat the measurement, and compare the rows using [lesson 3](#track/nmap/3). Use [Nmap inventory comparison](#inventory) to compare the baseline with the running snapshot, then with the cleanup snapshot.

Before each run, write the approved source, address family, target, and ports in a worksheet. Use the same options for the three measurements. Add distinct XML output files, such as nmap-baseline.xml, nmap-running.xml, and nmap-cleanup.xml. Check that no existing program owns those two ports before starting your fixture. Choose a different unused pair if needed and use it for all three measurements.

After each run, note the timestamp and state for both ports. Match records by protocol, port, and address. Record the successful application marker only during the running stage. A closed result after cleanup answers a specific question about the tested address and time. Preserve a separate note if the tool summarizes states and a detailed port row is absent.

If the live command is unavailable, use the three observations from lesson 4 and write a synthetic verification. Mark the result simulated and keep the same expected, observed, and evidence fields.

## Check your result

The fixture port starts closed, becomes open with the expected marker, and returns to closed. The second port provides a control.

## Clean up

Stop only the temporary foreground server and keep the inventory files with your private lab notes.
