# Victorious Networking Academy: Victorious Framework Guide

Living project guide. Update it whenever the project changes. Last updated: 2026-11-25 (version 2.2.0, deepening pass 1).

Confidence labels: **[Certain]** verified by running or inspecting it in this build session; **[Likely]** strong inference, not directly verified; **[Guessing]** assumption.

## 1. Status

| Area | State | Notes |
|---|---|---|
| Source tree reconstructed from the v1.0.0 APK | Finished | `web/`, `content/`, `media/`, `legacy/` |
| Content pipeline (Markdown to course JSON) | Finished | Reproduces all 96 v1.0.0 lessons and labs byte for byte. **[Certain]** (tests) |
| Android shell (Kotlin, Gradle, API 24 to 36) | Finished, **not run on a device** | Compiles, lints, unit-tests, signs. No emulator was available. **[Certain]** for build, **[Guessing]** for runtime behaviour on hardware |
| Learning mechanics | Finished | Spaced repetition, flashcards, drills, packet simulator, dark neon theme with a dim variant, ranked search |
| Academy tracks (27 subjects, 165 lessons) | Available offline | The six security tools tracks add 24 lessons, 168 lesson quiz questions, six capstones and six final assessments. The Programming and Mobile pathways (Python, Kotlin, Android, iPhone with Swift) add 24 more lessons, and the Java, TypeScript, Git and SQL tracks add 24 more (see below). Kotlin, Android and Swift code samples were **not compiled**; see the Programming and Mobile tracks note below. |
| Deeper lesson content | **In progress** | Levels 1 and 2 (lessons 1 to 12) expanded to roughly 900 to 1,250 words each with six questions each. Lessons 13 to 72 unchanged from v1.0.0 |
| Video | Updated | Six offline lessons with Kokoro narration, 48 kHz AAC-LC audio, English captions, transcripts, and chapter links. Playback speed and position are saved per video and included in progress backups. |
| Quiz engine | Finished | `web/quiz.mjs` is shared by core lessons, track lessons and both kinds of final assessment. Options show in a deterministic shuffled order (seeded by quiz and question; inputs keep the original index, so stored answers and v1/v2 backups are unaffected). Practice quizzes have a per-question **Check** with the content's own explanation and **Retry missed questions**; a scored attempt at 80% or more marks the lesson read. Final assessments have no instant check or retry. The content has no per-option rationale, so none is shown. Tests: `tests/quiz.test.mjs` and an e2e check. **[Certain]** (tests) |
| Goals dashboard | Finished | `web/goals.mjs`: the overview page shows a user-set daily goal (1, 3, 5 or 10 activities), a study streak that counts any study activity (lesson or track lesson marked read, quiz or assessment checked, lab recorded, review or drill answer), last-seven-day stats, and a next-best-action button (due reviews, a failed last quiz, the next unread lesson, the final assessment, then tracks). Stored as optional `goal` and `activity` fields in progress schema v2 (about 60 days kept); older v2 and v1 backups default cleanly. Tests: `tests/goals.test.mjs` and an e2e check. **[Certain]** (tests) |
| In-app how-to manual | Finished | `content/manual.md`, rendered by the content pipeline and shown at `#manual` (sidebar: *How-to manual*). Covers navigation, the course, labs, quizzes, Academy tracks, review, drills, simulator, search, videos, the theme, progress backup and import (including v1 backups), privacy and offline use, installing and updating the APK, and troubleshooting. Written from the code as it behaves; the Android behaviour is **not device-tested**. |
| Ebook (PDF/EPUB) and lab kit | **Stale** | Still the v1.0.0 files. They do not contain the Level 1 expansion |

## 2. Artifacts

* `build/release/Victorious-Networking-Academy-2.2.0.apk` (generated, not in git). Package id `framework.victorious.networking.v2`, versionCode 4, targetSdk 36, minSdk 24. Signed with a release key that is **not** in this repository.
* `web/` application code. `content/` lesson, lab, quiz, glossary and reference sources. `media/videos/` video, captions, transcripts. `legacy/` the exact data extracted from v1.0.0, kept for provenance and regression tests.
* `android/` Gradle project. `scripts/` build scripts. `tests/` unit and end-to-end tests.

## 3. Architecture

The app is an offline web course hosted in a locked-down Android WebView.

```
content/*.md, *.json --pandoc--> build/content/course.json --+
web/*  ------------------------------------------------------+--> build/course/ --> android assets --> APK
media/videos, legacy/downloads -------------------------------+
```

* **How-to manual**: `content/manual.md` is rendered with pandoc into `course.manualHtml` (`scripts/lib/content.mjs`) and shown by `manual()` in `web/app.js` at `#manual`. Every APK ships it. Its links must be in-app routes only (the app is offline). `tests/manual.test.mjs` checks that it exists, is reachable from the sidebar, covers every required topic, and that its numbers (lesson, lab, track and question counts, review gaps, playback speeds, package id, version, no permissions) match the course data and the Android project, so it cannot silently go stale.
* **Content**: each lesson is `content/lessons/NN-slug.md`, with a JSON front-matter block (id, title, level, visual, references, quiz) and a Markdown body. `scripts/build-content.mjs` validates everything (numbering, quiz shape, references exist, visuals exist, duplicate options) and renders HTML with `pandoc -f markdown -t html5 --no-highlight`.
* **Web app**: ES modules, no framework, no network. `core.mjs` (progress schema, subnet maths), `srs.mjs` (Leitner scheduler), `drills.mjs`, `sim.mjs`, `search.mjs`, `features.mjs` (review, drills and simulator views), `theme.mjs`, `app.js` (router and the original views). Strict CSP (`style-src 'self'`): no inline styles anywhere.
* **Android**: one `MainActivity` and a WebView. `AssetPolicy` (pure Kotlin) decides what may be served and which bridge calls are allowed. `CourseBridge` is the only door from JavaScript to native code. Every host other than the app's own origin is answered with HTTP 403, and the manifest has **no INTERNET permission**. **[Certain]** (`aapt2 dump xmltree`)

### Academy tracks (added in 2.2.0)

* **Source:** `content/tracks/<slug>/track.json` (id, order, title, pathway, summary, outcomes, prerequisites, optional `exam` note, optional `core` links to the 72 networking lessons) plus `NN-slug.md` lessons, a hands-on `lab.md` (front matter `title`, `minutes`; required headings Goal, Safety and scope, Steps, Check your result, Clean up) and a cumulative `final-exam.json` (12 to 40 questions). Lesson front matter: `id`, `title`, `tier` (Beginner, Intermediate, Advanced or Pro, never going backwards within a track) and `quiz` (3 to 8 questions). `scripts/lib/content.mjs` validates numbering, tiers, quiz shape, `(#lesson/N)` and `(#track/slug/N)` links, and placeholder text, then emits `course.tracks`.
* **Web:** `web/tracks.mjs` renders the index (roadmaps, pathways), track pages and lessons with quizzes. Progress is stored separately under `victorious-academy-tracks-v1`, so the original progress schema and its tests are untouched. The My progress backup file now carries a `tracks` object; importing an old backup without it simply leaves tracks empty. Imported or stored state is re-validated against the known course (`sanitizeTrackState`) and quiz scores are recomputed, never trusted.
* **Labs and final exams (added after the deepening passes):** every track has one lab and one exam, reachable from the track page under "Prove it" (`#track/<id>/lab`, `#track/<id>/exam`). Progress is stored in the same tracks key (`labs`, `exams`), validated and re-graded on load and import. Each exam reuses the last two questions of every lesson quiz plus four new scenario questions that combine lessons, so it is a cumulative review, **not** a set of fresh questions; write fresh items when time allows. The labs were written to run on equipment the learner owns or in a VM; their commands have **not** been executed end to end here, except the AI lab's Python, which was run and its output checked.
* **Programming and Mobile tracks (Python, Kotlin, Android, iPhone with Swift):** four tracks of six lessons each (Beginner to Pro), a lab and a cumulative exam apiece, under new pathways `Programming` and `Mobile`. `PATHWAY_ORDER` in `web/tracks.mjs` must list every pathway name or that track silently disappears from the index. Each lesson has seven questions and 460+ words; tests enforce 450+ words, 7+ questions and the standard headings. **Verification status, stated plainly:** every Python code block in the Python track was executed and its printed output matches the lesson text. The Kotlin, Android and Swift code blocks were **not compiled or run** (no Kotlin or Swift toolchain, Android SDK or Xcode in the authoring environment), and each such block says so. Version-specific claims (Compose, SwiftData and `@Observable` availability, Play and App Store requirements, free-threaded Python, K2) are labelled [Likely] or tell the learner to check the current official documentation. Compile every Kotlin and Swift sample and run the Android and iPhone labs before relying on them.
* **Java, TypeScript, Git and SQL tracks:** four more Programming tracks of six lessons each, with a lab and a cumulative exam apiece (orders 240 to 270; the exam reuses the last two quiz questions of each lesson plus four scenario questions). **Verified by running, in this build session [Certain]:** every Java block was compiled and run on JDK 21 with `java File.java` and prints exactly what its lesson states; every TypeScript block type-checks with `tsc --strict --noUncheckedIndexedAccess` (TypeScript 6.0.2) and runs on Node 22, and the three compiler errors the lessons quote (`TS2322`, `TS2345` and the `never` exhaustiveness error) were reproduced; every SQL query and its quoted result was run on SQLite through Python's `sqlite3`, including the foreign key, rollback, query plan and injection demonstrations; and every Git block was run in a throwaway directory with a local bare repository as the remote, which caught and fixed two script bugs (an invalid `-q` flag on `git bisect`, and a `grep ok` test that also matched `broken`). `tests/runnable.test.mjs` re-runs all of these in CI when the tools are installed and skips a language when its tool is missing. **Not verified:** PostgreSQL and MySQL behaviour (statements about their defaults and dialect differences come from knowledge, not from running them), JDBC and Maven or Gradle builds, JUnit, bundlers, `git filter-repo`, signed commits, hosting-service features such as branch protection and push protection, and every lab end to end. Specific figures that change over time (the PBKDF2 iteration count, long-term-support Java versions, TypeScript option defaults) are marked [Likely] or tell the learner to check current guidance.
* **Spaced review includes track lessons.** Every track lesson question is a review card with id `t.<track>.<lesson>.<question>` (`buildCards` in `web/srs.mjs`). A card unlocks when its lesson is marked read or its quiz taken, and cards missed in a track quiz are introduced first. Scheduling records live in the core progress `srs` map (the card-id pattern and a cap of 5,000 records were extended in `web/core.mjs`, a backwards-compatible superset); unlock state comes from the separate track progress, passed to the review views as a read-only `trackState`. Track final exams and labs are not cards. Cards for newly added tracks appear automatically.
* **Search** includes track lessons. The home page and sidebar link to the tracks.
* **Security tools** covers WireGuard on owned peers, Nmap inventory on loopback, Burp Suite with a local HTTP fixture, and defensive review using synthetic Metasploit, BeEF, and SET evidence.
* **Authoring note:** the first release was generated from compact lesson sources, then written out as Markdown. The Markdown files are now the source of truth; edit them directly.
* **Certification tracks** (A+, Network+, Security+) carry an `exam` note that labels the exam code as **[Likely]** and tells the learner to confirm the current official objectives. Re-check the codes before each release: [Guessing] newer versions may exist.
* **Safety stance for Kali, BlackArch and Hak5:** every lesson keeps authorisation and scope in front of the learner, teaches on equipment the learner owns, uses a harmless visible marker payload, and includes the defender's view.

### Verification log for track code and numbers (2026-11-30)

Verified by running in the build container **[Certain]**: every Python block in the track lessons and labs parses, and the runnable ones were executed (the AI lab on scikit-learn 1.9.1: baseline about 0.63 and model about 0.98 accuracy, as the lab states; the Raspberry Pi GPIO toggle snippet using gpiozero's mock pins; the computer-science snippets and the full computer-science lab, five unit tests passing, with runtime growing about linearly from 10,000 to 100,000 lines). The Bash blocks parse (`bash -n`), and the Linux lesson's `zip-logs.sh` was run against file names with spaces, an empty directory and a bad argument. The four ESP32 C++ blocks compile, but **only against stub Arduino headers**, so they prove syntax and types, not the real ESP32 core. About 30 worked numbers (subnet tables, VLSM plans, summaries, IPv6 shortening, ALE, battery life, electricity cost, Amdahl, confusion-matrix metrics, gradient-descent steps, two's complement) were checked by script, and `tests/snippets.test.mjs` now keeps them honest in CI, including cross-checking the subnet examples against the app's own calculator.

**Not verified:** the PyTorch loop (torch could not be installed through the build proxy); the Kotlin and Swift blocks in the newer Python, Kotlin, Android and iPhone tracks (no compilers here, and those tracks came from another change); every lab step that needs a real VM or hardware (Nmap, tcpdump, ufw, sshd, systemd timers, Linux network namespaces, pacman and archinstall, the Pi and ESP32 boards, USB allow-listing) because those tools and privileges are not available in the container; the prose facts marked [Likely]; and the certification exam codes.

## 4. Decisions and why

1. **Side-by-side package id.** The v1 signing key was not available, and Android refuses to update an app signed with a different key. v2 therefore uses a new id and installs next to v1. Import a v1 progress backup into v2 from *My progress*.
2. **Own asset server instead of `WebViewAssetLoader`'s handler.** The stock handler guesses `.mjs` files as plain text, which breaks ES modules, and it does not do HTTP Range requests, which video seeking needs.
3. **Progress schema v2** is a strict superset of v1; v1 backups import and upgrade. When a lesson's quiz changes shape, old attempts for that lesson are dropped (`reconcile` in `core.mjs`) rather than mis-graded. Expanded lessons keep their original questions first so review-card ids stay stable.
4. **Strict validation at build time** rather than trusting content authors: a bad quiz answer index or a dangling reference fails the build.
5. **Dark only, no light theme.** Fleet rule: no white backgrounds. `web/app.css` defines the default dark theme (background `#0B0F1A`, accents cyan `#00E5FF` and magenta `#FF2BD6`) and a softer `dim` variant. The theme button cycles Auto, Dim, Dark. *Auto* uses Dark, or Dim when the phone asks for a light appearance, and never white. A saved "light" preference from an older edition is read as Dim. `tests/theme.test.mjs` checks the palette and that text meets WCAG AA contrast (4.5:1) on every panel colour. On Android the window, status bar and navigation bar are dark in every mode (`window_bg` is `#0B0F1A`). **Known exceptions:** (a) the 18 visual-atlas infographics are image files with light backgrounds baked in; they were not re-rendered and still show as light cards inside the dark page; (b) the print stylesheet stays black on white, because it targets paper. **[Certain]** for the CSS and tests; how it looks on a real phone has not been checked.
6. **Inline styles removed from rendered content.** v1 shipped pandoc tables with `style=` attributes that its own CSP silently blocked.

## 5. Build, test, maintain

Requirements: Node 22+, pandoc, JDK 17+, Android SDK (platform 36, build-tools 36). Gradle 8.14 (wrapper included).

```bash
npm run assemble      # validate content, render course.json, build build/course/
npm run test:unit     # node tests: schema, SRS, drills, simulator, search, content pipeline
npm run test:e2e      # headless Chromium: every route, dim/dark, phone width, flows
cd android && ./gradlew :app:lintRelease :app:testReleaseUnitTest :app:assembleRelease
```

Signing: put `storeFile`, `storePassword`, `keyAlias`, `keyPassword` in `android/keystore.properties` (git-ignored) or set `VICTORIOUS_KEYSTORE`, `VICTORIOUS_KEYSTORE_PASSWORD`, `VICTORIOUS_KEY_ALIAS`, `VICTORIOUS_KEY_PASSWORD`. Without them the release build is signed with the debug key and Gradle warns. **Back up the release keystore: losing it means users must uninstall to update.**

**When behaviour changes, update `content/manual.md` in the same PR.** The tests catch changed numbers and renamed sidebar items; they cannot catch a changed explanation, so read the matching manual section.

Editing a lesson: change the `.md` file, run `npm run assemble`, run the tests. `tests/content.test.mjs` lists which lessons are expanded (`EXPANDED`); untouched lessons must still equal v1.0.0 exactly. Add a lesson id to that set when you expand it.

Known lint warnings (9, none are errors): three newer androidx versions available, five legacy PNG launcher icons that fill their square (affects Android 7.x only), one KTX style suggestion.

## 6. Remaining work

0. **Tracks, remaining work.** (New: compile and run every Kotlin, Android and Swift sample and both mobile labs; other topics such as plain JavaScript, Swift on the server, Flutter and React Native, Rust, Go, C and C++, Docker and data science are not yet covered.) Depth passes 1 and 2 and labs plus final exams are done (tests enforce 500+ words and 7+ questions per lesson for the 11 older tracks, 450+ words for Raspberry Pi and ESP32, and a lab and exam for every track). Still to do: run the remaining labs (those listed as not verified above) end to end on real or virtual hardware and fix what breaks, check the Kotlin and Swift blocks with real compilers, write fresh exam questions instead of reusing lesson items, bring lessons to the core-course 900+ word standard, tie claims to `content/sources.json` citations, and add infographics. (Track lesson questions are already in spaced review; a dedicated flashcard deck of key terms per track is not.) Re-verify exam codes (A+, Network+, Security+) and every [Likely] fact (BlackArch ISO flavours, OWASP LLM list, LUKS2 defaults, token ratios) before each release.
1. **Deepen lessons 13 to 72** in batches of one level (6 lessons). Target 900+ words, 6+ questions, every number and answer checked by script, citations only from `content/sources.json` (add sources first; Level 2 added S154 to S156). Levels 1 and 2 are the template: insert sections into the existing text, keep the original three questions first, balance answer positions, then add the lesson ids to `EXPANDED` in `tests/content.test.mjs`.
2. **Regenerate the ebook and lab kit** from `content/` (pandoc can produce the EPUB; a PDF needs a renderer). They are currently stale.
3. **Run the APK on real devices** (Android 7, a mid-range phone, a tablet, large font size, dark mode, TalkBack). Nothing in this repository has exercised the native shell at runtime.
4. Interactive labs (an in-app terminal sandbox) and more simulator scenarios (DHCP, DNS, TCP handshake).

## 7. Future improvements

Per-lesson audio, an in-app EPUB reader, Play Store packaging (AAB, store listing, privacy declaration: the app collects no data), a content-contribution guide, and CI-published release artifacts.
