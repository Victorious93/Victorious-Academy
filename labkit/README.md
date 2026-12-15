# Victorious Networking Academy practice kit

Read the ebook's matching lesson before each activity. This kit contains the lab
scripts, not a Kali image, vendor firmware, paid licenses or a finished hardware
deployment. Python tools use Python 3's standard library. The synthetic RF tool
also uses only the standard library. The optional Scapy exercise needs Scapy.

Use a disposable Ubuntu VM with console access for privileged network exercises.
Run commands from this extracted kit directory. No normal host interface, default
route or persistent network file needs changing for the namespace topology.
Do not substitute `ip netns delete --all` or a host-wide firewall flush for cleanup.

## Start the software network

Install the base packages described in the ebook, then:

```bash
python3 labs/netlab.py plan
sudo python3 labs/netlab.py up
sudo python3 labs/netlab.py status
sudo python3 labs/netlab.py test
sudo python3 labs/netlab.py server
```

The last command runs the teaching service in the foreground. Leave that terminal
open and use another terminal for tests:

```bash
sudo ip netns exec vn-client curl --max-time 3 \
  http://10.20.0.10:8080/health
```

The expected JSON contains `victorious-course-ok`. `netlab.py test` checks IPv4
and IPv6 ICMP paths, while the HTTP example uses IPv4. IPv6 HTTP would require a
separate IPv6 listener; the current teaching service intentionally binds its
stated IPv4 address. Do not claim that an IPv6 ping tested IPv6 HTTP.

## Remove the lab

Stop foreground tools with Ctrl-C. The following command terminates processes in
the namespaces created and recorded by this kit, deletes those namespaces and
removes its ownership record. It refuses mutation without that record.

```bash
sudo python3 labs/netlab.py down
```

The setup refuses pre-existing course namespace or temporary-interface names.
It uses `/run/victorious-academy-netlab` as a root-owned record. A restricted
container may lack namespace privileges even for root. Use a full Linux VM rather
than weakening the host's security to run this teaching lab.

## Lab scenarios (lessons 13 to 15 and 22)

`netlab.py` can build one scenario at a time instead of the routed lab. Each uses only network
namespaces and veth pairs and records ownership the same way, so `down` removes it.

```bash
python3 labs/netlab.py plan --scenario switch
sudo python3 labs/netlab.py up --scenario switch   # bridge br0 in vn-sw, hosts vn-ha/hb/hc
sudo python3 labs/netlab.py status                 # the bridge forwarding table
sudo python3 labs/netlab.py test                   # A pings B and C
sudo python3 labs/netlab.py down
```

* `switch`: one bridge and three hosts (02:00:00:00:09:01-03, 10.9.0.1-3/24) for MAC learning and flooding.
* `vlan`: the same with bridge VLAN filtering, A and B in VLAN 10 and C in VLAN 20. It needs kernel
  support for bridge VLAN filtering; without it `up` fails and removes what it created. This scenario
  has not been run successfully by the course yet, because the build environment lacked that support.
* `stp`: three bridges in a triangle with spanning tree on, and hosts 10.9.1.1 and 10.9.1.3. Ports need
  about 30 seconds (two 15-second forward delays) before they forward; `status` shows each port's state.

* `nat` (lesson 22, needs nftables and kernel connection tracking): inside clients 10.30.0.11 and 10.30.0.12 behind router `vn-nat`, which masquerades on `wan0` (198.51.100.1) with a forward policy of drop, and an outside host `vn-out` at 198.51.100.20 (documentation addresses). `test` connects both clients from the same source port to a web server on the outside host and prints each translated tuple from the router's connection-tracking table; `status` prints the nftables ruleset and the table.

Never attach these bridges to a physical or Wi-Fi interface. Only one scenario can exist at a time.

## Synthetic DHCP capture (lesson 18)

`labs/data/synthetic-dhcp.pcap` holds one constructed DHCPv4 lease: Discover, Offer, Request and Ack,
then a renewal at T1 (43,200 seconds into an 86,400-second lease). It uses documentation addresses and
locally administered MAC addresses, and `synthetic-dhcp.json` describes it. Rebuild it, byte for byte,
with `python3 labs/make_synthetic_dhcp.py`. Open it with Wireshark, or `tshark -r labs/data/synthetic-dhcp.pcap`.

## Offline utilities

```bash
python3 tools/netcalc.py subnet 192.168.50.77/26
python3 tools/netcalc.py overlap 10.0.0.0/24 10.0.1.0/24
python3 tools/netcalc.py lookup 10.20.4.9 10.0.0.0/8=A 10.20.0.0/16=B 0.0.0.0/0=C
python3 tools/netcalc.py transfer 100 20
python3 tools/netcalc.py bdp 20 50
python3 tools/netcalc.py iq 8 1
python3 tools/toy_hash.py --compare
python3 tools/rf_synthetic.py
```

The RF tool creates explicitly synthetic IQ and SVG files only. It never opens a
radio. The bundled PCAP is explicitly synthetic as well. See its JSON metadata.

## Local HTTP and DNS fixtures

```bash
python3 labs/local_service.py
```

In another terminal:

```bash
python3 tools/collector.py http://127.0.0.1:8765/health --count 3
curl -i --max-time 3 http://127.0.0.1:8765/missing
```

Use Ctrl-C to stop the server. The teaching HTTP endpoint has no authentication
and binds loopback by default. The collector does not follow redirects or use a
system HTTP proxy and accepts only literal loopback/RFC 1918 targets. You remain
responsible for choosing your own isolated endpoint.

```bash
python3 labs/dns_fixture.py
```

Then query from the same host network context:

```bash
dig @127.0.0.1 -p 1053 course.test A
dig @127.0.0.1 -p 1053 missing.test A
```

This is a deliberately UDP-only, non-recursive, loopback teaching responder. It
is not a replacement for a production DNS service with TCP and full protocol
behavior. Stop it with Ctrl-C.

## Local certificate inspection

With OpenSSL 3 installed, run in a disposable working directory:

```bash
python3 labs/certificate_exercise.py
openssl x509 -in practice-course-test.crt -noout -subject -issuer -dates -ext subjectAltName
```

The script creates a fresh self-signed one-day teaching certificate for
`course.test`, prints its identity and dates, saves only the public certificate,
and deletes its temporary private key. It does not add a trust anchor or run a
TLS service. Compare the subject alternative name with the intended name.
Remove the generated public certificate when the exercise is finished.

## Pi service deployment

Only on a spare Pi image or disposable VM, review and run:

```bash
sudo useradd --system --no-create-home --shell /usr/sbin/nologin vncourse
sudo install -d -m 755 /opt/vn-course
sudo install -m 644 labs/local_service.py /opt/vn-course/local_service.py
sudo install -m 644 pi/course-service.service /etc/systemd/system/vncourse.service
sudo systemctl daemon-reload
sudo systemctl enable --now vncourse
systemctl status vncourse --no-pager
```

If the account or destination already exists, inspect it first; do not overwrite
an unrelated deployment. Use the ebook's SSH local-forward example for access.
To remove this practice service, stop and disable `vncourse`, remove only its
unit and installed source after checking ownership, and run `daemon-reload`.
Do not delete an account or directory that another project now uses.

## ESP32 and Hak5

Copy `esp32/network_health/secrets.example.h` to `secrets.h` locally and fill it
with a disposable test SSID. Select your exact board in the officially installed
Arduino-ESP32 environment. This release contains the source; hardware compilation
and flashing status are reported separately in the verification report.

The Hak5 examples are visible editor-only HID demonstrations. Use the matching
vendor compiler/device workflow, keyboard layout and firmware documentation.
They are not host shell scripts or firmware images. Manuals and recovery entry
points are linked in the course bibliography and catalog appendix.
