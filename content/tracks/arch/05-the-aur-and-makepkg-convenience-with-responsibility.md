---
{
  "id": 5,
  "title": "The AUR and makepkg: convenience with responsibility",
  "tier": "Advanced",
  "quiz": [
    {
      "question": "What is a PKGBUILD?",
      "options": [
        "A compiled binary",
        "A shell recipe describing how to build and package software",
        "A kernel module"
      ],
      "answer": 1,
      "explanation": "makepkg reads it to download, build and package the program."
    },
    {
      "question": "Why must you read a PKGBUILD before building?",
      "options": [
        "It is always long",
        "It is required by pacman",
        "It is user-submitted code that you run and then install as root"
      ],
      "answer": 2,
      "explanation": "AUR packages are not vetted by Arch, so you are responsible for judging them."
    },
    {
      "question": "What does makepkg -si do?",
      "options": [
        "Builds the package, installs missing dependencies and installs the result",
        "Only searches",
        "Removes it"
      ],
      "answer": 0,
      "explanation": "-s syncs dependencies and -i installs the built package."
    },
    {
      "question": "Is the AUR officially supported by Arch?",
      "options": [
        "Yes, same as official repos",
        "No, it is community maintained and unsupported",
        "Only for -git packages"
      ],
      "answer": 1,
      "explanation": "The AUR is a community resource; use at your own risk."
    },
    {
      "question": "Why build packages as a normal user?",
      "options": [
        "It is faster",
        "It saves RAM",
        "A malicious or buggy build script cannot damage the whole system directly"
      ],
      "answer": 2,
      "explanation": "Least privilege limits the damage of a bad build script."
    },
    {
      "question": "What do sha256sums in a PKGBUILD do?",
      "options": [
        "Verify that downloaded sources match expected checksums",
        "Compress the package",
        "Set the version"
      ],
      "answer": 0,
      "explanation": "Checksums detect altered or corrupted sources."
    },
    {
      "question": "What does a -bin AUR package mean?",
      "options": [
        "It builds from the newest source",
        "It installs a prebuilt binary from upstream",
        "It is an official package"
      ],
      "answer": 1,
      "explanation": "You must trust the upstream binary."
    }
  ]
}
---

## In plain words

The AUR is a community recipe swap. The recipes are shared in good faith, but you are the one who eats the meal, so you read the recipe before you cook.

## Learn

The **Arch User Repository (AUR)** is a community collection of **PKGBUILD** files, which are small shell recipes that tell `makepkg` how to download, build and package software. It is not a binary repository maintained by Arch; the packages are user-submitted and **unsupported by Arch itself**. That trade-off is the key to using it well.

Because a PKGBUILD is a shell script that you run as your user, and the resulting package is then installed as root, **you must read the PKGBUILD** (and any `.install` script) before building. Check where the source comes from, whether checksums are present, what the package installs, and whether it runs anything unusual. Check the package's comments and age; a package with a recent, active maintainer is safer than an orphan.

The manual workflow is: clone the AUR git repository, read the files, build with `makepkg -si` (sync dependencies, install), and update by pulling and rebuilding. **AUR helpers** such as `yay` or `paru` automate searching, building and updating. They are convenient and also unsupported by Arch, so they do not remove the need to review what you build. Do the manual process a few times first to understand what the helper does for you.

Build with a normal user, never as root. Packages built from VCS sources (names ending in `-git`) track upstream and can change without a version bump, which is another reason to review updates.

## Worked example

```bash
git clone https://aur.archlinux.org/<package>.git
cd <package>
less PKGBUILD           # read every line, and any *.install file
makepkg -si
```

Write down what the PKGBUILD downloaded, from where, and what it installs, before running the last command.

## Going deeper: anatomy of a PKGBUILD

A PKGBUILD declares variables and functions. **pkgname**, **pkgver** and **pkgrel** identify the package and version; **source** lists what to download; **sha256sums** (or similar) are the checksums that verify those downloads; **depends** and **makedepends** list runtime and build requirements; **build()** compiles; **package()** copies the results into a staging directory. Read these in order and ask: do the sources come from the project's real site, are checksums present rather than `SKIP`, and does `package()` install only what the package claims?

Use signals of trust: the **votes and popularity**, the **last-updated date**, comments from other users, and whether the maintainer is active. Packages ending in **-bin** install a prebuilt binary from upstream, which saves time but means you trust that binary; **-git** packages build the latest source and can change at any time. The `namcap` tool lints PKGBUILDs and built packages for common problems. After building, inspect what will be installed with `pacman -Qlp package.pkg.tar.zst` before you run `pacman -U`.

## Practice

1. Choose a small AUR package and review its PKGBUILD. Identify `source`, `sha256sums` and `package()`.
2. Explain why building as root is a bad idea.
3. List what you would verify before trusting an AUR package from an unknown maintainer.

## Common mistake

Running an AUR helper with "yes to everything" so that PKGBUILDs are never shown. The AUR's openness is a feature only if someone reads what they install.
