---
name: version-bump
description: Use when releasing a new version of the StudyStream Lite extension — "bump the version", "release 1.6.0", "new patch", "prepare an upload for the Chrome Web Store". Adds the version's entry to src/changelog.json (and the README changelog), bumps manifest.json, builds the store zip with scripts/package.sh and returns the Chrome Web Store upload page.
---

# Version bump

Releases a new version: changelog entry, version bump, store package, upload link. Run every step in the checkout or worktree the user is working in; follow the project's `CLAUDE.md` for worktrees and commit messages.

## 1. Collect the changes

1. Read the current `"version"` from `manifest.json`.
2. Find the commit that last changed it, `git log -1 --format=%H -G'"version"' -- manifest.json`, and list what came after: `git log --oneline <commit>..HEAD`. Read the diffs where a subject doesn't say enough.
3. Leave out what users never see: docs, store listing, packaging scripts, refactors, and fixes to a feature that is new in this same release.

## 2. Pick the version

Unless the user named one:

- **Major** (`2.0.0`): something users relied on is gone or works differently.
- **Minor** (`1.6.0`): at least one new feature.
- **Patch** (`1.5.1`): fixes only.

Only a major or minor bump shows the unread dot on the settings button and opens the changelog on the next click (`src/changelog.js`); a patch release shows its entry silently in "What's new". Say so when proposing a patch.

## 3. Draft the entry and confirm

Show the user the new version and the drafted entry, and wait for a confirmation or changes before editing anything:

- `text` is optional free-form text shown above the lists, e.g. a short note to users; `""` when there is none. Line breaks are kept.
- `features` and `fixes` are arrays of strings, one bullet each. An empty array is fine: the dialog hides a section without entries.
- Write for users of the extension, one short sentence per bullet, in the style of the existing entries ("New themes: …", "Status reactions stay visible while expanded.").

## 4. Apply

1. `src/changelog.json`: add the version as the **first** key, with all three fields, keeping the 2-space indentation:
   ```json
   "1.6.0": {
     "text": "",
     "features": ["…"],
     "fixes": []
   },
   ```
2. `manifest.json`: set `"version"` to the new version.
3. `README.md`: add a `### <version>` section with the same bullets at the end of `## Changelog`.
4. Check: `python3 -m json.tool src/changelog.json` and `python3 -m json.tool manifest.json`.
5. Commit following the project's convention, e.g. `chore(misc): bump version to 1.6.0`. Don't push or open a pull request without the user's confirmation.

## 5. Package

Run `scripts/package.sh` from the repository root. It builds `dist/studystream-lite-<version>.zip` and refuses when that zip already exists or a file referenced by `manifest.json` is missing. On an error, report it and stop; never delete an existing zip to get past it.

## 6. Hand over

End with the zip's absolute path and the upload page:

https://chrome.google.com/u/1/webstore/devconsole/627cae15-1ac1-4891-b2ee-685577ee798e/clipfggpcifojlopcolglfbkglbmlngh/edit/package
