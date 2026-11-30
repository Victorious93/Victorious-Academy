---
{
  "id": 1,
  "title": "The Apple toolchain: Xcode, Swift, the simulator and project anatomy",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "Which operating system is required to build an iPhone app with Xcode?",
      "options": [
        "macOS",
        "Windows",
        "Linux"
      ],
      "answer": 0,
      "explanation": "Xcode runs only on macOS, so an iOS build needs a Mac."
    },
    {
      "question": "What marks the entry point of a SwiftUI app?",
      "options": [
        "A file called main.c",
        "A struct with @main that conforms to App",
        "The Info.plist"
      ],
      "answer": 1,
      "explanation": "The App protocol's body returns the scene, typically a WindowGroup."
    },
    {
      "question": "What is the bundle identifier?",
      "options": [
        "The app's version number",
        "The simulator model",
        "A unique name for the app, such as com.example.notes"
      ],
      "answer": 2,
      "explanation": "It identifies the app on devices and in App Store Connect."
    },
    {
      "question": "What is the deployment target?",
      "options": [
        "The oldest iOS version the app supports",
        "The Mac you build on",
        "The device you ship to first"
      ],
      "answer": 0,
      "explanation": "Raising it lets you use newer APIs but excludes older devices."
    },
    {
      "question": "Which of these needs a real device to test properly?",
      "options": [
        "Changing a label's text",
        "Camera and thermal behaviour",
        "A Swift for loop"
      ],
      "answer": 1,
      "explanation": "The Simulator does not reproduce hardware sensors or real performance."
    },
    {
      "question": "What does Swift Package Manager do?",
      "options": [
        "Compiles Swift to JavaScript",
        "Signs the app",
        "Adds third-party libraries to a project by URL and version"
      ],
      "answer": 2,
      "explanation": "It is built into Xcode for managing dependencies."
    },
    {
      "question": "What does #Preview let you do?",
      "options": [
        "See a view live in Xcode's canvas while you edit",
        "Publish the app",
        "Run unit tests"
      ],
      "answer": 0,
      "explanation": "Previews give quick feedback on a view without launching the whole app."
    }
  ]
}
---

## In plain words

You write iPhone apps in the Swift language using Apple's free editor, Xcode. Xcode builds your project, runs it in a simulated phone on your Mac, and later puts it on a real device. This lesson explains what each piece is for.

## Learn

**Xcode runs only on macOS**, so building a normal iPhone app requires a Mac. [Certain] The Swift language itself is open source and has toolchains for other systems, so you can practise language lessons on Linux or Windows, but you cannot build, sign or run an iOS app there. Install Xcode from the Mac App Store or Apple's developer downloads, and expect a large download. Xcode includes the **iOS SDK**, the **Simulator**, **Instruments** (profiling) and the interface for signing and distribution.

A new project (choose iOS, then App, with SwiftUI) contains a few key parts. The **app entry point** is a struct marked `@main` that conforms to the `App` protocol and returns a `WindowGroup` holding your first view. **`ContentView.swift`** is the first screen. **`Assets.xcassets`** stores the app icon, colours and images. The **bundle identifier** (such as `com.example.notes`) uniquely names your app, and the **deployment target** is the oldest iOS version you support. Build settings, capabilities and signing live in the project's target editor, and an **`Info.plist`** holds app metadata, including the text shown when you request sensitive permissions. [Likely] Recent Xcode versions generate much of the plist from the target settings rather than a separate file.

You can run on the **Simulator** with no account, which is fast but not identical to a device: it has no real camera, sensors or cellular, and performance differs. To run on your own iPhone, sign in with an Apple Account in Xcode and select the phone; a free account allows testing on your own device with limits, while distributing to others needs the paid **Apple Developer Program** (check Apple's site for the current fee). **Swift Package Manager** adds libraries by URL and version.

## Worked example

Create an iOS App project named `HelloVictorious`, interface SwiftUI, language Swift. Open `ContentView.swift`, change the text, and use the canvas preview (`#Preview`) to see it update. Then press Run with an iPhone simulator selected.

```swift
import SwiftUI

struct ContentView: View {
    var body: some View {
        VStack(spacing: 12) {
            Image(systemName: "network")
            Text("Hello, Victorious")
        }
        .padding()
    }
}

#Preview { ContentView() }
```

`Image(systemName:)` draws one of Apple's built-in SF Symbols, and `VStack` stacks its children vertically. This code has not been compiled here.

## Going deeper: why the Simulator is not enough

The Simulator runs your code compiled for your Mac's processor, with the Mac's memory and network. Memory pressure, thermal throttling, real cameras, Bluetooth, push notifications, haptics and many hardware sensors need a real device. Plan to test on the oldest and slowest device you support. Use Xcode's debugger and the console to read logs, and prefer the unified `Logger` API from the `os` framework over `print` once your app grows, because it can mark sensitive values private.

## Practice

1. Install Xcode, create a SwiftUI app and run it on two different simulator models.
2. Find the bundle identifier and deployment target in the target settings.
3. Change the app icon in `Assets.xcassets` and see it on the Simulator home screen.
4. List three things the Simulator cannot properly test.

## Common mistake

Treating a working Simulator run as proof the app works. Always test on a real device before you ship.
