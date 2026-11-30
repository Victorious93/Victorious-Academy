---
{
  "id": 6,
  "title": "Pro: security, testing, performance and release",
  "tier": "Pro",
  "quiz": [
    {
      "question": "Why should an API secret not be embedded in an app?",
      "options": [
        "Secrets make the app too large",
        "The package can be unpacked and the secret extracted",
        "Android forbids strings"
      ],
      "answer": 1,
      "explanation": "Move sensitive operations behind a server that authenticates and authorises the user."
    },
    {
      "question": "What does Play App Signing give you?",
      "options": [
        "Free hosting",
        "Automatic tests",
        "Google holds the signing key and you use a resettable upload key"
      ],
      "answer": 2,
      "explanation": "A lost upload key can be reset, which is safer than losing the only signing key."
    },
    {
      "question": "Why keep the R8 mapping file for each release?",
      "options": [
        "To read crash stack traces from obfuscated builds",
        "To speed up the build",
        "To sign the app"
      ],
      "answer": 0,
      "explanation": "The mapping translates renamed symbols back to source names."
    },
    {
      "question": "What does StrictMode help find?",
      "options": [
        "Spelling errors",
        "Accidental disk or network use on the main thread",
        "Missing images"
      ],
      "answer": 1,
      "explanation": "It reports violations in debug builds so you can fix jank before release."
    },
    {
      "question": "What is a staged rollout?",
      "options": [
        "Releasing only to the developer",
        "Testing without devices",
        "Releasing to a growing percentage of users and halting if problems appear"
      ],
      "answer": 2,
      "explanation": "It limits the blast radius of a bad release."
    },
    {
      "question": "What does android:exported control?",
      "options": [
        "Whether a component can be started by other apps",
        "Whether the app exports data to a file",
        "The icon size"
      ],
      "answer": 0,
      "explanation": "Export only components that other apps genuinely need to call."
    },
    {
      "question": "Why can certificate pinning be risky?",
      "options": [
        "It makes HTTPS slower than HTTP",
        "An expired or changed pinned certificate can lock users out without an update plan",
        "It is forbidden on Android"
      ],
      "answer": 1,
      "explanation": "Understand the operational cost before adding it."
    }
  ]
}
---

## In plain words

The last mile is where apps fail users: leaked secrets, crashes nobody tested, slow starts and botched releases. Professionals build these checks in from the beginning.

## Learn

**Security.** Assume the APK will be unpacked and read. **Never ship secrets** such as API keys or private tokens inside the app; a key in a client is a public key, so protect sensitive actions on your server. Store user tokens with encryption backed by the **Android Keystore**, and never log personal data. Components with intent filters must declare **`android:exported`** explicitly on current target versions, and you should export only what other apps truly need. Keep **cleartext traffic off** and consider a network security configuration for any special trust rules. Validate all data from intents, links and servers, and use `FLAG_IMMUTABLE` on pending intents unless you need mutability. Enable **R8** in release to shrink and obfuscate, understanding that obfuscation slows reverse engineering but does not hide secrets.

**Testing.** Write fast local **unit tests** (JUnit, fake repositories, `runTest`) for ViewModels and rules, and **instrumented** or Compose UI tests for key flows on a device or emulator, using the Compose test rule to find nodes by semantics. A few reliable tests that run on every change beat many flaky ones. Test rotation, process death, no network and a slow network.

**Performance.** Keep the main thread free: no disk, network or heavy loops. Use **StrictMode** in debug builds to catch violations, the profiler for CPU, memory and network, and **baseline profiles** to speed up startup. Measure **cold start**, jank in scrolling lists and memory leaks. Use **Android Vitals** after launch to see real-world crash and ANR rates.

**Release.** Increase `versionCode` for every upload and set a human-readable `versionName`. Use **Play App Signing**: Google holds the app signing key and you sign uploads with a separate **upload key**, which can be reset if lost. Keep keystores and passwords out of version control. Release gradually: internal testing, then closed or open testing, then a **staged rollout** that you can halt. Complete the store listing, the data safety form and the target-API requirement for the current policy year.

## Worked example

A release checklist you can run before each upload:

```text
1. Version: versionCode bumped, versionName set, changelog written
2. Build: release AAB built with R8 on; mapping file saved for crash decoding
3. Tests: unit and UI tests green; manual pass for rotation, offline, low memory
4. Security: no keys or logs of personal data; exported flags reviewed; HTTPS only
5. Signing: upload key used, keystore backed up outside the repo
6. Rollout: internal track first, then 5 percent staged rollout; watch Vitals
```

Keep the R8 **mapping file** for every release; without it a crash stack trace from users is unreadable.

## Going deeper: threat modelling for a mobile app

List what an attacker could reach: the device (rooted or not), the network, other apps, your server and your build pipeline. For each, ask what the worst outcome is and which control is cheapest. Typical cheap, high-value controls are server-side authorisation, short-lived tokens, certificate validation with the system store, and minimal permissions. Only add heavier measures such as certificate pinning after you understand the operational cost: a pinned certificate that expires without an update strategy can lock every user out.

## Practice

1. Search your project for hard-coded keys, tokens and URLs, and decide what moves to the server.
2. Write a unit test for a ViewModel with a fake repository, and one Compose UI test.
3. Enable StrictMode in a debug build and fix one violation.
4. Make a release build locally and confirm the mapping file is produced.

## Common mistake

Embedding an API secret in the app and relying on obfuscation to hide it. Anything on the device can be extracted, so keep secrets on the server.
