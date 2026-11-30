---
{
  "id": 5,
  "title": "Networking, async/await and persistence",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "What does the Codable protocol give you?",
      "options": [
        "Network access",
        "Conversion to and from formats such as JSON",
        "Animation"
      ],
      "answer": 1,
      "explanation": "With JSONDecoder and JSONEncoder it maps between your types and data."
    },
    {
      "question": "What does `await` do?",
      "options": [
        "Starts a new process",
        "Disables error handling",
        "Suspends the current task until the result is ready without blocking the thread"
      ],
      "answer": 2,
      "explanation": "The thread can do other work while the task waits."
    },
    {
      "question": "Where should secrets and tokens be stored on iOS?",
      "options": [
        "The Keychain",
        "UserDefaults",
        "A plain text file"
      ],
      "answer": 0,
      "explanation": "The Keychain encrypts items and controls access."
    },
    {
      "question": "What does @MainActor ensure?",
      "options": [
        "Code runs faster",
        "Code runs on the main thread, where UI updates must happen",
        "Code runs once"
      ],
      "answer": 1,
      "explanation": "The compiler checks that UI-facing code is isolated to the main actor."
    },
    {
      "question": "What is an actor for?",
      "options": [
        "Drawing views",
        "Storing images",
        "Protecting mutable state from concurrent access"
      ],
      "answer": 2,
      "explanation": "Only one task at a time runs inside an actor's isolated state."
    },
    {
      "question": "Why check the HTTP status code before decoding?",
      "options": [
        "An error response is not the data you expect",
        "Status codes encrypt the data",
        "Decoding does not need data"
      ],
      "answer": 0,
      "explanation": "A 404 or 500 body should be handled as a failure, not decoded as your model."
    },
    {
      "question": "What does App Transport Security do by default?",
      "options": [
        "Blocks all network traffic",
        "Requires secure HTTPS connections",
        "Encrypts the disk"
      ],
      "answer": 1,
      "explanation": "Exceptions should be rare and justified."
    }
  ]
}
---

## In plain words

Apps fetch data from servers and remember things between launches. Swift's modern concurrency lets you write waiting code that reads like ordinary top-to-bottom code, and the platform has the right storage for each kind of data.

## Learn

**Codable.** Types conforming to `Codable` can be converted to and from JSON with `JSONDecoder` and `JSONEncoder`. Map names with `CodingKeys`, and set strategies such as `.convertFromSnakeCase` for server naming.

**URLSession and async/await.** `let (data, response) = try await URLSession.shared.data(from: url)` suspends without blocking a thread. Check that the response is an `HTTPURLResponse` with a status code in the success range before decoding, and treat timeouts, no connection and bad data as normal results to handle. **App Transport Security** requires HTTPS by default, so use secure URLs and add exceptions only with a strong reason. [Certain]

**Structured concurrency.** Mark functions `async` and call them with `await`. Start concurrent child work with `async let` or a `TaskGroup`, and unstructured work with `Task { }`. A task started with `.task` on a view is cancelled when the view disappears; cancellation is cooperative, so check `Task.isCancelled` or call `try Task.checkCancellation()` in long loops. UI updates must happen on the **main actor**: mark view models and UI-facing types `@MainActor` so the compiler checks this. An **`actor`** protects its own mutable state by allowing one task at a time to touch it, which prevents data races. Types shared across tasks should be `Sendable`; enabling strict concurrency checking in your build settings surfaces problems early.

**Persistence.** Use **`UserDefaults`** for small settings only. For structured data, [Likely] **SwiftData** (iOS 17 and later) offers a modern model layer, and **Core Data** is the older, widely used option; for a simple list, Codable JSON written to the app's documents folder can be enough. Put **secrets and tokens in the Keychain**, never in UserDefaults or the code, because the Keychain is encrypted and access-controlled.

## Worked example

```swift
import Foundation

struct Reminder: Codable, Identifiable {
    let id: Int
    let title: String
    let completed: Bool
}

enum APIError: Error { case badStatus(Int), notHTTP }

@MainActor
final class ReminderLoader: ObservableObject {
    @Published var reminders: [Reminder] = []
    @Published var message = ""

    func load(from url: URL) async {
        do {
            let (data, response) = try await URLSession.shared.data(from: url)
            guard let http = response as? HTTPURLResponse else { throw APIError.notHTTP }
            guard (200..<300).contains(http.statusCode) else { throw APIError.badStatus(http.statusCode) }
            reminders = try JSONDecoder().decode([Reminder].self, from: data)
        } catch {
            message = "Could not load: \(error.localizedDescription)"
        }
    }
}
```

A view would call `await loader.load(from: url)` inside `.task`. Failure becomes a message, not a crash. This code has not been compiled here.

## Going deeper: actors, reentrancy and testing

Actors are **reentrant**: when an actor method awaits, other calls can run before it resumes, so state may change across an `await`. Re-check assumptions after each suspension point. For tests, inject a protocol-typed client instead of calling `URLSession.shared` directly, then use a stub that returns canned data, or a `URLProtocol` subclass to intercept requests. Never trust server data blindly: decode into strict types, handle missing fields, and keep authorisation decisions on the server.

## Practice

1. Decode a sample JSON string into a `Codable` struct with a custom `CodingKeys` mapping.
2. Load a list from a URL you control and show loading, success and error states.
3. Run two requests concurrently with `async let` and compare the time with running them in sequence.
4. Store a token in the Keychain instead of UserDefaults and explain why.

## Common mistake

Updating the interface from a background task. Mark UI-facing types `@MainActor` so the compiler stops you.
