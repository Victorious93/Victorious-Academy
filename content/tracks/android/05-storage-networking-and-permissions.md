---
{
  "id": 5,
  "title": "Storage, networking and permissions",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "Why must database access not run on the main thread?",
      "options": [
        "It can freeze the interface",
        "Databases only work off the main thread by license",
        "It would delete the data"
      ],
      "answer": 0,
      "explanation": "Room blocks main-thread queries by default."
    },
    {
      "question": "What does a Room DAO query returning Flow give you?",
      "options": [
        "Faster compilation",
        "Automatic new results when the table changes",
        "Network access"
      ],
      "answer": 1,
      "explanation": "The flow re-emits when the underlying data changes."
    },
    {
      "question": "Which permission must the manifest declare to make network requests?",
      "options": [
        "CAMERA",
        "READ_LOGS",
        "INTERNET"
      ],
      "answer": 2,
      "explanation": "INTERNET is a normal permission granted at install time."
    },
    {
      "question": "When should an app ask for the camera permission?",
      "options": [
        "When the user taps a feature that needs it",
        "Immediately on every launch",
        "Never, it is automatic"
      ],
      "answer": 0,
      "explanation": "Context improves understanding and approval."
    },
    {
      "question": "What is WorkManager best for?",
      "options": [
        "Drawing animations",
        "Deferrable work that must still run reliably later",
        "Reading the camera"
      ],
      "answer": 1,
      "explanation": "It persists tasks across restarts and honours system limits."
    },
    {
      "question": "What is a good response to a denied permission?",
      "options": [
        "Crash the app",
        "Ask repeatedly in a loop",
        "Explain the limitation and keep the rest of the app usable"
      ],
      "answer": 2,
      "explanation": "Graceful degradation respects the user's choice."
    },
    {
      "question": "Why is cleartext HTTP discouraged?",
      "options": [
        "Traffic can be read or altered on the path",
        "It is slower than HTTPS in all cases",
        "Android cannot parse it"
      ],
      "answer": 0,
      "explanation": "HTTPS with certificate checks protects confidentiality and integrity."
    }
  ]
}
---

## In plain words

Real apps remember things, talk to servers and sometimes need access to private parts of the phone. Each of these has a proper tool, and each can go wrong in a way users notice.

## Learn

**Preferences and small data.** Use **Jetpack DataStore** for key-value settings; it is asynchronous and built on coroutines and Flow, unlike the older `SharedPreferences`. **Structured data.** Use **Room**, an abstraction over SQLite: an `@Entity` describes a table, a `@Dao` interface declares queries (including `suspend` functions and queries that return a `Flow` which re-emits when the table changes), and an `@Database` class ties them together. Never touch a database on the main thread, since Room refuses by default. Changing the schema requires a **migration**, so version your database from day one and test upgrades.

**Networking.** Apps use an HTTP client such as **OkHttp** with **Retrofit** or **Ktor**, and a JSON library such as kotlinx.serialization or Moshi. To use the network the manifest must declare `<uses-permission android:name="android.permission.INTERNET" />`, which is a *normal* permission granted at install. Network calls are suspend functions on a background dispatcher; doing them on the main thread raises `NetworkOnMainThreadException`. Handle slow networks, timeouts, no connection and error responses as normal states, not exceptions you forget. Cleartext HTTP is blocked by default for modern target versions, so use HTTPS and let the system's certificate store verify the server.

**Background work.** For deferrable, guaranteed work such as uploading a log, use **WorkManager**; it survives app restarts and respects battery limits.

**Permissions.** Normal permissions are granted automatically, while **dangerous** ones (camera, location, microphone, contacts) need a **runtime request** with the Activity Result API. Ask when the user taps the feature, not at launch, explain why in your own words, and handle denial and "don't ask again" gracefully by degrading the feature. Prefer system pickers (the photo picker, document picker) which need no broad permission at all.

## Worked example

```kotlin
@Entity data class Note(@PrimaryKey(autoGenerate = true) val id: Long = 0, val text: String)

@Dao interface NoteDao {
    @Query("SELECT * FROM Note ORDER BY id DESC") fun all(): Flow<List<Note>>
    @Insert suspend fun add(note: Note)
}

@Database(entities = [Note::class], version = 1)
abstract class AppDb : RoomDatabase() { abstract fun notes(): NoteDao }
```

Collecting `all()` in a ViewModel gives the UI an automatic update whenever `add` runs. The permission dialog for a camera would use `rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission())`. This code has not been compiled here and needs the Room dependencies and compiler plugin.

## Going deeper: choosing the least privilege and the right layer

Every permission you request is something you must justify to users and, on Google Play, to reviewers. Ask for the narrowest one, use scoped storage and pickers, and request location only while the app is in use unless background access is essential. For networking, keep one shared client instance, set timeouts, and cache responses that rarely change. Treat server data as untrusted input: validate it before use, and never trust the client alone for security decisions, since the app on a user's device can be modified.

## Practice

1. Add a Room table for notes and show it in a `LazyColumn` that updates on insert.
2. Store a dark-mode preference in DataStore.
3. Request the camera permission when a button is tapped and show a message when it is denied.
4. Use airplane mode to see how your app behaves with no network, and add a visible error state.

## Common mistake

Asking for every permission at first launch. Users deny what they cannot understand, and the app loses the chance to ask in context.
