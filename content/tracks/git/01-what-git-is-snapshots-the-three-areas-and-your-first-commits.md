---
{
  "id": 1,
  "title": "What Git is: snapshots, the three areas and your first commits",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What does `git add` do?",
      "options": [
        "Moves changes from the working tree to the staging area",
        "Saves a commit",
        "Uploads to a remote"
      ],
      "answer": 0,
      "explanation": "Staging is how you choose what goes into the next commit."
    },
    {
      "question": "What does a Git commit contain?",
      "options": [
        "Only the lines that changed",
        "A snapshot of tracked files, a message, author, time and parent pointer",
        "A copy of the whole internet"
      ],
      "answer": 1,
      "explanation": "Commits are snapshots linked in a chain."
    },
    {
      "question": "Why can history not be changed silently?",
      "options": [
        "Git locks the files",
        "Remote servers forbid it",
        "Each commit's hash is calculated from its contents and parent"
      ],
      "answer": 2,
      "explanation": "Changing anything produces a different hash."
    },
    {
      "question": "What does .gitignore do?",
      "options": [
        "Lists patterns of files Git should not track",
        "Deletes files from disk",
        "Encrypts files"
      ],
      "answer": 0,
      "explanation": "Use it for build output, local settings and secrets."
    },
    {
      "question": "Which command compares the staging area with the last commit?",
      "options": [
        "git diff",
        "git diff --staged",
        "git status"
      ],
      "answer": 1,
      "explanation": "Plain git diff compares the working tree with the staging area."
    },
    {
      "question": "What is a branch in Git?",
      "options": [
        "A copy of every file",
        "A remote server",
        "A small pointer to a commit"
      ],
      "answer": 2,
      "explanation": "This is why creating one is instant."
    },
    {
      "question": "What makes a good commit message?",
      "options": [
        "A short imperative summary and, where useful, why the change was made",
        "The word update",
        "The full diff pasted in"
      ],
      "answer": 0,
      "explanation": "Messages are for the people reading history later."
    }
  ]
}
---

## In plain words

Git is a time machine for a folder. Each time you decide a piece of work is worth remembering, you save a snapshot with a message, and you can later look back, compare, or return to any snapshot.

## Learn

Git is a **distributed version control system**: every copy of a repository (a **clone**) holds the entire history, so you can commit, browse history and branch with no network at all. A **commit** is a snapshot of your tracked files plus a message, an author, a time and a pointer to its parent commit. Commits form a chain, each identified by a long hexadecimal hash that is calculated from its contents, which is why history cannot be changed silently: changing anything changes the hash.

Your work moves through **three areas**. The **working tree** is the files on disk. The **index** (also called the staging area) is the set of changes you have chosen for the next commit. The **repository** (the `.git` folder) stores the commits. `git add` moves changes from the working tree to the index, `git commit` turns the index into a commit, and `git status` shows where everything is. Staging lets you build a commit from only the related changes, even when you edited many files.

Tell Git who you are once with `git config --global user.name` and `git config --global user.email`. A **`.gitignore`** file lists patterns of files Git should never track, such as build output, local settings and anything secret. Commit messages are for people: a short summary line in the imperative ("Add login form"), a blank line, and then why the change was made. Commit **small, coherent** changes often. Useful read-only commands are `git log --oneline`, `git diff` (working tree against the index), `git diff --staged` (index against the last commit) and `git show` (one commit).

## Worked example

This block creates a throwaway repository and makes two commits. It sets the author through environment variables so it works without touching your global settings.

```bash
export GIT_AUTHOR_NAME="Ada Example" GIT_AUTHOR_EMAIL="ada@example.invalid"
export GIT_COMMITTER_NAME="Ada Example" GIT_COMMITTER_EMAIL="ada@example.invalid"
git init -q -b main demo && cd demo
printf 'hello\n' > notes.txt
git status --short
git add notes.txt
git commit -qm "Add notes"
printf 'second line\n' >> notes.txt
git diff --stat
git commit -qam "Extend notes"
printf '*.log\nbuild/\n' > .gitignore
printf 'noise\n' > debug.log
git status --short
git log --oneline
```

The first `git status --short` shows `?? notes.txt` (untracked). After the second commit, the second status shows only `?? .gitignore`, because `debug.log` matches an ignore pattern, and the log lists two commits, newest first.

## Going deeper: what a commit really is

Under the hood Git stores four kinds of **objects** in `.git/objects`: blobs (file contents), trees (directories), commits and tags, each named by a hash of its contents. A **branch** is only a small file holding the hash of a commit, and `HEAD` says which branch (or commit) you are on. This is why branching is so cheap and why commits are never changed in place: "editing" a commit creates a new one. Git tracks **content**, not file moves, and detects renames by similarity. Also note that Git stores snapshots, not diffs, and compresses them efficiently; large binary files still bloat a repository, so keep them out or use Git LFS.

## Practice

1. Create a repository, make three commits, and read them with `git log --oneline` and `git show`.
2. Edit two files but stage and commit only one, then check `git status`.
3. Add a `.gitignore` for a language you use and confirm an ignored file does not appear in status.
4. Write a commit message in the imperative with a short body that explains why.

## Common mistake

Using `git add .` blindly and committing files you never meant to, such as logs or keys. Run `git status` and `git diff --staged` before every commit.
