# Welcome to Victorious Networking Academy

This course teaches you to explain, build, troubleshoot and improve networks. You start with two devices sharing a message. You finish with a documented network design, an isolated test environment, an incident investigation and a hardware integration project. The same lessons appear in the ebook and learning app.

The course is written for a learner with no networking background. Read the early lessons in order. Later lessons introduce professional decisions as well as commands: how to choose a design, how to prove it works, how to recognize incomplete evidence and how to recover when a change fails. Networking is larger than any one book; advanced topics here establish a practical foundation for deeper specialization and supervised operational experience.

Work attribution: Victorious. Brand: Victorious Framework. Independent educational material; product names identify the equipment discussed and do not imply vendor endorsement. Edition 1.0, prepared November 20, 2026. Protocol references and vendor documentation are listed by lesson. Hardware capabilities vary by revision and firmware.

## How to use the course

For each lesson, read the explanation, work the example on paper, complete the practice and answer the quiz without looking at its explanation. Keep a lab journal containing your prediction, commands, observations and conclusion. Revisit a lesson when you can repeat a command but cannot explain the result. Use the infographics to recall relationships, then return to the text for qualifications.

The suggested pace is 36 weeks at 8 to 10 hours per week, an estimate rather than a completion guarantee. Weeks 1 to 21 cover the core networking track. Weeks 22 to 24 cover Kali workflows; 25 to 27 cover Pi and ESP32; 28 to 30 cover radio; 31 to 36 cover Hak5 and the portfolio. An experienced learner can skip a level after passing its practical gate. A new learner should budget extra repetition. The six companion videos teach selected concepts; the ebook contains the full course.

## The twelve levels

  ----------------------------------------------------------------------------------------------------------
  Level                   Lessons                 Outcome
  ----------------------- ----------------------- ----------------------------------------------------------
  1 Connections           01 to 06                Describe devices, links, packets and evidence

  2 Addressing            07 to 12                Calculate IPv4 subnets and trace IPv6 paths

  3 Local networks        13 to 18                Explain switching, VLANs, Wi-Fi and DHCP

  4 Applications          19 to 24                Diagnose DNS, transport, web and NAT problems

  5 Operations            25 to 30                Apply policy and measure network behavior

  6 Advanced networks     31 to 36                Understand dynamic routing, overlays and automation

  7 Engineering           37 to 42                Design, validate and defend a complete solution

  8 Kali Linux            43 to 48                Run bounded assessments and interpret their evidence

  9 Embedded systems      49 to 54                Connect Raspberry Pi and ESP32 services reliably

  10 Radio and HackRF     55 to 60                Understand RF and perform controlled receive experiments

  11 Hak5 foundations     61 to 66                Identify and operate WiFi and USB tool families

  12 Hak5 practice        67 to 72                Plan inline, remote-management and mixed-hardware labs
  ----------------------------------------------------------------------------------------------------------

## Equipment and practice environments

Start with a computer, a terminal and Python 3. No dedicated networking hardware is needed for the calculation tools, packet-file exercises, quizzes and design work. The main networking lab uses a disposable Ubuntu 24.04 or newer VM with administrator access and Linux network namespaces. Kali can be a separate VM. Prefer an isolated internal virtual network with no bridge to your home LAN. A package download requires internet access; subsequent offline work uses installed tools and bundled materials.

On a machine with about 8 GB RAM, run one small VM at a time. Do not allocate all host memory. A Pi Zero 2 W is useful as a small service endpoint; a Pi 5 can host more services, but it is optional. Android can read the course and observe its own connection information. A rooted phone, specialized wireless adapter or radio is needed only for particular optional exercises. A browser simulator does not replace a physical RF or USB experiment.

Install the base Ubuntu lab dependencies inside the disposable VM:

``` bash
sudo apt update
sudo apt install iproute2 iputils-ping python3 curl dnsutils \
  tcpdump traceroute iperf3 nftables openssl
```

Read the toolkit README before running privileged labs. The toolkit creates three specifically named namespaces, moves virtual interfaces into them and changes forwarding only inside its router namespace. It does not require changing the host's default route. Cleanup deletes only the course resources it owns. If namespaces or administrator access are unavailable, use the bundled packet file and calculation activities until you have a suitable VM.

## The evidence standard

Prediction is what you expect. Observation is what a tool actually showed at a stated time and location. Inference is your explanation of those observations. Keep them separate. A listening socket is not proof of remote reachability; a successful ping is not proof that an application is healthy. A product manual is evidence of a documented feature, not proof that your individual unit works.

The app records study progress on the device. Marking a lesson complete is a study action, not a certification. Export progress regularly if you want a backup. Do not put credentials, real customer captures or sensitive client information into learning notes. A portfolio should contain sanitized evidence from practice systems.

## Assessment and completion

Lessons 1 to 12 have six quiz questions each, lessons 13 to 18 have eight or nine, lessons 19 to 24 have nine or ten, lessons 25 to 48 have nine, and lessons 49 to 72 have three. The study guide describes a practical gate for each level; the gates are self-checks that help you choose where to start, and the app does not lock any lesson behind them. There are also 24 guided labs and a 30-question final assessment. Recommended completion: at least 80 percent on the quizzes and final assessment, every core lab completed with evidence, and at least 80 out of 100 on the capstone rubric. These are course standards, not an accredited degree or a claim of professional certification. Practical skill is demonstrated through reproducible outcomes and explanations.

Begin each hands-on activity with the named practice target and an agreed scope. RF work in this course uses synthetic signals, receive-only observation or a properly attenuated, enclosed test setup. USB demonstrations type visible text into a practice editor. Radio emission, electrical compatibility and firmware recovery have specific constraints explained where they affect the exercise.

## What is verified in this edition

The release notes distinguish content checks, automated calculation and app checks, rendered video checks, and experiments that require equipment. Example command output is illustrative unless labeled as an observed release check. The course does not claim that a physical HackRF, ESP32, Raspberry Pi or Hak5 unit was connected during its production. Consult the included verification report for the actual checks performed.
