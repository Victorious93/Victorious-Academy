<div align="center">

<img src="docs/assets/banner.png" alt="Victorious Academy — Part of the Victorious Framework fleet" width="1280" />

# Victorious Academy

**An offline networking course in an Android app, with 27 more tracks to learn from.**

Works on its own; fleet integration (droidcommand-AI) is optional

<p>
  <a href="https://github.com/Victorious93/Victorious-Academy/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Victorious93/Victorious-Academy/ci.yml?branch=main&style=flat-square&label=CI&labelColor=0B0F1A&color=00E5FF" alt="CI" /></a>
  <img src="https://img.shields.io/badge/Version-2.4.0-00E5FF?style=flat-square&labelColor=0B0F1A" alt="Version: 2.4.0" />
  <img src="https://img.shields.io/badge/Platform-Android-00E5FF?style=flat-square&labelColor=0B0F1A" alt="Platform: Android" />
  <img src="https://img.shields.io/badge/Internet-No%20permission-00E5FF?style=flat-square&labelColor=0B0F1A" alt="Internet: No permission" />
  <a href="https://victorious-framework.pages.dev"><img src="https://img.shields.io/badge/Fleet-Victorious_Framework-FF2BD6?style=flat-square&labelColor=0B0F1A" alt="Victorious Framework fleet" /></a>
</p>

</div>

## What it is

Victorious Networking Academy, packed into an Android app. The whole course runs inside the app in a locked-down WebView. It asks for **no permissions at all**, and it declares no `INTERNET` permission. Package id: `framework.victorious.networking.v2` (installs beside v1.0.0). Version **2.4.0** (build 6), minSdk 24, targetSdk 36.

## Features

**The course**
- **72 networking lessons, 24 labs, 280+ quiz questions,** a glossary, a hardware guide and videos, all shipped inside the app.
- **27 Academy tracks, 165 lessons,** including Python, Java, TypeScript, Kotlin, Git and GitHub, SQL, Android app development and iPhone development with Swift. Each track has a capstone lab and a final assessment.
- **Security tools:** hands-on WireGuard setup, Nmap inventory and Burp Suite HTTP analysis, with defensive case studies for Metasploit, BeEF and the Social-Engineer Toolkit. These teach on systems the learner owns or is allowed to test.
- **Nmap inventory comparison:** compare two saved XML reports offline.
- **Companion videos:** six offline lessons with narration, captions, transcripts and chapter links. The app remembers playback speed and position.

**Learning tools**
- **Quiz engine:** instant check, retry missed questions and shuffled options. Question types include multi-select, ordering and typed answers.
- **Placement check** and **mastery meters** per level and per track.
- **Goals dashboard:** a daily goal, activity streak, weekly stats and a next-best-action tip.
- **Notes hub and mistakes notebook,** with a "review my mistakes" session.
- **Practice terminal:** a simulated shell and broken-network scenarios, an offline model over documentation addresses with fixed grading.
- **Timed practice exams,** a weak-area report and a progress certificate. These are practice only, built from the course's own questions, with no official exam objective mapping.
- Spaced-repetition review and flashcards (core questions, glossary and every track question), randomized subnetting drills, a packet-journey simulator, ranked search and video scene markers.

**Comfort and privacy**
- Dark neon theme (a dim variant replaces the old light theme), text size and line spacing controls, named controls, and contrast and focus tests.
- **How-to manual** built into every APK (sidebar: *How-to manual*).
- Progress stays on the phone, with backup and import.

## Status

- [Certain] CI assembles the web app, runs the unit and end-to-end tests, and builds and lints the Android shell and uploads a signed debug build as the `apk-debug-signed` artifact.
- [Certain] The Android shell has **not been run on a device** yet, per the project guide.
- [Certain] **No GitHub release is published.** Release APKs are signed locally with a key that is not in the repo.
- Planned: deeper core and track lessons, and updated ebook and lab files (the current ebook and lab kit match edition 1.0.0).

## Install

No release exists, so there is no download link. Use the `apk-debug-signed` artifact from a CI run, or build from source.

## Build from source

Needs Node 22+, pandoc, JDK 17 and the Android SDK (platform 36).

```bash
npm run assemble && npm run test:unit && npm run test:e2e
cd android && ./gradlew :app:assembleRelease
```

## Layout

| Path | What |
|---|---|
| `content/` | Lesson, lab, quiz, glossary and reference sources |
| `web/` | Offline web app code |
| `media/videos/` | Video, captions and transcripts |
| `legacy/` | Data extracted from v1.0.0, kept for provenance and regression tests |
| `android/` | Gradle project (Kotlin WebView shell) |
| `scripts/`, `tests/` | Build scripts, unit and end-to-end tests |

Status, architecture and remaining work: [docs/Victorious-Guide.md](docs/Victorious-Guide.md).

## License

[Certain] No license file has been added yet.

## Part of the Victorious fleet

Built by Victorious (Don Victor, Team Victorious). See the [fleet roster](https://github.com/Victorious93/victorious-fleet), live status in [fleet-manifest](https://github.com/Victorious93/fleet-manifest), and the [Victorious Framework site](https://victorious-framework.pages.dev). Victorious Academy is also the home of the lessons behind [VictorBreach](https://github.com/Victorious93/VictorBreach).
