---
{
  "id": 1,
  "title": "The families and the rule that comes first",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "Why does a keystroke-injection device work?",
      "options": [
        "Computers trust a USB device that identifies itself as a keyboard",
        "It breaks encryption",
        "It needs a password"
      ],
      "answer": 0,
      "explanation": "The host accepts HID devices without strong authentication."
    },
    {
      "question": "What must exist before using any of these devices on a system?",
      "options": [
        "A discount code",
        "Ownership or written authorisation",
        "Fast internet"
      ],
      "answer": 1,
      "explanation": "Authorisation distinguishes lawful testing from a crime."
    },
    {
      "question": "Which device family observes keystrokes or display signals between peripherals and computers?",
      "options": [
        "Switches",
        "Routers",
        "Keyboard and display observation devices"
      ],
      "answer": 2,
      "explanation": "They are placed inline and can capture sensitive data, which raises the legal stakes."
    },
    {
      "question": "Where should specifications be confirmed?",
      "options": [
        "The maker's current documentation",
        "A forum post from years ago",
        "Memory"
      ],
      "answer": 0,
      "explanation": "Models and features change."
    },
    {
      "question": "Is \"I was just testing\" a legal defence for unauthorised use?",
      "options": [
        "Yes",
        "No",
        "Only on weekends"
      ],
      "answer": 1,
      "explanation": "Intent does not replace permission."
    },
    {
      "question": "Why does monitoring people need extra care legally?",
      "options": [
        "Monitoring is always allowed",
        "It is only a technical issue",
        "Consent and privacy laws may apply even on your own network"
      ],
      "answer": 2,
      "explanation": "Laws on recording keystrokes, screens and traffic vary."
    },
    {
      "question": "What should you do with hardware whose origin is unknown?",
      "options": [
        "Treat it as untrustworthy",
        "Plug it into your main PC",
        "Sell it"
      ],
      "answer": 0,
      "explanation": "Tampered or counterfeit devices are a supply-chain risk."
    }
  ]
}
---

## In plain words

These devices are like lock-picking sets: perfectly lawful in a locksmith's workshop and on your own doors, and a serious crime on someone else's. The permission, not the pick, is what matters.

## Learn

Hak5 makes hardware for security learning and authorised testing. Models change often, so always confirm current specifications on the maker's documentation; the full course ([map the Hak5 product families](#lesson/61)) keeps a dated catalog. For orientation, group the devices by the problem they address, not by name.

- **Keystroke injection (USB):** devices that present themselves to a computer as a keyboard and type a scripted sequence very fast. The USB Rubber Ducky is the classic example; the Bash Bunny adds storage and network modes. They exist because computers trust anything that claims to be a keyboard.
- **Wireless assessment:** the WiFi Pineapple family helps you audit Wi-Fi networks and client behaviour on equipment you own or are hired to test.
- **Network implants and taps:** small inline or plug-in devices such as the Packet Squirrel, LAN Turtle and Shark Jack that sit on a wire or in a port, observe or automate network tasks, and are used for authorised network assessment and teaching.
- **Keyboard and display observation:** the Key Croc and Screen Crab sit between a keyboard or display and a computer. These capture sensitive information by design, which makes the legal and ethical rule even more important.
- **Management and tooling:** a cloud controller and payload ecosystem help you organise devices and payloads.

The rule that comes first, for every device in this track, is **authorisation**. These tools have legitimate uses in education, red-team exercises, and defensive validation, and they are also exactly what a criminal would carry. Using them on a computer or network you do not own or have written permission to test can be a serious crime, and "I was just testing" is not a defence. Keep devices in a lab on hardware you own, label them, and keep records. Read your local computer-misuse laws; this course is not legal advice.

## Worked example

For each family, write one lawful lab use: "A Rubber Ducky types a harmless line into a text editor on my own VM" or "A Shark Jack runs a short network inventory on my own isolated lab switch". Then write one prohibited use for contrast. The contrast makes the boundary concrete.

## Going deeper: law, consent and device lifecycle

Beyond unauthorised-access laws, **monitoring laws** matter. Capturing keystrokes, screens or network traffic can require the **consent** of the people monitored, and in some places even on your own network you must notify users or obtain agreement; wiretap and privacy rules differ by country and state. This is another reason that the tools which observe people (keyboard and display observers) need the strictest care.

Hardware has a lifecycle. Vendors retire models, release new generations, and change features, so keep a short **inventory** with model, generation, firmware version, purchase date and where documentation was obtained. Check the maker's current documentation before following any tutorial, because payload syntax, modes and limits often differ between generations. Treat a device that you did not buy, or whose origin you cannot confirm, as untrustworthy: counterfeit or tampered hardware is a supply-chain risk. Finally, decide in advance who in your organisation may possess these devices, how they are stored, and how loss is reported.

## Practice

1. Make a table of families, a lawful lab use, and the defender's question for each.
2. Explain in two sentences why a keyboard-injection device works at all.
3. Draft a one-paragraph lab authorisation statement for yourself.

## Common mistake

Treating the device as the risk. The risk is using any capable tool without permission. The same discipline applies to a laptop running Kali.
