# CLAUDE.md — Victorious Academy

Notes for AI coding agents working in this repository. The living project guide is
[docs/Victorious-Guide.md](docs/Victorious-Guide.md): status, artifacts, architecture, decisions and remaining work.
**Read it first and update it whenever the project changes**, keeping its Certain / Likely / Guessing labels.

## What this repo is

An offline networking course (plus 27 Academy tracks) shipped as an Android app: a web app in a locked-down
WebView. Package id `framework.victorious.networking.v2`, version 2.14.0. The repo is **public** (it was made public on Dec 13, 2026). The Android shell
builds, lints, tests and signs in CI but has **not been run on a device**.

## Hard rules

1. **Offline and permission-free.** The app declares no `INTERNET` permission and requests no permissions. Keep it
   that way: no remote fonts, scripts, analytics or video streaming.
2. **`AssetPolicy` decides what the WebView may load and which bridge calls exist.** Any new bridge call needs a
   policy entry and a unit test; never open the WebView to arbitrary URLs or file paths.
3. **Content changes go through the pipeline.** Edit `content/` sources and rebuild with `npm run assemble`; never
   hand-edit generated output. `legacy/` is provenance for regression tests: do not change it.
4. **Security lessons stay defensive.** Tool tracks (Nmap, Burp, WireGuard, Metasploit, BeEF, SET) teach on systems
   the learner owns or is authorised to test; keep that framing.
5. Release keys live outside the repo. No releases, tags or deploys without the owner's say-so.

## Build and test

```sh
npm run assemble && npm run test:unit && npm run test:e2e   # Node 22+, pandoc; e2e uses Playwright Chromium
cd android && ./gradlew :app:lintRelease :app:testReleaseUnitTest :app:assembleRelease   # JDK 17, SDK 36
```

CI (`.github/workflows/ci.yml`) runs both: web assemble, unit and end-to-end tests, then the Android lint, unit
tests and release build.

---
*Victorious Framework*

## Standing documentation rule

Whenever you add a feature, add new code, or merge a PR that changes behavior in this repo, you MUST:

1. Update this repo's README to mirror the change, so a reader knows what the project does now.
2. Record the change for the Fleet Guide handbook (the offline fleet to-do manual maintained by the Fleet Guide bot), so the handbook stays current.

Shared fleet standard: [victorious-fleet CLAUDE.md](https://github.com/Victorious93/victorious-fleet/blob/main/CLAUDE.md) and [fleet-manifest ROADMAP.md](https://github.com/Victorious93/fleet-manifest/blob/main/ROADMAP.md).
