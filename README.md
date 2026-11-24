# Victorious Academy

**Victorious Networking Academy**: a self-contained offline course (72 lessons, 24 labs, 264+ quiz questions, glossary, hardware guide, videos) shipped as an Android app. Part of the Victorious Framework.

Edition 2.0 adds spaced-repetition review and flashcards, randomized subnetting drills, a packet-journey simulator, ranked search, a light/dark theme, video scene markers, and an expanded Level 1. The app requests no permissions and has no network access.

See [`docs/Victorious-Guide.md`](docs/Victorious-Guide.md) for status, architecture, build steps and remaining work.

```bash
npm run assemble && npm run test:unit && npm run test:e2e
cd android && ./gradlew :app:assembleRelease
```
