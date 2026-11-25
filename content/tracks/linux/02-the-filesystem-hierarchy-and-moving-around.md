---
{
  "id": 2,
  "title": "The filesystem hierarchy and moving around",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "Where does the Linux filesystem tree begin?",
      "options": [
        "C:\\",
        "/home",
        "/ (root)"
      ],
      "answer": 2,
      "explanation": "There is one tree rooted at /. Other storage is mounted somewhere inside it."
    },
    {
      "question": "Where is system-wide configuration normally stored?",
      "options": [
        "/etc",
        "/tmp",
        "/dev"
      ],
      "answer": 0,
      "explanation": "/etc holds configuration, mostly as plain text files you can read and edit."
    },
    {
      "question": "What does ~ represent in most shells?",
      "options": [
        "The root directory",
        "Your home directory",
        "The current directory"
      ],
      "answer": 1,
      "explanation": "The shell expands ~ to the current user's home directory."
    },
    {
      "question": "What is the difference between cd /tmp and cd tmp?",
      "options": [
        "None",
        "The first needs sudo",
        "The first is absolute; the second is relative to where you are now"
      ],
      "answer": 2,
      "explanation": "A leading slash makes a path absolute. Without it, the path starts from the current directory."
    },
    {
      "question": "Why should you run ls with a pattern before running rm with the same pattern?",
      "options": [
        "Deleted files are not recoverable from a recycle bin, so you confirm the match first",
        "rm cannot take patterns",
        "ls changes file permissions"
      ],
      "answer": 0,
      "explanation": "Linux has no recycle bin by default. Previewing the match prevents deleting files you did not intend."
    },
    {
      "question": "Which directory usually holds log files?",
      "options": [
        "/usr/bin",
        "/var/log",
        "/proc"
      ],
      "answer": 1,
      "explanation": "/var holds variable data and logs live in /var/log, although journald also stores logs in its own format."
    }
  ]
}
---

## In plain words

The filesystem is one big upside-down tree. Everything you own hangs off a single trunk called slash, and a path is just directions from the trunk (absolute) or from where you are standing (relative).

## Learn

Linux has one filesystem tree that starts at **/** (root). Disks, USB drives and network shares are **mounted** somewhere inside that tree instead of getting drive letters. The layout is a convention called the Filesystem Hierarchy Standard, and learning it is like learning the rooms of a house.

Key directories: `/etc` holds system configuration as plain text. `/home` holds each user's files (`/home/alex`). `/root` is the administrator's own home. `/var` holds data that changes, especially logs in `/var/log`. `/tmp` is scratch space. `/usr` holds installed programs and libraries. `/bin`, `/sbin` and `/lib` are, on modern distributions, usually links into `/usr`. `/dev` holds device files, `/proc` and `/sys` are windows into the running kernel, and `/mnt` or `/media` are the usual places for mounted media.

A path is **absolute** if it starts with `/` and **relative** otherwise. Three shortcuts matter every day: `.` is the current directory, `..` is the parent, and `~` is your home directory. Commands: `pwd` prints where you are, `ls` lists, `cd` moves, `mkdir` creates a directory, `cp`, `mv` and `rm` copy, move and delete. There is no recycle bin: `rm` is permanent.

## Worked example

```bash
cd ~
mkdir -p lab/notes
cd lab/notes
pwd                  # /home/<you>/lab/notes
cd ../..             # back to your home
ls -la lab           # long listing including hidden files
```

Files whose names start with a dot, such as `.bashrc`, are hidden by convention, and `ls -a` shows them. Tab completes names; press it often because it prevents typos.

## Practice

1. Create `~/lab/a`, `~/lab/b` and `~/lab/c` with one command using brace expansion: `mkdir -p ~/lab/{a,b,c}`.
2. Use `ls /etc | head` to see ten configuration entries without opening anything.
3. Explain, without running it, the difference between `cd /tmp` and `cd tmp`.

## Common mistake

Running `rm -rf` with a variable or a wildcard you have not printed first. Run `ls` with the exact same pattern before you delete anything. Treat `rm -rf /` and `rm -rf ~` as things you never type.
