---
{
  "id": 2,
  "title": "Branches, merging and resolving conflicts",
  "tier": "Beginner",
  "quiz": [
    {
      "question": "What is a fast-forward merge?",
      "options": [
        "A merge that skips tests",
        "The branch label simply moves forward because no divergent commits exist",
        "A merge that deletes the branch"
      ],
      "answer": 1,
      "explanation": "No merge commit is created."
    },
    {
      "question": "What does `git merge --no-ff` do?",
      "options": [
        "Cancels the merge",
        "Rebases the branch",
        "Always creates a merge commit even when a fast-forward is possible"
      ],
      "answer": 2,
      "explanation": "It preserves the fact that a feature branch existed."
    },
    {
      "question": "What causes a merge conflict?",
      "options": [
        "Both sides changed the same lines differently",
        "Two files have the same name",
        "A branch is too old"
      ],
      "answer": 0,
      "explanation": "Git cannot decide which change should win."
    },
    {
      "question": "How do you finish resolving a conflict?",
      "options": [
        "Delete the .git folder",
        "Edit the file, git add it, then commit",
        "Run git push"
      ],
      "answer": 1,
      "explanation": "The markers must be removed and the file staged."
    },
    {
      "question": "Which command abandons an in-progress merge?",
      "options": [
        "git reset --soft",
        "git clean",
        "git merge --abort"
      ],
      "answer": 2,
      "explanation": "It restores the state before the merge began."
    },
    {
      "question": "What does HEAD point to?",
      "options": [
        "The commit or branch you currently have checked out",
        "The oldest commit",
        "The remote server"
      ],
      "answer": 0,
      "explanation": "It is your position in history."
    },
    {
      "question": "Why keep branches short-lived?",
      "options": [
        "Git deletes old branches",
        "Smaller differences mean fewer and easier conflicts",
        "Branches use disk space quickly"
      ],
      "answer": 1,
      "explanation": "Frequent integration keeps changes small."
    }
  ]
}
---

## In plain words

A branch lets you work on something without disturbing the main line of work. When the work is ready you merge it back, and if two people changed the same lines Git asks you to decide what the result should be.

## Learn

A **branch** is a movable label on a commit. `git switch -c feature` creates a branch and moves to it, `git switch main` goes back, and `git branch` lists branches. (The older `git checkout` does the same jobs and more, but `switch` and `restore` are clearer; use whichever your team prefers.) Commits you make go onto the current branch. `HEAD` is the pointer to where you are.

To combine work, `git merge feature` run from `main` brings the feature's commits in. If `main` has not moved since the branch was created, Git simply moves the label forward, called a **fast-forward**, and creates no extra commit. If both sides moved, Git creates a **merge commit** with two parents. `git merge --no-ff` forces a merge commit even when a fast-forward is possible, which preserves the fact that a feature existed. `git log --oneline --graph --all` draws the shape of history.

A **merge conflict** happens when both sides changed the same lines. Git stops, marks the file with `<<<<<<<`, `=======` and `>>>>>>>` lines showing both versions, and waits. You edit the file to the correct final content, remove the markers, `git add` the file, and run `git commit` to finish. Use `git merge --abort` to back out if you want to start over. Conflicts are not failures; they are Git asking a human to decide something it cannot. Reduce them by keeping branches short-lived, merging `main` into your branch often, and not reformatting whole files in unrelated changes. Delete merged branches with `git branch -d`, which refuses if the branch is unmerged.

## Worked example

```bash
export GIT_AUTHOR_NAME="Ada Example" GIT_AUTHOR_EMAIL="ada@example.invalid"
export GIT_COMMITTER_NAME="Ada Example" GIT_COMMITTER_EMAIL="ada@example.invalid"
git init -q -b main play && cd play
printf 'base\n' > c.txt && git add c.txt && git commit -qm "Start"
git switch -qc feature
printf 'feature work\n' > b.txt && git add b.txt && git commit -qm "Add b"
git switch -q main
git merge feature
git switch -qc left
printf 'left\n' > c.txt && git commit -qam "Left edit"
git switch -q main
printf 'main\n' > c.txt && git commit -qam "Main edit"
git merge left || echo "conflict"
cat c.txt
printf 'main and left\n' > c.txt
git add c.txt
git commit -qm "Merge left"
git log --oneline --graph
```

The first merge reports a fast-forward. The second stops with `conflict`, and `cat c.txt` shows the marker lines with `main` between `<<<<<<<` and `=======` and `left` between `=======` and `>>>>>>>`. After you write the final content, add it and commit, and the graph shows a merge commit with two parents.

## Going deeper: merge, rebase and history shape

Teams choose a history style. **Merge commits** record exactly what happened and never rewrite anything, so they are the safest default. **Squash merges** collapse a branch into one commit on `main`, giving a tidy linear history at the cost of the intermediate commits. **Rebasing** (next lessons) replays commits on a new base. Agree on one style per repository and write it down. Also learn the three-way logic: Git compares each side with their common ancestor, so a conflict means both sides changed the same area differently, not simply that both changed the file.

## Practice

1. Create a branch, commit on it, and merge it back; check whether it fast-forwarded.
2. Merge with `--no-ff` and compare the graph.
3. Create a conflict on purpose, resolve it by hand, and finish the merge.
4. Start a conflicting merge and back out with `git merge --abort`.

## Common mistake

Committing a file that still contains `<<<<<<<` markers. Search for them before you commit, or run a check in CI.
