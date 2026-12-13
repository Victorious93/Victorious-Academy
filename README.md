<div align="center">

<img src="android/app/src/main/res/mipmap-xxxhdpi/ic_launcher.png" width="140" alt="Victorious Academy logo"/>

# Victorious Academy

**Victorious Networking Academy: an offline networking course in an Android app.**

<p>
  <a href="https://github.com/Victorious93/Victorious-Academy/actions/workflows/ci.yml"><img src="https://img.shields.io/github/actions/workflow/status/Victorious93/Victorious-Academy/ci.yml?branch=main&style=flat-square&labelColor=0B0F1A&logo=githubactions&logoColor=00E5FF&label=CI" alt="CI"/></a>
  <img src="https://img.shields.io/badge/platform-Android-00E5FF?style=flat-square&labelColor=0B0F1A" alt="Platform"/>
  <a href="https://victorious-framework.pages.dev"><img src="https://img.shields.io/badge/Victorious-Framework-FF2BD6?style=flat-square&labelColor=0B0F1A" alt="Victorious Framework"/></a>
</p>

<p><a href="https://victorious-framework.pages.dev">Victorious Framework</a></p>

</div>

---

## Features

- **Self-contained offline course:** 72 networking lessons, 24 labs, 280+ quiz questions, a glossary, a hardware guide and videos, shipped inside the app.
- **Academy tracks** cover 27 subjects with 165 lessons, including Python, Java, TypeScript, Kotlin, Git and GitHub, SQL, Android app development and iPhone development with Swift, a capstone lab for each track, and final assessments.
- **Security tools** adds hands-on WireGuard setup, Nmap inventory, and Burp Suite HTTP analysis, with defensive case studies for Metasploit, BeEF, and the Social-Engineer Toolkit.
- **Nmap inventory comparison** opens from Calculators and the Nmap track. Compare two saved XML reports offline, with samples and a separate view of one-sided port observations.
- **Edition 2.x learning tools:** spaced-repetition review (core questions, glossary and every Academy track lesson question) and flashcards, randomized subnetting drills, a packet-journey simulator, ranked search, a dark neon theme with a dim variant, video scene markers and an expanded Level 1 and Level 2 (lessons 1 to 12).
- **How-to manual** built into every APK (sidebar: *How-to manual*): navigation, lessons, labs, quizzes, tracks, review, drills, simulator, progress backups, privacy, and installing and updating the APK.
- **Private by design:** the app declares **no `INTERNET` permission** and requests no permissions at all. It runs the course in a locked-down Android WebView.
- **Companion videos:** Six offline lessons feature Kokoro narration, captions, transcripts, and chapter links. The app remembers each video's playback speed and position.
- Planned work includes deeper core and track lessons and updated ebook and lab files. The current ebook and lab kit match edition 1.0.0.

The Android shell builds, lints, unit-tests and signs in CI, but has **not been run on a device** yet, per the project guide.

## Install

This is a private repository and no release is published. The project guide says release APKs are signed locally with a key that is not in the repo. CI uploads a build as the `apk-debug-signed` artifact on each run. Package id: `framework.victorious.networking.v2` (installs beside v1.0.0), minSdk 24, targetSdk 36.

## Build from source

Requires Node 22+, pandoc, JDK 17 and the Android SDK (platform 36).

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

Details on status, architecture and remaining work are in [docs/Victorious-Guide.md](docs/Victorious-Guide.md).

---

## Victorious fleet

Victorious Academy is part of the [Victorious Framework](https://victorious-framework.pages.dev), a family of Android and PC tools by Don Victor. **Every app works standalone; fleet integrations are optional** and never required.

Related: [victorious-framework](https://github.com/Victorious93/victorious-framework) (framework site and docs), [victorious-fleet](https://github.com/Victorious93/victorious-fleet) (index of all fleet apps), [fleet-manifest](https://github.com/Victorious93/fleet-manifest) (fleet status feed). The full roster lives in [victorious-fleet](https://github.com/Victorious93/victorious-fleet), and live status is in [fleet-manifest](https://github.com/Victorious93/fleet-manifest).

## Contributing

Issues and pull requests are welcome. Keep changes focused, match the existing code style, never commit secrets or release keys, and keep any fleet integration optional so the app still works on its own. Open a PR against the default branch and wait for CI to pass.

## License

No license file has been added yet. This is a private repository.
