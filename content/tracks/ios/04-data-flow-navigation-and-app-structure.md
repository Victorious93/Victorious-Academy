---
{
  "id": 4,
  "title": "Data flow, navigation and app structure",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What is a single source of truth?",
      "options": [
        "Each piece of data has exactly one owner",
        "All data is global",
        "A single file stores everything"
      ],
      "answer": 0,
      "explanation": "Other views read it by value or binding rather than keeping copies."
    },
    {
      "question": "What does NavigationStack do?",
      "options": [
        "Stores images",
        "Manages pushing and popping screens",
        "Signs the app"
      ],
      "answer": 1,
      "explanation": "It holds a back stack of destinations."
    },
    {
      "question": "What does NavigationLink(value:) pair with?",
      "options": [
        "A button style",
        "A database",
        "A navigationDestination(for:) that builds the matching view"
      ],
      "answer": 2,
      "explanation": "The destination is chosen by the type of the pushed value."
    },
    {
      "question": "When is a sheet a good choice?",
      "options": [
        "A self-contained task that sits above the current screen",
        "A permanent tab",
        "Storing data"
      ],
      "answer": 0,
      "explanation": "Sheets present modal tasks the user completes or dismisses."
    },
    {
      "question": "Why is it risky to create an observable object inside a view that is recreated?",
      "options": [
        "It cannot be observed",
        "The object may be recreated and lose its data",
        "Swift forbids classes"
      ],
      "answer": 1,
      "explanation": "The owner should create the object once and keep it with the right wrapper."
    },
    {
      "question": "What does the environment provide?",
      "options": [
        "The operating system version only",
        "A faster compiler",
        "Values and objects passed implicitly down the view tree"
      ],
      "answer": 2,
      "explanation": "It avoids threading a dependency through many intermediate views."
    },
    {
      "question": "Why keep a model free of UI imports?",
      "options": [
        "It is easier to unit test and reuse",
        "It compiles faster in every case",
        "UI code is not allowed in classes"
      ],
      "answer": 0,
      "explanation": "Pure logic can be tested without launching views."
    }
  ]
}
---

## In plain words

As an app grows, the data can no longer live in one view. You move it into a model object that views share, and you describe how people travel between screens.

## Learn

SwiftUI follows **one source of truth**: each piece of data has exactly one owner, and other views receive it by value or binding. For shared, more complex data, use an **observable model object**. [Likely] On iOS 17 and later, mark a class with the **`@Observable`** macro from the Observation framework, hold it in a view with `@State`, pass it down as a plain property, and SwiftUI tracks which properties each view actually reads. For older targets use the previous pattern: a class conforming to `ObservableObject` with `@Published` properties, owned with `@StateObject` and received with `@ObservedObject` or `@EnvironmentObject`. Check your deployment target to decide, and do not mix the two styles in one model without care.

The **environment** passes values such as colour scheme, locale and dismiss actions down the view tree, and it can carry your own objects, which avoids passing a model through ten intermediate views. Use it for things many screens need, not for every dependency.

For movement between screens use **`NavigationStack`**. Wrap the root view, add `NavigationLink(value:)` to push a value, and declare `.navigationDestination(for:)` to say which view appears for each value type. A `NavigationPath` stored in state lets you navigate programmatically and restore position. Use **sheets** (`.sheet`) for self-contained tasks and **`TabView`** for peer sections of the app.

Structure code by separating the **view** (layout and bindings), the **model** (state and rules, no UI imports) and a **service** layer (storage and network behind protocols). This is the idea behind MVVM and similar patterns; the names matter less than the separation. A model with no SwiftUI dependency is easy to unit test.

## Worked example

```swift
import SwiftUI
import Observation

@Observable
final class NotesModel {
    var notes: [String] = ["Buy cables", "Read the manual"]
    func add(_ text: String) { notes.append(text) }
}

struct RootView: View {
    @State private var model = NotesModel()

    var body: some View {
        NavigationStack {
            List(model.notes, id: \.self) { note in
                NavigationLink(value: note) { Text(note) }
            }
            .navigationTitle("Notes")
            .navigationDestination(for: String.self) { note in
                Text(note).font(.largeTitle)
            }
            .toolbar {
                Button("Add") { model.add("New note") }
            }
        }
    }
}
```

Adding a note changes `model.notes`, and only the views that read it refresh. Using the string itself as an id works here only because the sample strings are unique; real data should have a stable id. This has not been compiled here.

## Going deeper: ownership rules

The most common data-flow bug is creating an observable object inside a view that is recreated, which resets the data. The owner must create the model once with `@State` (or `@StateObject` in the older style) and everyone else just receives it. Keep navigation state separate from business state so a data refresh does not pop the user back to the root. For large apps, define a small dependency container at the app entry point and hand features only the services they need.

## Practice

1. Move the list from the previous lesson into an `@Observable` model class.
2. Add a detail screen with `NavigationLink(value:)` and `navigationDestination`.
3. Put a model in the environment and read it in a deeply nested view.
4. Write a unit test for the model's `add` method without importing SwiftUI.

## Common mistake

Creating the model inside a child view with a plain property, so it is re-created and the data resets. Own state in one place with the correct property wrapper.
