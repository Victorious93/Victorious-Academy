---
{
  "id": 3,
  "title": "Remotes, pushing, pulling and pull requests",
  "tier": "Intermediate",
  "quiz": [
    {
      "question": "What does git fetch do?",
      "options": [
        "Deletes your local changes",
        "Merges and pushes",
        "Downloads new commits and updates remote-tracking branches without changing your files"
      ],
      "answer": 2,
      "explanation": "It is the safe way to see what changed remotely."
    },
    {
      "question": "Why is a push rejected?",
      "options": [
        "The remote has commits you do not have",
        "Your commit message is too short",
        "The file is too large"
      ],
      "answer": 0,
      "explanation": "Integrate the remote's work first."
    },
    {
      "question": "What is a pull request?",
      "options": [
        "A command to download code",
        "A request to review and merge a branch's changes on a hosting service",
        "A copy of a repository"
      ],
      "answer": 1,
      "explanation": "It is where review and automated checks happen."
    },
    {
      "question": "Which option is safer than plain --force?",
      "options": [
        "--hard",
        "--no-verify",
        "--force-with-lease"
      ],
      "answer": 2,
      "explanation": "It refuses to overwrite if someone else pushed in the meantime."
    },
    {
      "question": "What is a fork?",
      "options": [
        "Your own server-side copy of someone else's repository",
        "A local branch",
        "A merge commit"
      ],
      "answer": 0,
      "explanation": "You push to the fork and open a PR from it."
    },
    {
      "question": "What does `git pull --rebase` do differently from plain pull?",
      "options": [
        "Deletes your commits",
        "Replays your local commits on top of the fetched ones",
        "Creates a merge commit always"
      ],
      "answer": 1,
      "explanation": "The result is a linear history."
    },
    {
      "question": "What does branch protection typically require?",
      "options": [
        "Deleting old branches",
        "Disabling CI",
        "A PR, passing checks and review before merging"
      ],
      "answer": 2,
      "explanation": "It guards important branches from direct or unsafe changes."
    }
  ]
}
---

## In plain words

A remote is another copy of the repository, usually on a server such as GitHub. You send your commits there with a push, fetch other people's work with a pull, and propose changes for review with a pull request.

## Learn

A **remote** is a named URL, and the default is `origin`. `git clone URL` copies a repository and sets `origin`. `git remote -v` lists remotes. A local branch can **track** a remote branch (`origin/main`), which Git keeps as a read-only bookmark of where the remote was the last time you talked to it. `git fetch` downloads new commits and updates those bookmarks without touching your files. `git pull` is `fetch` plus an integration step, either a merge or, with `git pull --rebase`, a rebase of your local commits on top. Being explicit (`fetch`, look, then merge or rebase) is a good habit while learning. `git push -u origin main` uploads your commits and sets tracking so later pushes need no arguments.

A push is **rejected** when the remote has commits you do not have, because accepting it would lose them. The fix is to fetch, integrate (rebase or merge), and push again. Never "fix" this with `git push --force` on a shared branch, which overwrites other people's work; if you must overwrite your own branch after a rebase, use `git push --force-with-lease`, which refuses if someone else pushed in the meantime.

The usual team workflow is **branch, push, pull request**. You push a feature branch, open a **pull request** (PR) on the hosting service, colleagues review and comment, automated checks (CI) run, and the PR is merged when approved. On a project you do not own you **fork** it (your own server-side copy), push to the fork and open a PR from it. Keep PRs small and describe what and why; reviewers can only review what they can hold in their head.

## Worked example

This block uses a local bare repository as the "server", so it needs no network.

```bash
export GIT_AUTHOR_NAME="Ada Example" GIT_AUTHOR_EMAIL="ada@example.invalid"
export GIT_COMMITTER_NAME="Ada Example" GIT_COMMITTER_EMAIL="ada@example.invalid"
git init -q --bare -b main server.git
git clone -q server.git alice 2>/dev/null
git clone -q server.git bob 2>/dev/null
cd alice
printf 'one\n' > f.txt && git add f.txt && git commit -qm "Alice one"
git push -q -u origin main
cd ../bob
git pull -q origin main
printf 'bob\n' > g.txt && git add g.txt && git commit -qm "Bob adds g"
git push -q origin main
cd ../alice
printf 'alice two\n' > h.txt && git add h.txt && git commit -qm "Alice two"
git push origin main || echo "rejected"
git pull -q --rebase origin main
git push -q origin main
git log --oneline
```

Alice's second push is rejected because Bob pushed first, and the script prints `rejected`. After `git pull --rebase`, Alice's commit is replayed on top of Bob's, the push succeeds, and the log is a straight line of three commits.

## Going deeper: authentication and safety on shared branches

Hosting services authenticate with an **SSH key** or an HTTPS **personal access token**; prefer short-lived or narrowly scoped tokens, never paste them into commands that end up in shell history, and use a credential helper. Protect important branches with **branch protection** rules: require a PR, passing checks and at least one review, and block force pushes. Do not rewrite commits that others have already pulled. A good rule is that history is private until pushed and shared after.

## Practice

1. Clone a repository, make a branch, push it and open a pull request.
2. Make a push get rejected on purpose, then fix it with `pull --rebase`.
3. Run `git fetch` and compare `main` with `origin/main` using `git log main..origin/main`.
4. Explain when `--force-with-lease` is acceptable and when it is not.

## Common mistake

Reaching for `git push --force` when a push is rejected. The remote has work you do not; fetch and integrate it instead.
