---
{
  "title": "Lab: a small notes app with state, storage and a release checklist",
  "minutes": 150
}
---

## Goal

Build a small notes app in Kotlin with Jetpack Compose, a ViewModel, local storage and tests, then run through a release checklist without publishing anything.

## Safety and scope

Use Android Studio on **your own** computer with an emulator or **your own** spare test phone. Use only fictional notes, never real personal data. Do not publish to Google Play, and do not add an `INTERNET` permission unless you choose the optional network step and understand why. Keep any keystore you create in a folder outside the repository.

## Steps

1. **Project.** Create an Empty Activity (Compose) project named `VictoriousNotes`. Run it on the emulator and read the log with `adb logcat`.
2. **Screen.** Build a screen with a text field, an Add button and a `LazyColumn`. Hoist state so the stateless composable has a preview.
3. **ViewModel.** Move the list into a `ViewModel` exposed as a `StateFlow` and collect it with `collectAsStateWithLifecycle`.
4. **Survive rotation.** Rotate the emulator and confirm the list stays. Then enable "Don't keep activities" and note what you lose.
5. **Storage.** Add Room (or DataStore for a simple list) so notes remain after you force-stop and reopen the app.
6. **Permission thought experiment.** Write down which permissions this app needs (the correct answer is none) and what each extra one would cost in user trust.
7. **Tests.** Write a unit test for the ViewModel with a fake repository and one Compose UI test that adds a note.
8. **Release rehearsal.** Build a release bundle locally with R8 on, find the mapping file, and tick every item on the checklist from lesson 6 without uploading.

## Check your result

- Notes survive rotation and a full app restart.
- Both tests pass, and removing the add-note logic makes at least one fail.
- The manifest declares no permissions you cannot justify.

## Clean up

Delete the emulator image if you no longer need it, remove any test keystore, and uninstall the debug app from the phone.
