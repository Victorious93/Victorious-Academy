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
        "A kernel module",
        "A shell recipe describing how to build and package software"
      ],
      "answer": 2,
      "explanation": "makepkg reads it to download, build and package the program."
    },
    {
      "question": "Why must you read a PKGBUILD before building?",
      "options": [
        "It is user-submitted code that you run and then install as root",
        "It is always long",
        "It is required by pacman"
      ],
      "answer": 0,
      "explanation": "AUR packages are not vetted by Arch, so you are responsible for judging them."
    },
    {
      "question": "What does makepkg -si do?",
      "options": [
        "Only searches",
        "Builds the package, installs missing dependencies and installs the result",
        "Removes it"
      ],
      "answer": 1,
      "explanation": "-s syncs dependencies and -i installs the built package."
    },
    {
      "question": "Is the AUR officially supported by Arch?",
      "options": [
        "Yes, same as official repos",
        "Only for -git packages",
        "No, it is community maintained and unsupported"
      ],
      "answer": 2,
      "explanation": "The AUR is a community resource; use at your own risk."
    },
    {
      "question": "Why build packages as a normal user?",
      "options": [
        "A malicious or buggy build script cannot damage the whole system directly",
        "It is faster",
        "It saves RAM"
      ],
      "answer": 0,
      "explanation": "Least privilege limits the damage of a bad build script."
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

## Practice

1. Choose a small AUR package and review its PKGBUILD. Identify `source`, `sha256sums` and `package()`.
2. Explain why building as root is a bad idea.
3. List what you would verify before trusting an AUR package from an unknown maintainer.

## Common mistake

Running an AUR helper with "yes to everything" so that PKGBUILDs are never shown. The AUR's openness is a feature only if someone reads what they install.
