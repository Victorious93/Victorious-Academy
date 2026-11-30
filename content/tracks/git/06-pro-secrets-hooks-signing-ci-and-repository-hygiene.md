---
{
  "id": 6,
  "title": "Pro: secrets, hooks, signing, CI and repository hygiene",
  "tier": "Pro",
  "quiz": [
    {
      "question": "What is the first step when a secret has been pushed?",
      "options": [
        "Delete the file in a new commit",
        "Rename the branch",
        "Revoke and rotate it at its source"
      ],
      "answer": 2,
      "explanation": "History is copied everywhere, so the secret must be treated as compromised."
    },
    {
      "question": "Why are Git hooks not enough to enforce a rule?",
      "options": [
        "They are local and can be bypassed with --no-verify",
        "They run too slowly",
        "They only work on Windows"
      ],
      "answer": 0,
      "explanation": "Enforce important checks in CI as well."
    },
    {
      "question": "What does a signed commit prove?",
      "options": [
        "The code has no bugs",
        "The commit was made by the holder of the signing key",
        "The commit is faster"
      ],
      "answer": 1,
      "explanation": "Author names alone are only text."
    },
    {
      "question": "What does CODEOWNERS do?",
      "options": [
        "Locks files",
        "Encrypts the repository",
        "Requests review from named people for matching paths"
      ],
      "answer": 2,
      "explanation": "It routes review to the right owners."
    },
    {
      "question": "Why are hooks in .git/hooks not shared with teammates?",
      "options": [
        "The .git folder is not part of the committed content",
        "Hooks are illegal",
        "Git deletes them on clone"
      ],
      "answer": 0,
      "explanation": "Use core.hooksPath or a hook manager to distribute them."
    },
    {
      "question": "What is a good practice for large binary files?",
      "options": [
        "Commit them directly",
        "Use Git LFS or an artifact store",
        "Compress them into the commit message"
      ],
      "answer": 1,
      "explanation": "Large binaries bloat every clone permanently."
    },
    {
      "question": "What is a shallow clone useful for?",
      "options": [
        "Recovering deleted commits",
        "Signing commits",
        "Fast CI checkouts that need only recent history"
      ],
      "answer": 2,
      "explanation": "git clone --depth 1 downloads only the latest snapshot."
    }
  ]
}
---

## In plain words

On a real project the hard problems are not commands but habits: keeping secrets out, catching mistakes before they are committed, proving who wrote what, and setting rules the whole team follows automatically.

## Learn

**Secrets.** Once a password, token or private key is committed and pushed, assume it is **compromised**, because history is copied to every clone and may already be cached or scraped. The order of response is: **revoke and rotate the secret first**, then clean history (`git filter-repo` is the recommended tool, with forced pushes and everyone re-cloning), and then add prevention. Rewriting history alone is never enough. Prevention is cheap: keep config in environment variables or a secrets manager, add sensitive file patterns to `.gitignore`, enable your hosting service's push protection or secret scanning, and run a secret scanner in a hook and in CI.

**Hooks.** A **hook** is a script Git runs at a point in the workflow; a `pre-commit` hook can refuse a commit. Hooks live in `.git/hooks` and are **not shared** by cloning, so teams use a tool that installs them (such as the `pre-commit` framework) or set `core.hooksPath` to a folder inside the repository. A hook is a convenience, not security, since anyone can bypass it with `--no-verify`; enforce the same checks in CI.

**Signing and trust.** Commit authors are just text, so anyone can claim to be anyone. **Signed commits** (`git commit -S`, with GPG, SSH or X.509 keys) let a hosting service mark commits as verified. Sign release tags too.

**Team rules.** Use **branch protection**: required reviews, required status checks, no force pushes to main, and linear or squash merge policy. A **CODEOWNERS** file asks specific people to review specific paths. Use **CI** to run tests on every PR. Choose a branching model that fits your release process; **trunk-based development** with short-lived branches and feature flags suits frequent releases, while long-lived release branches suit slower, supported versions.

**Large repositories.** Do not commit big binaries or generated files; use **Git LFS** or an artifact store. Use `git clone --depth 1` for a shallow clone in CI, `git sparse-checkout` for monorepo subsets, and `git gc` is mostly automatic.

## Worked example

A `pre-commit` hook that refuses to commit lines that look like a hard-coded password. The secret in the demo is fictional.

```bash
export GIT_AUTHOR_NAME="Ada Example" GIT_AUTHOR_EMAIL="ada@example.invalid"
export GIT_COMMITTER_NAME="Ada Example" GIT_COMMITTER_EMAIL="ada@example.invalid"
git init -q -b main guard && cd guard
mkdir -p .githooks
cat > .githooks/pre-commit <<'EOF'
#!/bin/sh
if git diff --cached -U0 | grep -Eq '^\+.*(password|secret|api_key)[[:space:]]*='; then
  echo "pre-commit: possible secret in staged changes" >&2
  exit 1
fi
EOF
chmod +x .githooks/pre-commit
git config core.hooksPath .githooks
printf 'port=8080\n' > app.conf
git add . && git commit -qm "Add config" && echo "first commit ok"
printf 'password = hunter2\n' >> app.conf
git add app.conf
git commit -qm "Oops" || echo "blocked"
git restore --staged app.conf
git log --oneline
```

It prints `first commit ok`, then the hook's warning and `blocked`, and the final log lists only the first commit. The hook folder is committed, so teammates get it by setting `core.hooksPath` (a one-line setup script can do that). Remember a determined or careless person can run `git commit --no-verify`, so the same pattern check must also run in CI.

## Going deeper: incident handling when a secret leaks

Write the runbook before you need it. First, **revoke** the credential at its source, then **rotate** it and check the provider's logs for use since the commit time. Next, decide whether to rewrite history: for a public repository assume the secret was already copied, so rotation is the real fix; for a private repository rewriting may still be worth doing so the secret does not linger in clones and backups. `git filter-repo` was not run here, so follow its current documentation and test on a fresh clone. After a rewrite every contributor must re-clone or carefully reset, open pull requests need re-creating, and tags and forks may still hold the old data. Finally, write down what let the secret in and add the control that would have stopped it.

## Practice

1. Add the pre-commit hook above to a practice repository and try to commit a fake secret.
2. Enable push protection or secret scanning on a test repository and read what it reports.
3. Set up a signing key, make a signed commit and check it with `git log --show-signature`.
4. Write a branch protection checklist for a project: reviews, checks and force-push rules.

## Common mistake

Deleting the secret in a new commit and moving on. The old commit still holds it in history; revoke and rotate the secret first.
