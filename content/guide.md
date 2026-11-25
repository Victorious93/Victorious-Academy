# Study plan and practical gates

## Suggested 36 week schedule

This schedule assumes about 8 to 10 hours of study and practice per week. It is an estimate. Spend extra time where you cannot explain a result, and use the gates to choose an appropriate entry point. You can study the software course without buying the optional hardware.

  ----------------------------------------------------------------------------------------------------
  Weeks                   Lessons                 Main evidence
  ----------------------- ----------------------- ----------------------------------------------------
  1 to 3                  01 to 06                Topology, units and lab journal

  4 to 6                  07 to 12                Addressing plan and isolated dual-stack paths

  7 to 9                  13 to 18                VLAN, loop-control, Wi-Fi and DHCP design

  10 to 12                19 to 24                DNS-to-HTTP explanation and fault diagnosis

  13 to 15                25 to 30                Policy, performance, monitoring and restore

  16 to 18                31 to 36                Routing, overlay, cloud and automation reviews

  19 to 21                37 to 42                Requirements, incident and core capstone

  22 to 24                43 to 48                Kali lab workflow and assessment report

  25 to 27                49 to 54                Pi or ESP32 endpoint and recovery

  28 to 30                55 to 60                IQ, RF calculations and receive/synthetic analysis

  31 to 33                61 to 66                Hak5 model map and bounded USB/Wi-Fi workflow

  34 to 36                67 to 72                Inline/management project and final portfolio
  ----------------------------------------------------------------------------------------------------

## A weekly study pattern

Read two lessons and explain each in your own words. Complete their quizzes without the answer key. Reserve a separate session for a lab or design activity. Finish with a short review of mistakes and a journal entry connecting the new material to an earlier lesson. Watch a companion video before a related lab or when a diagram needs explanation; the videos cover selected topics rather than every lesson.

## Gate 1 Connections

Explain local versus upstream access, convert bytes and bits correctly, and identify each role in a small topology. Pass when the drawing and units are correct and a diagnostic test distinguishes two hypotheses. Evidence: Lab 01.

## Gate 2 Addressing

Calculate conventional and point-to-point subnet cases, produce a non-overlapping plan and trace both IPv4 and IPv6 next hops. Pass when calculations agree with an independent check and the configured software lab produces its stated results. Evidence: Labs 02 to 05, with unavailable live privileges clearly marked.

## Gate 3 Local networks

Predict bridge learning, identify a trunk mismatch and show a loop-free topology. Explain association, address acquisition and a DHCP relay. Pass when each predicted forwarding domain matches the design. Evidence: Labs 06 and 07 plus the wireless baseline.

## Gate 4 Applications

Explain DNS, transport, TLS and HTTP as separate stages. Diagnose a missing route and an absent listener. Pass when the same known-content task fails for the predicted reason and succeeds after correction. Evidence: Labs 08 to 11.

## Gate 5 Operations

Write a least-privilege flow matrix, distinguish VPN handshake from service access, measure loaded behavior and restore a service. Pass with positive and counter-supported negative policy tests and an actual recovery record. Evidence: Labs 12 to 15 and runtime-versus-persistent configuration notes.

## Gate 6 Advanced networks

Calculate a link-state path, read BGP import/export policy, draw an underlay and overlay, and specify cloud/container enforcement tests. Pass the conceptual gate with correct reasoning. Record optional live FRR and cluster checks separately. Evidence: Labs 16 to 18 and the automation exercise.

## Gate 7 Engineering

Produce requirements, a threat-control-test table, an incident record and the core capstone. Pass with at least 80/100 and no failed required isolation test. Evidence: Labs 19 and 20 and the Lesson 42 rubric.

## Gate 8 Kali

Show the assessment VM's scope, one bounded scan, one packet analysis and one web request interpretation. Pass when every report claim has supporting evidence and exact tool versions. Evidence: Labs 21 and 22.

## Gate 9 Embedded systems

Identify the actual board and electrical limits, retrieve a known marker and demonstrate disconnect/recovery. Pass physical operation only with actual hardware evidence; a simulated endpoint passes the software branch and leaves the hardware branch pending. Evidence: Lab 23.

## Gate 10 Radio

Calculate IQ storage and a protected input budget, locate synthetic tone offsets and explain reception limits. Pass the conceptual branch with correct arithmetic and analysis. The receive-hardware branch needs an actual device record and bounded capture. Evidence: radio branch of Lab 24.

## Gate 11 Hak5 foundations

Identify generations, review matching firmware sources and explain a visible HID demonstration and one bounded wireless or Ethernet workflow. Pass the paper branch with correct compatibility and procedure. Mark physical outcomes only when observed. Evidence: device cards and the relevant Lab 24 branch.

## Gate 12 Full portfolio

Complete the final assessment at 80 percent or above, the core capstone and the hardware or simulated extension with explicit limits. Rebuild or obtain a review from another person. Evidence: Lesson 72's complete package, score and outstanding tests.

## Teaching and review notes

For a group course, ask learners to predict results before showing commands. Pair a builder with a reviewer, then exchange roles. Evaluate the explanation and evidence rather than rewarding the longest command list. Keep separate records for conceptual understanding, software operation and physical equipment verification.

Use the 216 lesson questions as retrieval practice. The 30-question final assessment samples the entire path and should be completed without notes first. Review every incorrect answer and repeat the associated practical task. A strong score does not excuse a failed required network boundary or a missing recovery procedure.

## Android app guide {#learning-app-guide}

All 72 lessons, 24 labs, 18 diagrams and six narrated videos are bundled in this APK, along with the v1.0.0 PDF, EPUB and lab kit (these older files do not include the 2.x Level 1 and Level 2 expansions and have not been regenerated). Start reading offline immediately. The app does not execute Kali or hardware tools; lab practice uses the equipment and environments described in each exercise.

Reading marks, quiz attempts, bookmarks and notes are saved on this device. Export a progress JSON backup from My progress and keep it outside the app. Import validates its fields and recomputes quiz scores before replacing saved progress with your confirmation. Uninstalling or clearing app data removes saved progress.

Study guide and downloads includes an offline reader for the v1.0.0 PDF with page navigation and zoom. Save the v1.0.0 PDF, EPUB, lab ZIP, transcripts, videos or editable diagrams through Android's document picker. External references open the browser and require internet access. Back closes the menu, returns through reading history, or leaves the app.

Videos have English captions and transcripts. Narration uses a synthetic teaching voice. Practical hardware performance is not implied by completing a lesson or watching a video.
