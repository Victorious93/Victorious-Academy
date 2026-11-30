---
{
  "id": 3,
  "title": "Jetpack Compose: screens built from state",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What triggers recomposition?",
      "options": [
        "Calling invalidate on a view",
        "A change to state that a composable reads",
        "Rotating the device only"
      ],
      "answer": 1,
      "explanation": "Compose tracks reads of state and redraws the dependent parts."
    },
    {
      "question": "What is state hoisting?",
      "options": [
        "Storing state on disk",
        "Making state global",
        "Moving state up to the caller and passing value plus callbacks down"
      ],
      "answer": 2,
      "explanation": "The child becomes stateless and easier to test and reuse."
    },
    {
      "question": "Which API keeps a value across rotation and process recreation?",
      "options": [
        "rememberSaveable",
        "remember",
        "val"
      ],
      "answer": 0,
      "explanation": "It saves into the instance state bundle."
    },
    {
      "question": "Why does modifier order matter?",
      "options": [
        "The compiler sorts them",
        "Each modifier wraps the result of the ones after it",
        "Only the first modifier is applied"
      ],
      "answer": 1,
      "explanation": "For example, padding before background gives a different result than background before padding."
    },
    {
      "question": "Where should a side effect such as starting a coroutine on first display go?",
      "options": [
        "Directly in the composable body",
        "In a global variable",
        "Inside LaunchedEffect"
      ],
      "answer": 2,
      "explanation": "The body can run many times; effect APIs control when side effects start and stop."
    },
    {
      "question": "Why use LazyColumn for long lists?",
      "options": [
        "It composes only the items that are visible",
        "It sorts the items automatically",
        "It saves the list to disk"
      ],
      "answer": 0,
      "explanation": "Rendering every item would be slow and memory hungry."
    },
    {
      "question": "Which input style helps Compose skip unnecessary recomposition?",
      "options": [
        "A mutable list changed in place",
        "Immutable, stable parameters",
        "Random values"
      ],
      "answer": 1,
      "explanation": "Stable inputs let Compose confidently reuse previous results."
    }
  ]
}
---

## In plain words

In Compose you describe what the screen should look like for the current data, and when the data changes, Compose redraws the parts that depend on it. You do not hunt for views and change them by hand.

## Learn

Compose is Android's declarative UI toolkit. A screen is made of **composable functions**, ordinary Kotlin functions marked `@Composable` that emit UI: `Text`, `Button`, `Column`, `Row`, `Box`, `LazyColumn`. Layout is controlled by **`Modifier`** chains such as `Modifier.padding(16.dp).fillMaxWidth()`, and the order matters because each modifier wraps the next. Most apps use **Material 3** components for a consistent look, theming (colours, typography, shapes) and dark mode.

The key idea is **state**. When a value that a composable reads changes, Compose **recomposes** that composable. Declare state with `remember { mutableStateOf(...) }`, or `rememberSaveable` to survive rotation. The `by` delegate gives you a plain variable: `var count by rememberSaveable { mutableStateOf(0) }`. Composables should be quick, free of side effects and tolerant of running many times, because recomposition can happen often and in any order.

Use **state hoisting**: a composable that shows a value and reports changes should receive the value and an event callback instead of owning the state itself, as in `fun Counter(count: Int, onIncrement: () -> Unit)`. The parent owns the state, so the child is easy to test, preview and reuse. For long lists use `LazyColumn`, which creates only the visible items, and give items a stable `key` so state follows the right row. Side effects such as starting a coroutine belong in `LaunchedEffect`, not in the body of a composable.

## Worked example

```kotlin
@Composable
fun CounterScreen() {
    var count by rememberSaveable { mutableStateOf(0) }
    Counter(count = count, onIncrement = { count++ })
}

@Composable
fun Counter(count: Int, onIncrement: () -> Unit, modifier: Modifier = Modifier) {
    Column(modifier.padding(16.dp)) {
        Text("Clicked $count times")
        Button(onClick = onIncrement) { Text("Add one") }
    }
}

@Preview
@Composable
fun CounterPreview() { Counter(count = 3, onIncrement = {}) }
```

`CounterScreen` owns the state and `Counter` only displays it, so the preview can show any value without running the app. This code has not been compiled here.

## Going deeper: what makes recomposition cheap

Compose skips composables whose inputs have not changed, and it can only do that confidently when the inputs are **stable**, such as primitives, strings and immutable classes. Passing a plain mutable list that you change in place can hide changes or cause extra work, so prefer immutable lists and create a new list on update. Defer reads of rapidly changing state, such as scroll position, to the smallest composable that needs them, or read them inside lambdas. Use the layout inspector and the recomposition counts in Android Studio to find composables that redraw too often.

## Practice

1. Build the counter above and make it survive rotation.
2. Hoist state out of a text field composable so the parent can clear it with a button.
3. Show 100 items in a `LazyColumn` and give each a stable key.
4. Switch the emulator to dark mode and check that your colours come from the theme.

## Common mistake

Changing a plain variable and expecting the screen to update. Only state that Compose observes, created with `mutableStateOf` or collected from a flow, triggers recomposition.
