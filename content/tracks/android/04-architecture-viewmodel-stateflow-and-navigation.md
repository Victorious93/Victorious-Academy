---
{
  "id": 4,
  "title": "Architecture: ViewModel, StateFlow and navigation",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What is unidirectional data flow?",
      "options": [
        "Data may change from anywhere",
        "Data flows only from the network",
        "State flows down to the UI and events flow up to the state holder"
      ],
      "answer": 2,
      "explanation": "A single direction makes state changes predictable."
    },
    {
      "question": "Why expose a read-only StateFlow from a ViewModel?",
      "options": [
        "So only the ViewModel can change the state",
        "It makes the app faster",
        "It saves the state to disk"
      ],
      "answer": 0,
      "explanation": "Keeping the mutable flow private protects the single source of truth."
    },
    {
      "question": "What is viewModelScope for?",
      "options": [
        "Storing images",
        "Launching coroutines that are cancelled when the ViewModel is cleared",
        "Creating database tables"
      ],
      "answer": 1,
      "explanation": "It ties background work to the ViewModel's lifetime."
    },
    {
      "question": "What does a repository do?",
      "options": [
        "Draws the screen",
        "Signs the APK",
        "Hides where data comes from from the rest of the app"
      ],
      "answer": 2,
      "explanation": "The caller does not need to know whether data is cached, local or remote."
    },
    {
      "question": "Why collect flows with collectAsStateWithLifecycle?",
      "options": [
        "Collection stops when the UI is not visible",
        "It encrypts the data",
        "It avoids all coroutines"
      ],
      "answer": 0,
      "explanation": "Lifecycle awareness saves work and avoids updates to a hidden screen."
    },
    {
      "question": "What should you pass as a navigation argument?",
      "options": [
        "A large object with all its data",
        "A small id or key, then load the details",
        "The whole database"
      ],
      "answer": 1,
      "explanation": "Small arguments survive process recreation and keep routes simple."
    },
    {
      "question": "Why avoid giving a ViewModel a Context?",
      "options": [
        "ViewModels cannot use strings",
        "It is not allowed by Gradle",
        "It can leak an Activity and makes testing harder"
      ],
      "answer": 2,
      "explanation": "Depend on specific abstractions instead."
    }
  ]
}
---

## In plain words

As an app grows, you separate three jobs: showing information, holding the screen's state and rules, and getting data. Each has a home, so a change in one does not break the others.

## Learn

A common structure has a **UI layer** (composables), a **state holder** (`ViewModel`) and a **data layer** (repositories, databases, network clients). Data flows **down** as state and events flow **up** as function calls: this is *unidirectional data flow*. The screen is a function of a single immutable **UI state** object, so you can reason about what it shows.

A **`ViewModel`** survives configuration changes, owns the screen's state and launches work in **`viewModelScope`**, a coroutine scope cancelled when the ViewModel is cleared. Expose state as a read-only **`StateFlow`**, keep the mutable version private, and collect it in Compose with `collectAsStateWithLifecycle()` so collection stops when the screen is not visible. Model state with a data class, or a sealed type when the screen has distinct modes such as loading and error. One-off events such as showing a message are better represented as state that the UI consumes than as a replayed event.

A **repository** hides where data comes from. The ViewModel asks it for notes without knowing whether they arrive from a database or the network. Wiring objects together is **dependency injection**; Hilt and Koin are common libraries, but passing dependencies through constructors by hand is a fine way to start and makes testing easy. For several screens use **Navigation for Compose**: a `NavHost` with routes, arguments passed as small ids rather than whole objects, and the back stack managed for you.

## Worked example

```kotlin
data class NotesUiState(val notes: List<String> = emptyList(), val loading: Boolean = false)

class NotesViewModel(private val repo: NoteRepository) : ViewModel() {
    private val _state = MutableStateFlow(NotesUiState(loading = true))
    val state: StateFlow<NotesUiState> = _state.asStateFlow()

    init { viewModelScope.launch { _state.value = NotesUiState(repo.load()) } }

    fun add(text: String) = viewModelScope.launch {
        repo.add(text)
        _state.update { it.copy(notes = repo.load()) }
    }
}

@Composable
fun NotesScreen(vm: NotesViewModel) {
    val ui by vm.state.collectAsStateWithLifecycle()
    LazyColumn { items(ui.notes) { Text(it) } }
}
```

The screen only reads `ui` and calls `vm.add`, so it has no idea whether notes come from memory or disk. This code has not been compiled here, and `collectAsStateWithLifecycle` comes from a separate lifecycle Compose dependency.

## Going deeper: testing and scope

Because the ViewModel has no Android views, you can unit test it on your computer with fake repositories and `runTest`. Resist putting everything in a giant ViewModel; split by screen, and move shared business rules into plain classes. Avoid passing the `Context` into a ViewModel, because it invites leaks; if you need application-level resources, use an application-scoped object or inject the specific dependency. Keep navigation decisions out of the data layer.

## Practice

1. Move the counter state from the last lesson into a ViewModel.
2. Expose a `StateFlow` and collect it with `collectAsStateWithLifecycle`.
3. Write a fake repository and a unit test for `add`.
4. Add a second screen with Navigation and pass a note id as an argument.

## Common mistake

Letting composables call the database or network directly. Logic buried in UI code is hard to test and gets re-run on every recomposition.
