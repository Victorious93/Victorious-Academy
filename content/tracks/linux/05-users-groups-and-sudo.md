---
{
  "id": 5,
  "title": "Users, groups and sudo",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What UID does the root user have?",
      "options": [
        "1",
        "0",
        "1000"
      ],
      "answer": 1,
      "explanation": "UID 0 is the superuser. The kernel treats it specially regardless of the name."
    },
    {
      "question": "Which file stores password hashes?",
      "options": [
        "/etc/passwd",
        "/etc/group",
        "/etc/shadow"
      ],
      "answer": 2,
      "explanation": "/etc/shadow is readable only by root, which protects the hashes from ordinary users."
    },
    {
      "question": "Why use visudo instead of a normal editor on sudoers?",
      "options": [
        "It validates syntax before saving, preventing lockouts",
        "It encrypts the file",
        "It is faster"
      ],
      "answer": 0,
      "explanation": "A syntax error in sudoers can disable sudo entirely, so validation matters."
    },
    {
      "question": "What does the -a flag do in usermod -aG sudo casey?",
      "options": [
        "Makes the user an admin of all groups",
        "Adds the user to the group without removing existing groups",
        "Archives the account"
      ],
      "answer": 1,
      "explanation": "Without -a, -G replaces the supplementary group list."
    },
    {
      "question": "What is a main advantage of sudo over a permanent root shell?",
      "options": [
        "It is always faster",
        "It disables passwords",
        "Per-command privilege and a log of what was run"
      ],
      "answer": 2,
      "explanation": "Sudo limits the scope of elevated power and records usage."
    }
  ]
}
---

## In plain words

Users are people with badges. Root has a master badge that opens every door, so you keep it in a safe and borrow it with sudo only for the single door you need.

## Learn

Linux is a multi-user system, and almost every security property builds on that. Each user has a numeric **UID**, each group a **GID**, and the kernel only ever checks numbers. User **0** is **root**, the superuser, who bypasses most permission checks. That power is exactly why you do not log in as root for everyday work.

Account data lives in plain files: `/etc/passwd` (users, UIDs, home directories, shells), `/etc/group` (groups) and `/etc/shadow` (password hashes, readable only by root). Despite the name, `passwd` does not contain passwords on modern systems.

**sudo** runs a single command with elevated privileges, after checking policy in `/etc/sudoers`. Edit that policy only with `visudo`, which validates syntax before saving, because a broken sudoers file can lock you out of administration. On many distributions, members of the `sudo` or `wheel` group are allowed to use it. Prefer sudo over a root shell: it leaves a log entry per command and limits how long you hold the privilege.

## Worked example

```bash
id                      # your UID, GID and groups
sudo useradd -m -s /bin/bash casey   # create a user with a home directory
sudo passwd casey       # set a password interactively
sudo usermod -aG sudo casey          # add to the sudo group (wheel on some distros)
getent passwd casey     # confirm the account
```

The `-a` in `usermod -aG` means append. Forgetting it replaces the user's entire supplementary group list, a classic way to remove your own administrative access.

## Practice

1. Run `id` and list which groups you belong to.
2. In a VM, create a user, switch to it with `su - casey`, and try to read `/etc/shadow`. Record the error.
3. Explain why granting sudo for one specific command can be safer than full sudo, and what risk remains if that command can spawn a shell.

## Common mistake

Running whole sessions as root "to avoid permission errors". Every typo then executes with full power, and every file you create is owned by root, which causes more permission errors later.
