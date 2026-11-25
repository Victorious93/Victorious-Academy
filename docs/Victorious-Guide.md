# Victorious Networking Academy: Victorious Framework Guide

Living project guide. Update it whenever the project changes. Last updated: 2026-11-25 (version 2.2.0, deepening pass 1).

Confidence labels: **[Certain]** verified by running or inspecting it in this build session; **[Likely]** strong inference, not directly verified; **[Guessing]** assumption.

## 1. Status

| Area | State | Notes |
|---|---|---|
| Source tree reconstructed from the v1.0.0 APK | Finished | `web/`, `content/`, `media/`, `legacy/` |
| Content pipeline (Markdown to course JSON) | Finished | Reproduces all 96 v1.0.0 lessons and labs byte for byte. **[Certain]** (tests) |
| Android shell (Kotlin, Gradle, API 24 to 36) | Finished, **not run on a device** | Compiles, lints, unit-tests, signs. No emulator was available. **[Certain]** for build, **[Guessing]** for runtime behaviour on hardware |
| Learning mechanics | Finished | Spaced repetition, flashcards, drills, packet simulator, light/dark theme, ranked search |
| Academy tracks (13 subjects, 93 lessons) | **Finished (first release)** | Computer science, AI, Linux, Kali, Arch, BlackArch, A+, Network+, Security+, PC building, Raspberry Pi, ESP32, Hak5. About 32,000 words and 411 quiz questions (5 to 6 per lesson), validated by `tests/tracks.test.mjs`. **Not run on a device.** Depth is lower than the expanded core lessons (roughly 350 to 600 words each); see section 6 |
| Deeper lesson content | **In progress** | Levels 1 and 2 (lessons 1 to 12) expanded to roughly 900 to 1,250 words each with six questions each. Lessons 13 to 72 unchanged from v1.0.0 |
| Video | **Deferred** | Not re-produced. Added lesson links and scene markers only |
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

* **Content**: each lesson is `content/lessons/NN-slug.md`, with a JSON front-matter block (id, title, level, visual, references, quiz) and a Markdown body. `scripts/build-content.mjs` validates everything (numbering, quiz shape, references exist, visuals exist, duplicate options) and renders HTML with `pandoc -f markdown -t html5 --no-highlight`.
* **Web app**: ES modules, no framework, no network. `core.mjs` (progress schema, subnet maths), `srs.mjs` (Leitner scheduler), `drills.mjs`, `sim.mjs`, `search.mjs`, `features.mjs` (review, drills and simulator views), `theme.mjs`, `app.js` (router and the original views). Strict CSP (`style-src 'self'`): no inline styles anywhere.
* **Android**: one `MainActivity` and a WebView. `AssetPolicy` (pure Kotlin) decides what may be served and which bridge calls are allowed. `CourseBridge` is the only door from JavaScript to native code. Every host other than the app's own origin is answered with HTTP 403, and the manifest has **no INTERNET permission**. **[Certain]** (`aapt2 dump xmltree`)

### Academy tracks (added in 2.2.0)

* **Source:** `content/tracks/<slug>/track.json` (id, order, title, pathway, summary, outcomes, prerequisites, optional `exam` note, optional `core` links to the 72 networking lessons) plus `NN-slug.md` lessons. Lesson front matter: `id`, `title`, `tier` (Beginner, Intermediate, Advanced or Pro, never going backwards within a track) and `quiz` (3 to 8 questions). `scripts/lib/content.mjs` validates numbering, tiers, quiz shape, `(#lesson/N)` and `(#track/slug/N)` links, and placeholder text, then emits `course.tracks`.
* **Web:** `web/tracks.mjs` renders the index (roadmaps, pathways), track pages and lessons with quizzes. Progress is stored separately under `victorious-academy-tracks-v1`, so the original progress schema and its tests are untouched. The My progress backup file now carries a `tracks` object; importing an old backup without it simply leaves tracks empty. Imported or stored state is re-validated against the known course (`sanitizeTrackState`) and quiz scores are recomputed, never trusted.
* **Search** includes track lessons. The home page and sidebar link to the tracks.
* **Authoring note:** the first release was generated from compact lesson sources, then written out as Markdown. The Markdown files are now the source of truth; edit them directly.
* **Certification tracks** (A+, Network+, Security+) carry an `exam` note that labels the exam code as **[Likely]** and tells the learner to confirm the current official objectives. Re-check the codes before each release: [Guessing] newer versions may exist.
* **Safety stance for Kali, BlackArch and Hak5:** every lesson keeps authorisation and scope in front of the learner, teaches on equipment the learner owns, uses a harmless visible marker payload, and includes the defender's view.

## 4. Decisions and why

1. **Side-by-side package id.** The v1 signing key was not available, and Android refuses to update an app signed with a different key. v2 therefore uses a new id and installs next to v1. Import a v1 progress backup into v2 from *My progress*.
2. **Own asset server instead of `WebViewAssetLoader`'s handler.** The stock handler guesses `.mjs` files as plain text, which breaks ES modules, and it does not do HTTP Range requests, which video seeking needs.
3. **Progress schema v2** is a strict superset of v1; v1 backups import and upgrade. When a lesson's quiz changes shape, old attempts for that lesson are dropped (`reconcile` in `core.mjs`) rather than mis-graded. Expanded lessons keep their original questions first so review-card ids stay stable.
4. **Strict validation at build time** rather than trusting content authors: a bad quiz answer index or a dangling reference fails the build.
5. **Inline styles removed from rendered content.** v1 shipped pandoc tables with `style=` attributes that its own CSP silently blocked.

## 5. Build, test, maintain

Requirements: Node 22+, pandoc, JDK 17+, Android SDK (platform 36, build-tools 36). Gradle 8.14 (wrapper included).

```bash
npm run assemble      # validate content, render course.json, build build/course/
npm run test:unit     # node tests: schema, SRS, drills, simulator, search, content pipeline
npm run test:e2e      # headless Chromium: every route, light/dark, phone width, flows
cd android && ./gradlew :app:lintRelease :app:testReleaseUnitTest :app:assembleRelease
```

Signing: put `storeFile`, `storePassword`, `keyAlias`, `keyPassword` in `android/keystore.properties` (git-ignored) or set `VICTORIOUS_KEYSTORE`, `VICTORIOUS_KEYSTORE_PASSWORD`, `VICTORIOUS_KEY_ALIAS`, `VICTORIOUS_KEY_PASSWORD`. Without them the release build is signed with the debug key and Gradle warns. **Back up the release keystore: losing it means users must uninstall to update.**

Editing a lesson: change the `.md` file, run `npm run assemble`, run the tests. `tests/content.test.mjs` lists which lessons are expanded (`EXPANDED`); untouched lessons must still equal v1.0.0 exactly. Add a lesson id to that set when you expand it.

Known lint warnings (9, none are errors): three newer androidx versions available, five legacy PNG launcher icons that fill their square (affects Android 7.x only), one KTX style suggestion.

## 6. Remaining work

0. **Deepen the remaining track lessons.** Pass 1 is done for Linux, A+, Network+ and Security+: every lesson now has an "In plain words" opener, a "Going deeper" section and 7 to 8 questions (500 to 800 words each, enforced by `tests/tracks.test.mjs`). Raspberry Pi and ESP32 (added later) were written at 6 questions and 450 to 650 words per lesson (enforced by tests) with a plain-words opener, and link to core lessons 49 to 54. Still at the first-release depth (about 350 to 600 words, 5 to 6 questions): Kali, Arch, BlackArch, PC building, computer science, AI and Hak5. Even the deepened lessons are below the core-course 900+ word standard, and their claims are not yet tied to `content/sources.json` citations; do that next. Add labs and a final exam per track, a track-level flashcard deck for spaced review, and more infographics. Track quizzes are not yet part of the spaced-repetition review.
1. **Deepen lessons 13 to 72** in batches of one level (6 lessons). Target 900+ words, 6+ questions, every number and answer checked by script, citations only from `content/sources.json` (add sources first; Level 2 added S154 to S156). Levels 1 and 2 are the template: insert sections into the existing text, keep the original three questions first, balance answer positions, then add the lesson ids to `EXPANDED` in `tests/content.test.mjs`.
2. **Regenerate the ebook and lab kit** from `content/` (pandoc can produce the EPUB; a PDF needs a renderer). They are currently stale.
3. **Run the APK on real devices** (Android 7, a mid-range phone, a tablet, large font size, dark mode, TalkBack). Nothing in this repository has exercised the native shell at runtime.
4. **Video**: no text-to-speech engine was available in the build environment, so no new narrated video could be produced. v1 videos are 720p at 12 fps with 22 kHz mono synthetic narration and cover 26 of 72 lessons.
5. Interactive labs (an in-app terminal sandbox) and more simulator scenarios (DHCP, DNS, TCP handshake).

## 7. Future improvements

Per-lesson audio, an in-app EPUB reader, Play Store packaging (AAB, store listing, privacy declaration: the app collects no data), a content-contribution guide, and CI-published release artifacts.
