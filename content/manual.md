# How to use Victorious Networking Academy

This manual describes what the app does today, edition 2.14.0. Everything here works offline. Nothing in the app needs an account or a network connection.

## 1. Getting around

* **Navigation.** On a wide screen the sidebar is always visible. On a phone, tap **Menu** at the top left to open it and **Close menu** (or press the Escape key) to close it. The sidebar lists: [Overview](#home), How-to manual (this page), [Academy tracks](#tracks), [Course library](#course), [Review and flashcards](#review), [Subnet drills](#drills), [Packet simulator](#simulator), [Practice labs](#labs), [Visual atlas](#atlas), [Video lessons](#videos), [Hardware field guide](#hardware), [Calculators](#toolkit), [Glossary and references](#glossary), [My progress](#progress), and [Study guide and downloads](#guide).
* **Overview.** The home page opens with **Build something that works.** and two buttons: **Start networking** (**Resume networking** once you have started), which opens the networking lesson you opened last or the next one, and **Browse tracks**. Under it, **Pick something to build** offers three starting points: **Try the LED lab** (the interactive status LED lab), **Work with an ESP32** and **Set up a Raspberry Pi**. Below those are a **Today** band with your review status, the course totals, the twelve course levels, and a grid of every Academy track under **Build a skill beyond networking**.
* **Back button (Android).** Back moves to the previous page inside the app. When there is no previous page, it leaves the app.
* **Skip link and keyboard.** The first Tab stop is **Skip to content**. The Escape key closes the phone menu.
* **Text size.** The app follows the font size set in Android settings, between 80% and 200%.
* **Your place is remembered.** Opening a lesson saves it as your last lesson, and Academy tracks remember your last track lesson.

### Daily goal and next best action

The overview page has a **Daily goal and next step** panel. Everything in it is worked out on this device; nothing is sent anywhere.

* **Study activities** are: marking a lesson or track lesson as read, checking a whole quiz or final assessment with **Check answers**, recording a lab, and answering a review card or a drill question. The per-question **Check** button does not count.
* **Daily goal**: choose 1, 3, 5 or 10 activities a day (3 to start). The bar shows today's count against it, and "goal met" appears once you reach it.
* **Study streak**: consecutive days with at least one study activity, with your best streak beside it.
* **This week**: activities in the last seven days, how many of those days you studied, how many met the goal, and a count for each day. The app keeps about 60 days of daily counts.
* **Next best action** picks one step, in this order: review cards that are due; retry your last lesson's quiz if it scored under 80%; continue with the first lesson not yet marked read; take the final assessment; then the Academy tracks.

### Placement check

**Not sure where to start?** appears on the overview page until you mark a lesson read or take the check. The [placement check](#placement) asks 12 questions, one existing quiz question from each level. The suggested start is the first level where you missed a question (or the last level if you answered all 12 correctly). It is only a suggestion: every lesson stays open, and **Ignore and start at Lesson 1** is always offered. Your last result is saved on this device and shown when you open the check again.

## 2. The networking course

The **Course library** holds **72 lessons** in **12 levels** of six lessons each: Connections, Addressing, Local networks, Applications, Operations, Advanced networks, Engineering, Kali Linux, Pi and ESP32, Radio and HackRF, Hak5 foundations, and Hak5 practice.

Each lesson page has:

* the lesson text, with an estimated reading time;
* a link to a companion video when one covers the lesson;
* a list of primary references and course cross-references;
* a checkpoint quiz (see section 4);
* a notes box (up to 10,000 characters) with **Save note**;
* **Bookmark lesson**, **Mark as read**, and **Previous lesson** and **Next lesson** buttons. On the last lesson, Next leads to the final assessment.

Reading progress, quiz results and lab records are kept separately. Marking a lesson as read does not record a quiz score. A checked lesson quiz with at least 80% correct marks that lesson as read for you; a lower score never unmarks it.

Lessons 1 to 72 (levels 1 to 12) were expanded in edition 2.x. Lessons 13 to 60 also have labs you can run on your own Linux VM, mostly in network namespaces, and **On Android** sections only where an official Android page backs them. Each lab says whether it was run for the course; lesson 14's VLAN lab and the Wi-Fi labs in lessons 16 and 17 were not. Lesson 22's lab uses the lab kit's new `nat` scenario. The level 5 labs (lessons 25 to 30) were run in an IPv4-only copy of the lab topology, because the build machine's kernel had no IPv6; lesson 28's optional netem step was not run. The level 6 labs (lessons 31 to 36) were run the same way; they model OSPF and BGP decisions in Python and run VXLAN, HTB shaping, multicast and stateless filtering in namespaces, but FRR, Kubernetes, Docker and a cloud account were not used. The level 7 labs (lessons 37 to 42) were run the same way; they check an addressing plan and a design decision in Python, test per-device authorization, revert one firewall rule by its handle, measure parallel streams through a shaped link, run an idempotent job queue and run the capstone checks. The level 8 labs (lessons 43 to 48) were run the same way; they check scope and image integrity, observe port states, write and read pcap files, test TLS trust with a private certificate, time password-hash costs and seal an evidence manifest. Nmap, TShark, Scapy, Burp Suite, Hashcat, Aircrack-ng and Metasploit were not installed or run for them, and no wireless work was done. The level 9 labs (lessons 49 to 54) were run the same way, with network namespaces standing in for the Raspberry Pi and the ESP32; they check SSH host keys, reach a loopback service through an SSH forward, score the course unit file with systemd-analyze, restore a backup, check an ESP32 pin plan, model the sketch's reconnect timing, MQTT topic matching, length encoding and per-device topic rules, and record a disconnect and recovery with the collector. No Raspberry Pi, ESP32, Arduino toolchain or MQTT broker was used, and the sketch was not compiled. Lessons 55 to 60 (level 10, radio) have no live radio labs: their worked examples are Python programs that check the decibel and wavelength arithmetic, complex sampling and aliasing, the course's synthetic IQ fixture, a planned `hackrf_transfer` command, frequency-shift keying demodulation, a conducted link budget and a center-spike and clipping test. No HackRF, GNU Radio or other radio hardware or software was used, and nothing was transmitted. Lessons 61 to 66 (level 11, Hak5 devices) have no hardware labs: their worked examples are Python programs that check a device inventory, Wi-Fi bands and channels, a firmware file's hash and target, a model comparison that leaves unknowns blank, a DuckyScript payload against a visible-text subset, a Bash Bunny payload against its reviewed copy, and a loopback stand-in for a bounded Shark Jack port check. No Hak5 device was used, and no payload was compiled or run on hardware. Lessons 67 to 72 (level 12, Hak5 practice and the capstone) have no hardware labs either: their worked examples are Python programs that tabulate the Packet Squirrel network modes and model a muted tap, check management addresses and a LAN Turtle checklist, test a Key Croc MATCH rule and Screen Crab storage, review an O.MG device card and its visible marker, check a planned private Cloud C2 launch, and apply the capstone rubric. No Hak5 or O.MG device was used, no Cloud C2 server was started, and no payload was compiled or run on hardware. Keep credentials and private data out of your notes.

### Animated diagrams

Some lessons have an animated diagram: lesson 5 (how one web request is wrapped in layers), lesson 10 (how a client uses ARP to find its gateway) and lesson 18 (the six frames of a DHCP lease). Each diagram shows its finished picture first. Use the buttons under it:

* **Play animation** builds the diagram step by step.
* **Next step** shows one step at a time and reads that step out loud to a screen reader. After the last step it changes to **Start again**.

Every diagram has a numbered **text version** right under it, built from the same words, so you can read it with a screen reader, search it or print it. The picture itself is skipped by screen readers. If your phone is set to reduce motion (on Android, **Remove animations** in the accessibility settings), the diagrams do not move: **Play animation** shows the finished picture, and **Next step** still works without motion. If the animation library ever fails to load, the diagram and its text version are still shown, just without movement.

Lesson 22 also has an **interactive NAT lab diagram** for its "NAT you can watch" lab. Drag the two inside clients, the router and the outside host from the parts tray to their places, or pick each place from the menus under the diagram (the menus work with the keyboard and screen readers). A device dropped in the wrong place goes back, with a note saying where it belongs. When everything is in place:

* **Send from Client 1** and **Send from Client 2** move a connection through the router and show the address and port before and after translation, then the reply coming back.
* **Try an unsolicited inbound connection** shows a connection from the outside host being refused by the router.
* **Reset** puts every device back in the tray.

The status line under the buttons spells out each step, and the two tables under the diagram are its text version. The addresses and ports are the ones from the lab kit's nat scenario and the lesson's recorded run, so your own run can show different source ports. Like the other diagrams, it does not move when your phone is set to reduce motion, and if the drawing library fails to load, the tables are still there.

## 3. Practice labs

**Practice labs** lists **24 labs**, plus the interactive **Diagnose a status LED** lab at the top of the list. In the LED lab you pick a series resistor (330 Ω or 1 kΩ) and tick or untick **Return path connected**. A circuit diagram drawn with the bundled Konva library shows the loop, and the text under it says whether the LED is on and how much current flows. It is a simulation with fixed assumptions (an ideal 3.3 V supply and a red LED with a 2.0 V forward drop), and the controls and text also work if the drawing cannot be shown.

Open one to read its steps. Start with the software topology and add physical equipment only where the lab needs it. The lab list page reminds you to use a disposable Ubuntu practice VM for privileged labs, and to read each prerequisite and cleanup step.

Keep your prediction, exact commands, observations, explanation and cleanup note. **Record practice completed** is a checkbox for your own record. The app cannot check your equipment or your commands. Only run tools on systems and networks that you own or have written permission to test.

The runnable lab files are in the lab kit on **Study guide and downloads**, which is the version 1.0.0 kit (section 11).

## 4. Quizzes and the final assessment

* Every lesson ends with a checkpoint quiz of multiple-choice questions. The answer options appear in a shuffled order that stays the same each time you open that quiz.
* **Check** under a question shows straight away whether your choice is right, the correct answer and the explanation. It does not save a score.
* **Check answers** grades the whole quiz once every question is answered. You see your score and, for every question, the correct answer and an explanation. Your latest attempt for each lesson is saved on this device. A score of at least 80% is shown as passed and marks the lesson as read.
* **Retry missed questions** appears when you missed any. It hides the questions you got right (their answers are kept), clears the ones you missed, and lets you answer just those again before pressing **Check answers**.
* Explanations come from the course content. The app does not add separate reasons for each wrong option.
* **Question types.** The quiz engine supports four kinds of question: single choice (pick one), **multi-select** (tick every correct option; all must be right), **ordering** (choose the item for each position, first to last), and **typed answer** (type a number or short text; capitals and extra spaces are ignored, and numbers may include commas). **Check**, **Retry missed questions** and the 80% pass rule work the same for all of them. Lessons 13 to 24 and the Electronics Starter track use mixed question types (single choice, multi-select, ordering and typed numeric); the other Academy tracks and the final assessment are single choice. Each multi-select, ordering or typed question still has one explanation from the course content, shown after you check it. In review, a multi-select, ordering or typed question appears as a card you answer in your head, then **Show answer** and rate yourself.
* The **final assessment** has **30 questions** across the course. The recommended pass is at least 24 correct. Open it from [My progress](#progress) (**Take final assessment**), from the last lesson, or directly at [the final assessment](#final). Practical gates and capstone work are separate from this score. The final assessment, and each track's final assessment, has no per-question **Check** button and no retry shortcut, so it stays a real assessment; its options are shuffled the same way.
* **My progress** shows lessons marked read, the average on attempted lesson questions, practice activities recorded, and your latest final assessment score.

## 5. Academy tracks

In **Mobile**, open **Android cellular networks and 5G bands**. Lesson 1 lets you classify simulated connections. Lesson 2 compares pairs of bands. Both activities run offline without reading your phone settings.

**Academy tracks** holds **30 tracks** with **208 lessons** (including the 15-lesson hands-on **Electronics & PCB Design with KiCad** track in card view with embedded LED lab and KiCad 10.0 widgets, the ESP32 **Room Sensor** project in ESP32 lessons 8 to 12, the Raspberry Pi **Room Sensor Dashboard** project in Raspberry Pi lessons 8 to 12, and the 10-lesson **Homelab & Self-Hosting** track in card view), grouped by pathway: Operating systems, Security distributions, Certifications, Hardware, Foundations, Security tools, Programming and Mobile. Examples are Linux, Arch Linux, Kali Linux, BlackArch, Python, Kotlin, Java, TypeScript, Git and GitHub, SQL and databases, AI and machine learning, Android app development, iPhone development with Swift, Raspberry Pi, ESP32, WireGuard, Nmap, Burp Suite, Metasploit, BeEF and the Social-Engineer Toolkit.

* The tracks page shows suggested roadmaps, your overall count of lessons read, and a **Continue** button back to your last track lesson.
* A track page lists what you will be able to do, what to know before you start, its lessons grouped by level (Beginner, Intermediate, Advanced, Pro as each track defines them), a **hands-on lab**, a **final assessment**, and links to related lessons in the full networking course. Certification tracks tell you what to verify with the official exam provider, because exam codes and objectives change.
* Every track lesson has its own checkpoint quiz and a **Mark as read** button. Track progress is stored separately from the core course progress but is included in the same backup. Track lesson quizzes work like the core quizzes: **Check** per question, **Retry missed questions**, and at least 80% marks the track lesson as read.
* Every track has **one lab** (about the time shown on the lab page) and one **final assessment** drawn from the whole track. The recommended pass is at least 80% of the questions. **Record practice completed** on a track lab is your own statement that you did the work.
* Security tools in these tracks are for equipment you own or are explicitly authorised to test.

## 6. Review and flashcards

**Review and flashcards** schedules questions so you see them again just before you would forget them.

* **What becomes a card.** Lesson quiz questions unlock once you mark that lesson as read or take its quiz. Academy track lesson questions unlock the same way from track progress. Final assessment questions and glossary terms unlock after you have marked at least one core lesson as read.
* **A session** contains every card that is due (the most overdue first), then up to 8 new cards, with at most 24 cards in total. New cards from questions you missed in a quiz come first.
* **Question cards** are multiple choice. A correct answer moves the card to a longer gap; a wrong answer sends it back to the shortest gap and counts a lapse. A card you miss comes back once more in the same session.
* **Glossary cards** show a term. Say the definition to yourself, press **Show definition**, then rate yourself **Again**, **Good** or **Easy**. Easy moves the card up two steps instead of one.
* **Gaps** grow through seven boxes: 1, 2, 4, 8, 16, 32 and 64 days.
* **Streak and badge.** The sidebar badge shows how many cards are due. Your study streak counts consecutive days with any study activity (see the daily goal on the overview page). A card that has lapsed four times is flagged: re-read the lesson, then try again.
* Review data is stored on the device and is part of progress backups.

## 7. Subnet drills

**Subnet drills** gives endless randomized subnetting questions with a worked answer after each one. The nine question types are: network address, broadcast address, last usable host, usable host count, prefix to mask, mask to prefix, size a subnet, same subnet?, and longest prefix match. Choose one type, or **Mixed**, which shows the types you get wrong more often.

Do the arithmetic yourself first, then answer. Some questions are multiple choice and some ask you to type an answer. After each answer you see whether it was right, the correct answer, and the working. **Stop** returns to the drill summary, which lists questions answered and accuracy for each type.

## 8. Packet simulator

**Packet simulator** follows one request hop by hop. Choose a scenario: **Printer on the same subnet** or **Web server on another network**. Then change:

* the **starting TTL** (a whole number from 1 to 255);
* whether the **home router uses NAT**;
* whether the **client has a default gateway**.

Use **Next step**, **Previous step** and **Restart**. At each step the app shows the hop, an explanation, and the Ethernet, IP and TCP fields, with the fields that changed since the previous step highlighted. If you lower the TTL, remove the gateway, or turn NAT off, the journey changes and may fail with an explanation of why. The addresses come from documentation ranges, so the simulator models no real network and sends no traffic.

### Practice terminal

**Practice terminal** in the sidebar is a **simulated** command line over a small practice network: this client (192.0.2.10/24), a gateway (192.0.2.1), a printer (192.0.2.50), a DNS server (192.0.2.53) and a web server, www.example.com (198.51.100.20). These are documentation addresses. Nothing runs on your device and nothing is sent anywhere; the outputs are shortened models of the real tools.

* Type **help** for the commands: ip a, ip route, ip route get, ping (with -c), traceroute, dig, nslookup, resolvectl status and resolvectl query, plus the repairs sudo ip addr del/add, sudo ip route del/add default via, and sudo resolvectl dns eth0. **clear** empties the screen.
* Pick a **scenario**. Free practice is a healthy network. Three tickets each break one setting on the client: a wrong default gateway, a wrong DNS server, and a wrong subnet mask. Investigate, repair the client with the repair commands, then press **Check my fix**. A fix counts when the client's address, prefix, gateway and DNS server match the working network; the check lists what is still wrong.
* **Reset scenario** starts the ticket again. Solved scenarios are marked "(solved)" and remembered on this device. They are not part of the progress backup.

## 9. Search

Type in the box at the top of every page and press Enter or **Search**. Search covers lesson titles and text, lab titles and text, Academy track lessons, and glossary terms.

* **Every word you type must appear** in an item for it to match.
* A word in a title ranks above a word in the text.
* Upper and lower case and accents do not matter. Letters, digits and the characters . / + # - are kept, other characters separate words.
* Each group shows up to 25 results with a short snippet.

## 10. Glossary, hardware guide, atlas, calculators and videos

* **Glossary and references.** 132 terms with a filter box that searches terms and definitions, plus an expandable reference registry. Reference links that point outside the app open your phone's browser, which needs its own internet connection. The app itself does not connect.
* **Hardware field guide.** A dated catalogue of 32 entries covering Hak5 and O.MG product families, legacy and earlier-generation devices, software, accessories and kits, with a filter box. Each card links to the matching lesson and to a primary reference. Treat the dates as a snapshot and check the manufacturer's current information before buying.
* **Visual atlas.** 18 original diagrams. Open a diagram to see it full size and use Back to return.
* **Calculators.** IPv4 subnet, longest-prefix route lookup, transfer time and bandwidth-delay product, and raw IQ storage and receiver input level. They calculate models and do not run any network command. There is also **Compare Nmap inventories**: paste or choose a baseline and a follow-up Nmap XML report (UTF-8, up to 2 MiB each), or press **Load sample reports**, then **Compare reports** to see which ports changed. Reports stay on the page and are not uploaded anywhere.
* **Video lessons.** Six offline videos with English captions, a transcript and a downloadable MP4. Each video has **scene buttons** that jump to a scene, a **Playback speed** menu (0.75x, 1x, 1.25x, 1.5x, 2x), and a **Resume** button when you paused partway. The app remembers your position and speed for each video. Playing a video pauses when you leave the page or the app.

## 11. Study guide and downloads

The **Study guide and downloads** page holds the 36-week study plan and practical gates, plus the PDF, EPUB and lab kit. **These three files are the version 1.0.0 edition.** They were not regenerated and they do not include the edition 2.x expansion of lessons 1 to 42 or the 2.x learning tools. The lessons inside the app are the current course.

* **Save PDF**, **Download EPUB**, **Download lab kit**, video **Transcript** and **Download MP4** open Android's file picker so you choose where to save the file.
* **Read v1.0.0 ebook offline** opens the PDF in a PDF reader app. If none is installed the app says so, and you can use **Save PDF** instead.

## 12. Dim and dark themes

The app has dark themes only, so it never shows a white screen. The sidebar button cycles three settings:

* **Theme: Auto**: dark, or the softer dim variant if your phone is set to a light appearance.
* **Theme: Dim**: a softer dark.
* **Theme: Dark**: the default dark neon theme.

Your choice is remembered. A saved "light" choice from an older edition is shown as Dim. Printing a page uses black text on white paper. The 18 atlas diagrams are pictures with light backgrounds built in, so they still appear as light panels.

### Text size and line spacing

Two buttons at the bottom of the sidebar, under the theme button, make reading easier:

* **Text size** cycles Normal, Large, Larger and Largest. It enlarges lesson text, quiz questions and answers, feedback and lists.
* **Line spacing** cycles Normal, Relaxed and Loose.
* Both are saved on this device and applied before the page draws, so the app opens the way you left it. They work with every theme. Android's own font size and display size settings still apply as well.
* Keyboard and screen reader users: every page starts with a skip link, quiz questions are grouped with their question as the label, answer feedback is announced politely, and the theme and reading buttons announce their current setting.

### Notes and mistakes

**Notes and mistakes** in the sidebar collects your study material in one place.

* **Mistakes notebook** lists each question you got wrong in your latest attempt at a lesson quiz, an Academy track quiz, the final assessment or a track's final assessment, with your answer, the correct answer, the explanation and a link back to where it came from. It also lists review cards you recently forgot. A question leaves the list once a later attempt gets it right or review relearns it.
* **Review my mistakes** starts a review session (up to 24 cards) made only of those questions. Your ratings update the normal review schedule. Track final-assessment questions are listed but are not review cards, so they are not in that session.
* **Notes** shows every note you saved on a core lesson, with a search box. In a browser, **Export notes (Markdown)** saves them as a text file. In the Android app, notes are included in the progress backup.
* **Bookmarks** lists your bookmarked lessons.
* Nothing new is stored for this page; it is built from your existing progress.
### Practice exams and the progress certificate

**Practice exams** in the sidebar builds a timed practice exam from questions already in the course. These are **practice exams from course content: not official exams, and not mapped to any certification's objectives.**

* Practice exams use the single-choice questions only, so multi-select, ordering and typed questions stay in their lesson quizzes and in review.
* Choose where the questions come from (the networking course, or one Academy track), how many (10, 20, 30 or 50) and a time limit (10 to 60 minutes, or untimed). Questions are spread across the levels or lessons of that source and shuffled, so each exam is different.
* A timer counts down at the top. When it reaches zero the exam is submitted, and unanswered questions count as wrong. **Submit exam** asks first if any question is unanswered. **Quit without saving** or leaving the page ends the exam without a result.
* The result shows your score against the 80% practice mark, a **weak-area report** (each level, track level or assessment, weakest first, linking back to the lessons), and every missed question with the answer and explanation.
* The last 20 results are kept on this device under their own storage key; they are not part of the progress backup.
* **Progress certificate** (from the exam page) turns your own progress into a one-page record: lessons read, quiz accuracy, final assessment, labs, fully read Academy tracks and your best practice exam per source, with your name and today's date. It is dark on screen; **Print or save as PDF** prints it black on white in a browser. The Android app may not offer printing, so take a screenshot there. The certificate says plainly that it is a self-reported study record, not an official certificate or exam result.

## 13. My progress: backup, export and import

Your progress lives only on this device, in the app's own storage. It is not sent anywhere.

* **Export progress backup** saves a JSON file. On Android you choose the location in the system file picker; the suggested name is Victorious-Networking-Progress- followed by the date. In a desktop browser the file is called Victorious-Networking-Progress.json.
* **Import progress backup** reads a JSON file you choose (up to about 1 MB) and, after you confirm, **replaces** the current progress and notes.
* The backup contains: lessons marked read, bookmarks, notes, quiz attempts, final assessment, practice records, review schedule, drill statistics, study streak, daily goal and recent daily activity counts, your last placement result, video positions and speeds, and Academy track progress.
* **Version 1.0.0 backups work.** A backup exported from the older v1 app imports and is upgraded to the current format. Imported quiz scores are re-graded against the current questions. If a lesson's quiz changed shape, that lesson's old attempt is dropped instead of being scored wrongly.
* If a file is not a valid backup, the app shows a message ("Import did not change progress") and keeps your current progress.
* **Reset this device's progress** clears everything the app stores for the course (reading, quiz, lab, bookmark, note, review, drill, video and Academy track records) after a confirmation. Export first.
* If the app says local storage is unavailable, export a backup before you close it.

Export a backup before you uninstall the app, clear its storage, or change phones. Uninstalling deletes the progress.

### Mastery

**My progress** shows a mastery meter for each of the 12 levels and each Academy track, and each track page shows its own **Track mastery**. For every lesson, mastery is 60% your latest quiz score plus 40% how well its questions are known in spaced review (a card counts fully once it reaches the well-known stage). Levels and tracks average their lessons. Labels: Not started (0%), Learning (under 50%), Developing (under 80%), Mastered (80% or more). It is a study guide, not a grade.

## 14. Offline and privacy

* The app declares **no INTERNET permission** and requests **no permissions at all**. It cannot reach a network.
* All lessons, labs, videos, diagrams and the glossary are packaged inside the app. The web content security policy only allows files that ship inside the app.
* Files are saved and loaded through Android's file picker, so the app needs no storage permission.
* Links to websites are handed to your phone's browser. Only http and https links can leave the app.
* There is no account, tracking or analytics.
* The animated diagrams use two open-source libraries that ship inside the app and never load from the internet (see Third-party notices below).
* The manifest allows Android's own backup and device-to-device transfer of app data. Whether your phone uses them depends on your phone's settings. Do not rely on that: export a backup yourself.

### Third-party notices

The app includes two open-source libraries, both under the MIT License. Their full license texts ship inside the app next to each library (vendor/anime/LICENSE.txt and vendor/konva/LICENSE.txt in the course bundle), with a summary in vendor/THIRD-PARTY-NOTICES.txt.

* **Anime.js 5.0.1** by Julian Garnier (https://github.com/juliangarnier/anime) animates the lesson diagrams.
* **Konva 10.14.0** by Anton Lavrenov, based on KineticJS by Eric Rowell (https://github.com/konvajs/konva), draws the interactive status LED lab and the drag-and-drop NAT lab diagram in lesson 22.

## 15. Installing and updating the APK

* **App identity.** Package id **framework.victorious.networking.v2**, launcher name **Victorious Networking**, version 2.14.0 (version code 16), for Android 7.0 (API 24) and newer.
* **Installs beside v1.** The version 1.0.0 app used a different package id and its signing key is no longer available, so Android cannot update it. This app has its own package id and installs **next to** v1. Your v1 progress is not shared automatically: export a backup in v1, then import it here (section 13).
* **Where the APK comes from.** The project's GitHub Actions workflow builds the APK and uploads it as an artifact named **apk-debug-signed**. As the name says, that APK is signed with the **debug** key. It is fine for your own phone and testing, and it is not a Play Store release. You may need to allow installs from the app you use to open the file (Android asks).
* **Updating.** Android only updates an app when the new APK is signed with the same key as the installed one. The debug key is created on the build machine, so APKs from different CI runs may be signed with different keys [Likely]. If Android refuses the update, **export a backup first**, uninstall the app, install the new APK, then import the backup.
* **Release signing.** A release build is signed with a private keystore that is not stored in the repository, supplied through a keystore.properties file or environment variables. Without it the release build falls back to the debug key. **Back up the release keystore.** If it is lost, nobody can update in place and everyone must uninstall first.
* This app has built, linted and passed its unit tests in CI. Two separate test branches in the project's CI installed the APK on an Android 35 emulator with the network off; it launched and the status LED lab worked there. It has still not been tested on a real phone, or with the TalkBack screen reader, so please report problems.

## 16. Troubleshooting

* **"The course could not open".** Reload the page, or close and reopen the app. Your saved progress is kept.
* **"Local storage is unavailable" or "Progress could not be saved".** Export a backup from My progress straight away, then restart the app. If it keeps happening, free some phone storage.
* **Import says "Unsupported progress file", "Import did not change progress" or that the file is too large.** Choose a backup exported by this app or by v1, not an edited file. Files larger than about 1 MB are refused. On Android you may instead see "The progress backup could not be saved or read.", which means the file could not be read; pick it again.
* **"No PDF reader is installed".** Install any PDF reader or use **Save PDF** and open the file from your files app.
* **"No browser is available".** A reference link needs a web browser on the phone.
* **"The file could not be saved or opened".** Pick a different location in the file picker.
* **Review shows no cards.** Mark a lesson as read or take its checkpoint quiz. Glossary and final-assessment cards need at least one lesson marked read.
* **A video does not resume.** Resume appears only after you stopped partway, and a video whose file was updated starts from the beginning.
* **Text is too small or too large.** Change the font size in Android settings.
* **Something looks wrong after an update.** Export a backup, then clear or reinstall the app and import it.

## 12. Interactive lesson cards and quick checks (Phase 0 pilot)

Core Lessons 1 to 24 (all of Level 1, Level 2, Level 3 and Level 4), and ESP32 Track Lesson 1 (*What an ESP32 is and which one to choose*) use a short card-by-card layout with interactive blocks (topology links, predictions, step-by-step ladders, chip comparisons, fault finders, and inline quick checks).

* **Card view vs. Show all.** Use **Next card** and **Previous card** to move one screen at a time, or tap **Show all** to read or print the full lesson on one page.
* **Separate storage.** Your card position, view preference, and inline quick-check answers are saved locally under a separate key (`victorious-academy-cards-v1`). They never overwrite or reset your end-of-lesson quiz scores.
* **Offline text fallbacks.** Every interactive block includes a plain-text equivalent so it stays readable if scripts are off or when printed.
* **More card lessons.** ESP32 track lessons 2 and 3 also use card view. ESP32 track lessons 8 to 12 are the **Room Sensor** project (Part 1 of the ESP32 → Raspberry Pi → Homelab chain): reading an I²C temperature and humidity sensor, MQTT publish and reconnect, stale data and restart recovery, power budget and deep sleep, and a capstone fault drill. They use bundled sample readings, so every step works offline on a phone with no hardware. Their evidence is labelled *simulated* or *desk-checked*; nothing was verified on a physical ESP32.
