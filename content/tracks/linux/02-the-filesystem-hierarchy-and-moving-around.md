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
        "/ (root)",
        "/home"
      ],
      "answer": 1,
      "explanation": "There is one tree rooted at /. Other storage is mounted somewhere inside it."
    },
    {
      "question": "Where is system-wide configuration normally stored?",
      "options": [
        "/tmp",
        "/dev",
        "/etc"
      ],
      "answer": 2,
      "explanation": "/etc holds configuration, mostly as plain text files you can read and edit."
    },
    {
      "question": "What does ~ represent in most shells?",
      "options": [
        "Your home directory",
        "The root directory",
        "The current directory"
      ],
      "answer": 0,
      "explanation": "The shell expands ~ to the current user's home directory."
    },
    {
      "question": "What is the difference between cd /tmp and cd tmp?",
      "options": [
        "None",
        "The first is absolute; the second is relative to where you are now",
        "The first needs sudo"
      ],
      "answer": 1,
      "explanation": "A leading slash makes a path absolute. Without it, the path starts from the current directory."
    },
    {
      "question": "Why should you run ls with a pattern before running rm with the same pattern?",
      "options": [
        "rm cannot take patterns",
        "ls changes file permissions",
        "Deleted files are not recoverable from a recycle bin, so you confirm the match first"
      ],
      "answer": 2,
      "explanation": "Linux has no recycle bin by default. Previewing the match prevents deleting files you did not intend."
    },
    {
      "question": "Which directory usually holds log files?",
      "options": [
        "/var/log",
        "/usr/bin",
        "/proc"
      ],
      "answer": 0,
      "explanation": "/var holds variable data and logs live in /var/log, although journald also stores logs in its own format."
    },
    {
      "question": "What happens to a symbolic link if its target is deleted?",
      "options": [
        "It is deleted automatically",
        "It dangles and points at nothing",
        "It becomes a copy"
      ],
      "answer": 1,
      "explanation": "A symlink only stores a path, so it breaks when the target disappears."
    },
    {
      "question": "Who expands the pattern *.log before rm runs?",
      "options": [
        "The rm program",
        "The kernel scheduler",
        "The shell"
      ],
      "answer": 2,
      "explanation": "Globbing is done by the shell, so rm only receives the matching names."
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

## Going deeper: links, wildcards and finding things

A **symbolic link** (`ln -s target linkname`) is a small file that points to a path; if the target is deleted, the link **dangles**. A **hard link** (`ln target linkname`) is a second name for the same data on the same filesystem, so the data survives until every name is removed. Use symlinks for almost everything; `ls -l` shows them as `l` with an arrow.

**Globbing** is the shell expanding patterns before the command runs: `*` matches any run of characters, `?` one character, `[a-c]` one of a range, and `{a,b}` generates alternatives. Because the shell does the expanding, `rm *.log` receives a list of real file names, which is why previewing with `ls *.log` is a good safety habit. Names are **case-sensitive**: `Notes.txt` and `notes.txt` are different files. Spaces in names must be quoted or escaped.

To find things: `find /etc -name "*.conf" -type f` searches live, `locate name` searches a prebuilt index (fast, may be stale; refresh with `sudo updatedb`), `which cmd` shows which program would run, and `file name` reports what a file really is, regardless of its extension. `stat name` shows size, owner, permissions and timestamps.

## Practice

1. Create `~/lab/a`, `~/lab/b` and `~/lab/c` with one command using brace expansion: `mkdir -p ~/lab/{a,b,c}`.
2. Use `ls /etc | head` to see ten configuration entries without opening anything.
3. Explain, without running it, the difference between `cd /tmp` and `cd tmp`.

## Common mistake

Running `rm -rf` with a variable or a wildcard you have not printed first. Run `ls` with the exact same pattern before you delete anything. Treat `rm -rf /` and `rm -rf ~` as things you never type.
