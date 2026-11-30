---
{
  "title": "Lab: a SwiftUI notes app, a safe fetch and a submission rehearsal",
  "minutes": 150
}
---

## Goal

Build a small SwiftUI notes app with a model, navigation, a safe JSON fetch and tests, then rehearse the TestFlight and App Store checklist without submitting anything.

## Safety and scope

You need **your own** Mac with Xcode. Use the Simulator, and a **spare** or personal iPhone only if you want to test on a device. Use fictional notes and a JSON source you control or a public sample endpoint; send no personal data. Do not upload a build to App Store Connect unless you intend to, and keep signing certificates and keys out of version control. If you have no Mac, do the Swift language steps (2 to 3) with a Swift toolchain on Linux and stop there.

## Steps

1. **Project.** Create an iOS App named `VictoriousNotes` using SwiftUI. Run it on the Simulator.
2. **Language warm-up.** In a playground or a small command-line package, write a `LoadState` enum with associated values and a `switch` over it, plus a function that uses `guard let`.
3. **Model.** Create an `@Observable` (or `ObservableObject` for older targets) `NotesModel` with `notes` and `add(_:)`. Write one unit test for it that does not import SwiftUI.
4. **Screens.** Build a list screen, an add field with a binding, and a detail screen using `NavigationStack` and `navigationDestination`. Give every note a stable id.
5. **Persistence.** Save notes as JSON with `Codable` to the documents folder and reload them on launch. Verify they survive quitting the app.
6. **Fetch.** Add a button that loads sample notes from an HTTPS URL with `URLSession` and `async`/`await`. Show loading, success and error states; test the error state by turning off the Mac's network.
7. **Accessibility.** Turn on the largest Dynamic Type size and VoiceOver, and fix one problem.
8. **Rehearsal.** Go through the pre-submission checklist from lesson 6. List which permissions the app uses (the right answer is none) and write the one-sentence privacy answer you would give.

## Check your result

- Notes persist across launches and the detail screen opens the right note.
- The unit test passes, and breaking `add` makes it fail.
- With the network off, the app shows an error message and does not crash.

## Clean up

Delete the Simulator devices you no longer need, remove any provisioning profiles or test certificates you created for the lab, and keep the project in version control without secrets.
