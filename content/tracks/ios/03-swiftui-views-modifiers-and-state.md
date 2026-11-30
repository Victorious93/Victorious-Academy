---
{
  "id": 3,
  "title": "SwiftUI: views, modifiers and state",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What does @State do?",
      "options": [
        "Saves data to the cloud",
        "Declares a class",
        "Stores value-type data owned by a view and refreshes it when changed"
      ],
      "answer": 2,
      "explanation": "A change to state makes SwiftUI re-evaluate the view's body."
    },
    {
      "question": "What does the dollar sign in `$name` give you?",
      "options": [
        "A binding, a two-way connection to the state",
        "A copy of the value",
        "A currency symbol"
      ],
      "answer": 0,
      "explanation": "The child can read and write the parent's storage through it."
    },
    {
      "question": "Why does modifier order matter?",
      "options": [
        "SwiftUI sorts them alphabetically",
        "Each modifier wraps the result of the previous ones",
        "Only the last applies"
      ],
      "answer": 1,
      "explanation": "For example padding then background differs from background then padding."
    },
    {
      "question": "What does a List or ForEach need from its items?",
      "options": [
        "A sorted order",
        "A network connection",
        "A stable identity, usually through Identifiable"
      ],
      "answer": 2,
      "explanation": "Identity lets SwiftUI track rows across updates."
    },
    {
      "question": "Why is generating UUID() inside body a bug?",
      "options": [
        "Every update produces new identities and loses row state",
        "UUIDs are not allowed in structs",
        "It is too long"
      ],
      "answer": 0,
      "explanation": "Store ids in the model so they stay stable."
    },
    {
      "question": "Where should a view start asynchronous loading when it appears?",
      "options": [
        "Directly inside body",
        "In a .task modifier",
        "In the app icon"
      ],
      "answer": 1,
      "explanation": "Task runs async work tied to the view's lifetime and cancels it when it goes away."
    },
    {
      "question": "Why are SwiftUI views structs?",
      "options": [
        "Classes are not supported",
        "To save to disk",
        "They are cheap descriptions that can be recreated often"
      ],
      "answer": 2,
      "explanation": "The framework compares and rebuilds them as data changes."
    }
  ]
}
---

## In plain words

In SwiftUI you describe what the screen should show for the current data. When the data changes, SwiftUI updates the screen for you, so you never reach in and change labels yourself.

## Learn

A SwiftUI **view** is a struct that conforms to `View` and has a `body` describing its content. Views are lightweight descriptions, recreated often. You build interfaces by combining containers (`VStack`, `HStack`, `ZStack`, `List`, `ScrollView`, `Form`) and controls (`Text`, `Button`, `TextField`, `Toggle`, `Picker`) and by applying **modifiers** such as `.padding()`, `.font(.title)` and `.background(.blue)`. Modifiers each return a new view wrapping the previous one, so their **order matters**: padding before background gives a coloured padded area, and background before padding colours only the content.

The key concept is **state**. `@State` stores a small piece of value-type data owned by one view, and changing it makes SwiftUI re-evaluate `body`. Declare it `private` and give it a starting value. `@Binding` lets a child view read and write a value owned by its parent, passed with a dollar sign: `Toggle("On", isOn: $isOn)` and `TextField("Name", text: $name)`. This is a two-way connection to the same storage, not a copy. Pass plain values to child views that only display data and bindings to those that must change it.

Lists need a way to tell rows apart. `ForEach` and `List` require items to be **`Identifiable`**, which usually means a stable `id` property. Using the array index as an id breaks animations and state when items are inserted or removed. Keep `body` cheap and free of side effects: do not fetch data or write to disk inside it. Use `.task { }` to start async work when a view appears, and `.onChange(of:)` to react to a value changing. Check the **minimum iOS version** of each API you use, because some SwiftUI features arrive in specific releases.

## Worked example

```swift
import SwiftUI

struct Note: Identifiable {
    let id = UUID()
    var text: String
}

struct NotesView: View {
    @State private var notes: [Note] = []
    @State private var draft = ""

    var body: some View {
        VStack {
            HStack {
                TextField("New note", text: $draft)
                    .textFieldStyle(.roundedBorder)
                Button("Add") {
                    guard !draft.isEmpty else { return }
                    notes.append(Note(text: draft))
                    draft = ""
                }
            }
            List(notes) { note in
                Text(note.text)
            }
        }
        .padding()
    }
}
```

Typing in the field updates `draft`, tapping Add appends a note and clears the field, and the list redraws with no manual refresh. This code has not been compiled here.

## Going deeper: identity and diffing

SwiftUI compares successive `body` results to decide what changed. Stable identity lets it animate the right row and keep per-row state attached to the right item. Generating a new `UUID()` inside `body` or in a computed property gives every row a new identity on every update, so store ids in the model. When a view gets slow, extract subviews so smaller parts update independently, and avoid heavy work (sorting a large array) directly inside `body`. Use Instruments' SwiftUI template to see how often views update.

## Practice

1. Build the notes screen and add a Clear button that empties the list.
2. Extract a `NoteRow` subview and pass the note as a plain value.
3. Swap the order of `.padding()` and `.background(.yellow)` and describe the difference.
4. Add `.task` that fills the list with sample notes when the view first appears.

## Common mistake

Changing a plain local `var` and expecting the screen to update. Only state that SwiftUI observes, such as `@State`, bindings and observable models, triggers a refresh.
