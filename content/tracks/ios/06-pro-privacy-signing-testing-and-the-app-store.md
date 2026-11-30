---
{
  "id": 6,
  "title": "Pro: privacy, signing, testing and the App Store",
  "tier": "Pro",
  "quiz": [
    {
      "question": "What happens if an app uses the camera without a usage description?",
      "options": [
        "Nothing, the camera works",
        "The camera is always allowed",
        "The app crashes when it requests access"
      ],
      "answer": 2,
      "explanation": "The purpose string is required for sensitive permissions."
    },
    {
      "question": "What does a provisioning profile tie together?",
      "options": [
        "App ID, certificate and devices or distribution",
        "Fonts and colours",
        "The app's database"
      ],
      "answer": 0,
      "explanation": "It tells the system which signed apps may run where."
    },
    {
      "question": "Who can test through TestFlight without a beta review?",
      "options": [
        "Everyone on the internet",
        "Internal testers",
        "Only Apple staff"
      ],
      "answer": 1,
      "explanation": "External testers need a brief beta review of the build."
    },
    {
      "question": "What is a good purpose string?",
      "options": [
        "The single word camera",
        "An empty string",
        "A clear sentence stating why the feature needs access"
      ],
      "answer": 2,
      "explanation": "Users should understand the benefit before they allow access."
    },
    {
      "question": "Why use Dynamic Type?",
      "options": [
        "Text scales to the reader's chosen size, improving accessibility",
        "It changes the app icon",
        "It speeds up builds"
      ],
      "answer": 0,
      "explanation": "Support it so users with different needs can read the app."
    },
    {
      "question": "What is a common cause of App Store rejection?",
      "options": [
        "Using SwiftUI",
        "Crashes, missing privacy information or placeholder content",
        "Using dark mode"
      ],
      "answer": 1,
      "explanation": "Test the exact build you submit and make the listing truthful."
    },
    {
      "question": "Why keep debug symbols for each release?",
      "options": [
        "To make the app smaller",
        "To pass review automatically",
        "To read crash reports clearly"
      ],
      "answer": 2,
      "explanation": "Symbolication turns addresses into function names."
    }
  ]
}
---

## In plain words

An app that works on your desk still has to earn user trust, be built by a signed process and pass Apple's review. This lesson is the route from a working project to a released, supportable app.

## Learn

**Privacy.** Apple expects apps to collect only what they need and to explain it. Before using sensitive APIs such as the camera, microphone, photos, location or contacts, you must add a **purpose string** to the target's settings (keys like `NSCameraUsageDescription`), written in plain language that says why you need access. The system shows it in the permission prompt, and the app crashes if the key is missing. Ask in context, handle denial gracefully and prefer system pickers that need no broad access. In App Store Connect you complete **App Privacy** details describing the data you and your third-party SDKs collect. [Likely] Apple also asks for a **privacy manifest** that declares required-reason API use and data collection for your code and SDKs, so check the current requirements before submitting.

**Signing.** Apple requires every app to be signed. A **certificate** proves your identity, an **App ID** (from the bundle identifier) names the app, **entitlements** grant capabilities such as push notifications, and a **provisioning profile** ties these to specific devices or to distribution. Xcode's **automatic signing** handles most of this once you pick your team. Keep your certificates and private keys safe, and use a CI service's managed signing rather than copying them around by hand.

**Testing.** Write unit tests for models and services (XCTest, and [Likely] the newer Swift Testing framework in current Xcode), UI tests for key flows, and use **Instruments** to profile CPU, memory leaks and energy. Test Dynamic Type, dark mode, VoiceOver, small screens and poor networks.

**Accessibility.** Use semantic controls, add `.accessibilityLabel` where the visible text is not enough, support **Dynamic Type** so text scales, and keep touch targets large and colour contrast high. Accessible apps work better for everyone.

**Distribution.** Upload a build from Xcode to **App Store Connect**, then use **TestFlight**: internal testers can try builds quickly, and external testers require a brief beta review. [Certain] Prepare screenshots, a description, a privacy policy URL and review notes, including demo credentials if the app needs a login. Submit for review and follow the **App Store Review Guidelines**, which cover functionality, safety, privacy and payments. Increase the build number for every upload, and release in phases if you want a gradual rollout.

## Worked example

A pre-submission checklist:

```text
1. Version and build number bumped; release notes written
2. Purpose strings written for every sensitive permission used
3. App Privacy answers match what the app and SDKs really do
4. Real-device test: oldest supported iPhone, poor network, dark mode, VoiceOver
5. Archive with release configuration; upload; wait for processing
6. TestFlight internal pass, then external pass; fix crashes first
7. Review notes and demo account ready; privacy policy URL working
8. Submit; plan a phased release and watch crash reports
```

## Going deeper: why apps are rejected

Common reasons are crashes, broken links, missing or misleading privacy information, requests for permissions the app does not justify, placeholder content, and payments handled outside the platform rules. Read the rejection message, fix the exact point and reply politely in Resolution Center. Avoid private APIs, which Apple's tooling and review detect. Track crashes with Xcode Organizer and your own diagnostics, keeping debug symbols so reports can be read.

## Practice

1. Add a camera feature and write a clear purpose string; see what the permission prompt shows.
2. Turn on VoiceOver and Dynamic Type's largest size and fix one layout problem.
3. Write one unit test and one UI test and run them.
4. Work through the checklist above against your project without uploading.

## Common mistake

Writing a vague purpose string such as "needs camera". Say what the user gets: "to scan a QR code to add a device".
