---
{
  "id": 2,
  "title": "Activities, the lifecycle and configuration changes",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What happens to an activity by default when the device is rotated?",
      "options": [
        "It is destroyed and recreated",
        "Nothing changes",
        "The app is closed"
      ],
      "answer": 0,
      "explanation": "The system recreates it to load resources for the new configuration."
    },
    {
      "question": "Which survives a configuration change but not process death?",
      "options": [
        "Data in a saved database",
        "Data held in a ViewModel",
        "Data in DataStore"
      ],
      "answer": 1,
      "explanation": "A ViewModel lives in memory, so it is lost if the process is killed."
    },
    {
      "question": "Which API saves simple UI state across rotation and process death in Compose?",
      "options": [
        "remember",
        "a global variable",
        "rememberSaveable"
      ],
      "answer": 2,
      "explanation": "rememberSaveable stores values in the saved instance state."
    },
    {
      "question": "What is the order of the first lifecycle callbacks?",
      "options": [
        "onCreate, onStart, onResume",
        "onResume, onCreate, onStart",
        "onStart, onCreate, onResume"
      ],
      "answer": 0,
      "explanation": "The activity is created, becomes visible, then becomes interactive."
    },
    {
      "question": "Why is holding an Activity reference in a singleton a problem?",
      "options": [
        "It makes the app faster",
        "It leaks the destroyed screen and its memory",
        "It changes the theme"
      ],
      "answer": 1,
      "explanation": "Objects outliving the activity should not reference it."
    },
    {
      "question": "What is an implicit intent?",
      "options": [
        "An intent that names its target class",
        "A saved state bundle",
        "A request describing an action for the system to match to an app"
      ],
      "answer": 2,
      "explanation": "For example, view a URL and let the system choose a handler."
    },
    {
      "question": "How can you simulate process death during testing?",
      "options": [
        "Enable Don't keep activities, or use adb shell am kill",
        "Rotate the screen only",
        "Clear the logcat"
      ],
      "answer": 0,
      "explanation": "These show whether your state survives being recreated from saved data."
    }
  ]
}
---

## In plain words

Android, not your app, decides when your screens appear, pause and disappear. Your code has to be ready to be stopped at any moment and to rebuild its screen from saved information.

## Learn

An **Activity** is an entry point that hosts a screen. The system moves it through a **lifecycle** and calls methods as it goes: `onCreate` (build the UI), `onStart` (becoming visible), `onResume` (in the foreground and interactive), `onPause` (losing focus, perhaps partly visible), `onStop` (no longer visible) and `onDestroy` (being removed). In a modern Compose app you typically set the content in `onCreate` with `setContent { ... }`, and let lifecycle-aware components handle most of the rest.

The lifecycle matters because of **configuration changes**. When you rotate the phone, change the language, switch dark mode or resize a window, the system by default **destroys and recreates** the activity so it can load the right resources. Anything you stored in plain fields is lost. State that must survive has a home: `rememberSaveable` in Compose (stored in the saved instance state), a **`ViewModel`** (kept in memory across configuration changes), and persistent storage (a database or DataStore) for anything that must outlive the app.

There is a second, harsher case: **process death**. When your app is in the background and the system needs memory, it can kill the process without calling `onDestroy`. When the user returns, the system recreates the activity from the saved instance state, but a ViewModel's in-memory data is gone unless you saved it with `SavedStateHandle` or storage. Test this by turning on "Don't keep activities" in Developer options or by using `adb shell am kill`.

**Intents** start components. An explicit intent names the target class, and an implicit intent describes an action ("view this web page") for the system to match. Activities are stacked in a **back stack**, so Back returns to the previous screen.

## Worked example

Add logging to each lifecycle method of a simple activity:

```kotlin
class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        Log.d("Life", "onCreate, restored=${savedInstanceState != null}")
        setContent { Text("Hello") }
    }
    override fun onStart() { super.onStart(); Log.d("Life", "onStart") }
    override fun onStop() { super.onStop(); Log.d("Life", "onStop") }
    override fun onDestroy() { super.onDestroy(); Log.d("Life", "onDestroy") }
}
```

Rotate the emulator and watch logcat: you will see `onStop`, `onDestroy` and then a new `onCreate` with `restored=true`. This code has not been compiled here.

## Going deeper: why not handle it yourself

You can opt out of recreation with `android:configChanges`, but this is rarely the right answer because every resource that depends on configuration then becomes your problem. The better approach is to treat the screen as a function of state: keep state outside the activity, and let the UI rebuild itself from it. Also avoid holding a reference to an Activity in anything that outlives it, such as a singleton, because that leaks the whole screen.

## Practice

1. Log the lifecycle methods and note the order when you open, rotate and leave the app.
2. Add a counter that survives rotation using `rememberSaveable`, then one using plain `remember` and compare.
3. Enable "Don't keep activities" and see which of your state survives.
4. Start another activity with an explicit intent and press Back.

## Common mistake

Storing screen data in an activity field or a plain `remember` and being surprised when rotation resets it. Choose the right home for each piece of state.
