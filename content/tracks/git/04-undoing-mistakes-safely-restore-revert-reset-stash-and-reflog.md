---
{
  "id": 4,
  "title": "Undoing mistakes safely: restore, revert, reset, stash and reflog",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "Which command safely undoes a commit that is already on a shared branch?",
      "options": [
        "git revert",
        "git reset --hard",
        "git push --force"
      ],
      "answer": 0,
      "explanation": "Revert adds a new commit, so no shared history is rewritten."
    },
    {
      "question": "Which reset mode discards uncommitted changes?",
      "options": [
        "--soft",
        "--hard",
        "--mixed"
      ],
      "answer": 1,
      "explanation": "Hard resets the working tree as well."
    },
    {
      "question": "What does `git restore file` do?",
      "options": [
        "Restores a deleted branch",
        "Pushes the file",
        "Discards uncommitted changes to that file"
      ],
      "answer": 2,
      "explanation": "Check git diff first, because the edit cannot be recovered."
    },
    {
      "question": "Where can you usually find a commit that seems lost after a reset?",
      "options": [
        "git reflog",
        "git log --all on the server",
        "The recycle bin"
      ],
      "answer": 0,
      "explanation": "The reflog records where HEAD has been locally."
    },
    {
      "question": "What does git stash do?",
      "options": [
        "Deletes uncommitted changes",
        "Shelves uncommitted changes so you can return to a clean tree",
        "Pushes them to the remote"
      ],
      "answer": 1,
      "explanation": "Use pop or apply to bring them back."
    },
    {
      "question": "What does `git clean -n` do?",
      "options": [
        "Deletes them",
        "Cleans the log",
        "Previews which untracked files would be removed"
      ],
      "answer": 2,
      "explanation": "Always dry-run before the real thing."
    },
    {
      "question": "Why is reflog not a backup?",
      "options": [
        "It is local only and entries expire",
        "It is encrypted",
        "It records only the server"
      ],
      "answer": 0,
      "explanation": "Create a branch or push if you want to keep something."
    }
  ]
}
---

## In plain words

Everyone makes mistakes with Git. The skill is knowing which undo tool fits: one that only affects your files, one that adds a new commit that cancels an old one, and one that moves history, which is only safe on commits you have not shared.

## Learn

Pick the undo by asking **where the mistake lives**. A bad edit that is not yet committed: `git restore file` discards changes in the working tree, and `git restore --staged file` unstages a file while keeping the edit. **Both throw away work without a safety net**, so check `git diff` first. A bad commit that is **already shared**: `git revert <commit>` creates a new commit that applies the opposite change; history stays intact, so it is safe on public branches. A bad commit that is **only local**: `git commit --amend` fixes the last commit's message or content, and `git reset` moves the branch backwards.

`git reset` has three modes. `--soft` moves the branch but keeps your changes staged, `--mixed` (the default) keeps the changes in the working tree and unstages them, and `--hard` discards the changes too. **`reset --hard` is the one command that can destroy uncommitted work.** `git stash` shelves uncommitted changes (`git stash`, then later `git stash pop`) so you can switch tasks cleanly.

When you think you lost a commit, look in the **reflog**: `git reflog` is a private log of where `HEAD` has been, and nearly every "lost" commit is still reachable from it for weeks (the default expiry is long, but not infinite). A reset is undone with `git reset --hard HEAD@{1}` to return to the position before it. The reflog is local only: it does not exist on the server and is not shared. Garbage collection eventually removes unreachable commits, so rescue them soon by creating a branch at the hash (`git branch rescue <hash>`).

## Worked example

```bash
export GIT_AUTHOR_NAME="Ada Example" GIT_AUTHOR_EMAIL="ada@example.invalid"
export GIT_COMMITTER_NAME="Ada Example" GIT_COMMITTER_EMAIL="ada@example.invalid"
git init -q -b main undo && cd undo
printf 'v1\n' > f.txt && git add f.txt && git commit -qm "v1"
printf 'v2\n' > f.txt && git commit -qam "v2"
printf 'oops\n' > f.txt
git restore f.txt
cat f.txt
git revert --no-edit HEAD > /dev/null
cat f.txt
git reset -q --hard HEAD~1
cat f.txt
git reset -q --hard HEAD@{1}
cat f.txt
printf 'half done\n' > f.txt
git stash -q
cat f.txt
git stash pop -q
cat f.txt
git log --oneline
```

The `cat` lines print `v2`, `v1`, `v2`, `v1`, `v1` and `half done`. The fifth `v1` is correct: while the half-done edit is stashed, the file is back at the last commit. The restore discards `oops`, the revert adds a commit that goes back to `v1`, the hard reset removes that revert commit, and the reflog reset brings it back. The final log lists three commits: `v1`, `v2` and the revert of `v2`.

## Going deeper: rules that keep you safe

Before any command that can lose work, run `git status` and `git diff`, and consider making a **backup branch** at the current commit (`git branch backup`), which costs nothing. Never reset or amend commits that others have pulled; revert instead. If a commit was pushed with a secret in it, undoing it does not make the secret safe: treat the secret as compromised and rotate it (see the last lesson). `git clean -n` previews which untracked files `git clean -f` would delete, so always run the dry run first. Finally, uncommitted changes in a file are the only thing Git truly cannot recover, so commit early, even if you tidy up later.

## Practice

1. Make a bad edit and discard it with `git restore`.
2. Revert a commit and read the new revert commit.
3. Do a `git reset --hard` and then recover with `git reflog`.
4. Stash a half-finished change, switch branches, come back and pop the stash.

## Common mistake

Using `git reset --hard` as a general "undo". It discards uncommitted work for good; use `restore`, `revert` or a backup branch first.
