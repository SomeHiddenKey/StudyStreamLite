# Chrome Web Store listing

Text to paste into the Chrome Web Store Developer Dashboard, one section per dashboard field. Build the package with `scripts/package.sh`, then upload the zip from `dist/`.

## Before the first submission

- **Name**: the store forbids names that suggest the extension is official, so "StudyStream Lite" risks a rejection. Pick a name that reads as an add-on, change `name` in `manifest.json` to match, and keep the disclaimer at the end of the description:
  - Focus Tweaks for StudyStream
  - Lite Mode for StudyStream
  - Calm Room (for StudyStream)
- **Screenshots**: at least one, exactly 1280×800 or 640×400. `docs/menu.png` (1805×898) and `docs/themes.png` (1851×992) need cropping or resizing to 1280×800 first.
- **Small promo tile**: 440×280, for example the icon and the name on a dark background.

## Store listing tab

### Summary

From `description` in `manifest.json`, at most 132 characters:

> Hide or restyle parts of app.studystream.live, with in-page toggles.

### Description

> Keep your StudyStream room calm. This extension adds a small eye icon to StudyStream's top menu that opens a settings menu with simple switches:
>
> • Hide distractions: the chat bubble, homescreen surveys, the Spotify tile, streak badges, boosts, goals, pin reasons, status reactions and more.
> • Highlight what matters: encouragement and toast messages, and unread badges.
> • Themes: 16 built-in colour themes, from calm night themes (Midnight, Obsidian) to atmospheric ones (Aurora, Deep Sea, Nebula, Cyberpunk, Lo-fi Cafe, a festive Candy Cane), plus a Custom theme you build from your own colours with a live preview.
>
> Changes apply instantly, no reload needed. Your choices are saved and synced through your browser account, so they're the same in every tab and on every device where you're signed in.
>
> The extension only runs on app.studystream.live. It collects no data, has no analytics and makes no network requests: everything happens in your browser.
>
> This is an unofficial, independent project. It is not affiliated with, endorsed by or connected to StudyStream. Because it relies on how StudyStream's page is built, a StudyStream update can occasionally break a toggle until the extension is updated.

### Category

Productivity (or Workflow & Planning)

### Language

English

## Privacy tab

### Single purpose

> Lets users hide or restyle parts of the app.studystream.live interface, including colour themes, through an in-page settings menu.

### Permission justifications

- **storage**:
  > Saves the user's toggle and theme choices (and their custom theme colours) with chrome.storage.sync, so they persist across reloads and sync between the user's own browsers.
- **Host permission** (content script on `https://app.studystream.live/*`):
  > The extension's only job is changing the look of app.studystream.live. The content script injects the user's chosen styles and the settings button on that site only; it runs nowhere else.

### Remote code

> No, I am not using remote code. All JavaScript and CSS ship inside the package.

### Data usage

Tick none of the data types: the extension collects nothing. Then certify all three statements:

- I do not sell or transfer user data to third parties, outside of the approved use cases.
- I do not use or transfer user data for purposes that are unrelated to my item's single purpose.
- I do not use or transfer user data to determine creditworthiness or for lending purposes.

### Privacy policy URL

Not required, because no user data is collected. If you want one anyway, link a page saying: "This extension collects no personal data. Settings are stored in your browser with chrome.storage.sync and never leave Google's sync service."

## Distribution tab

- **Visibility**: Public, or Unlisted to share it only by link, for example with your community first.
- **Regions**: all regions.

## Updating later

1. Bump `version` in `manifest.json`. The store rejects a version it has already seen, and `scripts/package.sh` refuses to overwrite an existing zip.
2. Run `scripts/package.sh`.
3. In the dashboard, open the item, choose **Package → Upload new package**, then **Submit for review**.
