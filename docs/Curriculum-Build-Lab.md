# Build Lab: Victorious Academy curriculum

This roadmap extends the existing offline Academy. Its ESP32, Raspberry Pi, PC Building, A+, Network+ and AI tracks already exist. Add projects and deeper material there rather than duplicating those courses. Electronics/PCB, Homelab and objective-mapped CCNA are proposed new tracks, not features in the current APK.

| Track | Learning sequence | What you build and prove |
|---|---|---|
| Electronics & PCB | Voltage, current, resistance, meters, breadboards, switches, transistors, GPIO protection, schematics, footprints, ERC and DRC | Design an LED/button board in KiCad. Match each footprint to the part datasheet, clear or explain each rule finding, and inspect the Gerbers before any fabrication. Start with the virtual lab below. |
| ESP32 | Pinout and 3.3 V logic, debounce, ADC, I²C sensor, MQTT, reconnect behavior, power budget | Make a room sensor. Prove readings recover after a restart and that the dashboard marks missing data as stale. Later: low-power logger and battery-life estimate. |
| Raspberry Pi | Headless Linux, storage, systemd, local services, networking, backup and restore | Receive the ESP32's data on a local Pi dashboard. Restore its config and sample data after a simulated disk loss. Pi 5 can be the primary lab board; Pi Zero 2 W can be a small sensor gateway. |
| PC Building & Support | Parts compatibility, safe assembly, UEFI, storage, Linux/Windows setup, thermals, troubleshooting | Produce a parts list with compatibility evidence, a first-boot checklist and a diagnostic log. Optional VM track for learners without spare hardware. |
| CCNA prep | Network fundamentals, network access, IP connectivity, IP services, security fundamentals, automation and programmability | Build an isolated branch-office topology. Add VLANs, inter-VLAN routing, IPv4/IPv6, OSPF and selected IP services. Break one link or configuration item and document how you found and fixed it. |
| Practical AI | Model basics, prompting, local inference, retrieval and citations, evaluation, scoped tool use, human approvals | Build a local assistant that answers from your own lab manuals. Test known answers, unsupported questions and whether citations point to the right passage. Keep it read-only. |
| Homelab | VMs vs. containers, local DNS, monitoring, backups, isolated networks and trusted remote access | Run a private dashboard and a small service. Make it survive a restart and restore data into another instance. Later projects: Home Assistant with opt-in sensors and local media/file services. |

## Build order

1. **Electronics first:** teach circuit reading and fault finding without requiring a parts purchase. Add a KiCad schematic-to-board project after the core breadboard lessons.
2. **One project across three tracks:** ESP32 measures temperature, Raspberry Pi hosts the dashboard, homelab lessons cover isolation and recovery. Provide sample readings so every stage has a hardware-free path.
3. **CCNA and PC lanes:** reuse existing networking and PC material through links, then add missing lessons and original practical assessments. Pin the Cisco exam version and verify every objective against Cisco's official blueprint before claiming full coverage. No exam dumps, affiliation, or guaranteed pass.
4. **Local AI capstone:** build a manual-based assistant, benchmark one local model, and compare quality and memory use with results from a fixed question set.

Every shipped module should have an offline lesson, a lab, a short troubleshooting exercise and an answer key. Label evidence separately: desk-checked, simulated, or verified on actual hardware. Use original or properly licensed content. Labs default to USB-powered low-voltage circuits, disposable virtual networks, synthetic data, and services kept off the public internet.

## First lab: predict and diagnose a status LED (no hardware needed)

**In the app:** Practice Labs → Diagnose a status LED. Use the resistor selector and disconnect the return path to check your predictions. The diagram uses the bundled Konva library and the controls work offline.

**Goal:** Draw a complete circuit, predict the current, and explain an open circuit. Use paper or any circuit sketching tool. Treat the source as an ideal 3.3 V supply and the red LED forward drop as 2.0 V for the exercise; real LEDs vary. This is a supply circuit, not an instruction to wire it to a board's GPIO.

1. Draw the 3.3 V source, a 330 Ω resistor, a red LED and ground in one series loop. Point the LED anode toward the positive supply and its cathode toward ground.
2. Mark the expected voltage across the resistor: 3.3 V − 2.0 V. Divide by 330 Ω to estimate current.
3. Redraw it with a 1 kΩ resistor. Predict the new current and how brightness will tend to change.
4. Draw a break in the return path. Explain why the LED is now dark even though the supply still shows 3.3 V.
5. Optional later bench check: check the part datasheet and supply first. Disconnect power before rewiring or using continuity mode. Measure across the resistor with the meter in **voltage** mode; calculate current from that value. Do not put a meter in current mode across the supply.

**Answer key:** 1.3 V across the 330 Ω resistor, approximately 3.9 mA. With 1 kΩ, approximately 1.3 mA under the same simplified assumptions, typically dimmer. An open return breaks the loop, so steady current is zero. A pass is a correctly labeled sketch, both calculations, and a correct explanation of the fault. Actual hardware results must be recorded separately.

## Source anchors

- [KiCad: schematic-to-PCB walkthrough](https://docs.kicad.org/9.0/en/getting_started_in_kicad/getting_started_in_kicad.html)
- [Espressif: ESP32-DevKitC hardware guide](https://docs.espressif.com/projects/esp-dev-kits/en/latest/esp32/esp32-devkitc/user_guide.html)
- [Raspberry Pi: board and GPIO documentation](https://www.raspberrypi.com/documentation/computers/raspberry-pi.html)
- [Cisco: CCNA 200-301 v1.1 blueprint](https://learningcontent.cisco.com/documents/marketing/exam-topics/200-301-CCNA-v1.1.pdf) (planning reference; recheck before publication)

## Mobile AI lab · reading benchmark evidence

Planned · 26 December 2026 · [Fleet comparison protocol](https://github.com/Victorious93/fleet-manifest/blob/main/docs/specs/MOBILE_AI.md)

- [ ] Extend the AI track after lesson 12 with a guided comparison of two small models. Explain quantization, context memory and why a file’s disk size differs from runtime RAM.
- [ ] Use the shared synthetic trial sheet. Ask learners to spot a fast model that missed the requested answer, distinguish unsupported from failed, and identify a missing sample. Compare like-for-like thermal and memory readings.
- [ ] Add a privacy exercise on phone-only versus paired PC processing. Pass when the learner can explain why a forbidden route remains ineligible even with better timings. Provide an offline worksheet and answer key.
