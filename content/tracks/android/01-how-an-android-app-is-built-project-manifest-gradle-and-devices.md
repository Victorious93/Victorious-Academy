---
{
  "id": 1,
  "title": "How an Android app is built: project, manifest, Gradle and devices",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "Which file declares an app's components and permissions?",
      "options": [
        "build.gradle.kts",
        "strings.xml",
        "AndroidManifest.xml"
      ],
      "answer": 2,
      "explanation": "The manifest tells the system what the app contains and what it may do."
    },
    {
      "question": "What does minSdk control?",
      "options": [
        "The oldest Android version the app can be installed on",
        "The newest version it supports",
        "The size of the app"
      ],
      "answer": 0,
      "explanation": "Devices below minSdk cannot install the app."
    },
    {
      "question": "What does `adb logcat` show?",
      "options": [
        "The app's source code",
        "The system and app log messages from a device",
        "The battery level only"
      ],
      "answer": 1,
      "explanation": "Logcat is the first tool for debugging crashes and behaviour."
    },
    {
      "question": "What is an AAB used for?",
      "options": [
        "Running on the emulator only",
        "Storing user data",
        "Uploading to Google Play, which generates device-specific APKs from it"
      ],
      "answer": 2,
      "explanation": "An App Bundle lets the store deliver smaller, tailored downloads."
    },
    {
      "question": "Why choose the application id carefully?",
      "options": [
        "It uniquely identifies the app, and changing it creates a different app",
        "It controls the colour theme",
        "It sets the minimum version"
      ],
      "answer": 0,
      "explanation": "Updates, data and store listings are tied to the id."
    },
    {
      "question": "What does R8 do in a release build?",
      "options": [
        "Runs unit tests",
        "Shrinks and obfuscates code",
        "Draws the interface"
      ],
      "answer": 1,
      "explanation": "It removes unused code and renames symbols, which can require keep rules."
    },
    {
      "question": "Which is the safest way to try an app without a phone?",
      "options": [
        "Editing the APK by hand",
        "Running it on a web server",
        "An Android emulator (AVD)"
      ],
      "answer": 2,
      "explanation": "The emulator provides a virtual device for development."
    }
  ]
}
---

## In plain words

An Android app is a folder of code and resources that a build tool turns into one installable file. The phone's system then unpacks, starts and stops it according to a description the app provides.

## Learn

Install **Android Studio**, which bundles the editor, the Android SDK, the emulator and the build tools. A new project contains the same few parts every time. **`AndroidManifest.xml`** declares the app's components (activities, services and so on), the permissions it requests and which screen is the launcher. **`src/main/kotlin`** (or `java`) holds your code and **`res/`** holds resources: layouts, strings, colours and images. The **Gradle** build files, usually `build.gradle.kts`, set the application id, the SDK versions, and the libraries your app depends on.

Three numbers matter. **`minSdk`** is the oldest Android version you support, **`targetSdk`** is the version whose behaviour you have tested against, and **`compileSdk`** is the SDK your code compiles with. The platform applies newer behaviour changes to apps that target newer versions, and Google Play raises the minimum target level on a regular schedule, so check the current Play policy page before you publish. The **application id** (for example `com.example.notes`) uniquely identifies your app on a device and in the store; choose it once, because changing it later creates a different app.

Builds produce an **APK** (an installable package) or an **AAB** (Android App Bundle), which Google Play uses to generate device-specific APKs. [Likely] Play requires bundles for new apps, so confirm in Play Console. Run your app on an **emulator** (an Android Virtual Device) or a real phone with **USB debugging** on. The command-line bridge is `adb`: `adb devices` lists connected devices, `adb install app-debug.apk` installs, and `adb logcat` shows the system log, which is your main debugging window.

## Worked example

Create a project with the Empty Activity template, then read these three things in order. Open the manifest and find the `<activity>` with the `MAIN` and `LAUNCHER` intent filter: that is the screen that starts first. Open `build.gradle.kts` and find `applicationId`, `minSdk` and the `dependencies` block. Run the app on an emulator, then run `adb logcat` and add `Log.d("Notes", "started")` to your activity to see your own message appear in the log.

## Going deeper: debug and release builds

Gradle defines **build types**. `debug` is signed with an automatically generated debug key and is easy to inspect; `release` is meant for users and normally turns on **R8**, which shrinks and obfuscates code. A bug that appears only in release is often a missing keep rule for reflection. Dependencies are declared by coordinates such as `group:artifact:version`, and a **version catalog** (`libs.versions.toml`) keeps versions in one file. When a build fails, read the first error, not the last; the later ones are usually consequences.

## Practice

1. Create the Empty Activity project and run it on an emulator.
2. Find the launcher activity in the manifest and rename the app label in `strings.xml`.
3. Use `adb logcat` to filter lines tagged with your own log tag.
4. List what `minSdk`, `targetSdk` and `compileSdk` each control in your own words.

## Common mistake

Changing the application id late in a project or copying a project folder and forgetting to change it. Two apps with the same id overwrite each other on the device.
