# StudyStream Lite

A small browser extension for [app.studystream.live](https://app.studystream.live) that lets you hide or highlight parts of the page, such as the chat, status reactions, surveys or the Spotify tile, so you can keep the room as calm as you like.

## Setup

The extension isn't on the Chrome Web Store. You load it straight from this folder:

1. Get the files:
   - **Not a developer?** On this GitHub page, click the green **Code** button, then **Download ZIP**, and unzip it somewhere you'll keep it. Don't delete the folder afterwards: the browser loads the extension from it.
   - **Developer?** Clone the repository:
     ```sh
     git clone https://github.com/SomeHiddenKey/StudyStreamLite.git
     ```
2. Open `chrome://extensions` (in Edge: `edge://extensions`).
3. Turn on **Developer mode** (top right).
4. Click **Load unpacked** and select this folder (the one with `manifest.json` in it).
5. Open or reload [app.studystream.live](https://app.studystream.live).

To update later, pull the latest changes (or download a fresh ZIP and replace the folder's contents), then click the reload icon on the extension's card in `chrome://extensions`.

## Usage

Once the extension is loaded, an eye icon appears in StudyStream's top menu bar.

![The StudyStream Lite button in the top menu](docs/button.png)

Click it to open the StudyStream Lite menu. Every item is a switch: turn it on to hide or highlight that part of the page. Changes apply right away, no reload needed.

![The StudyStream Lite menu with its toggles](docs/menu.png)

Choose your favourite theme if you want to give things an extra touch of colour.

![The StudyStream Lite menu with its toggles](docs/themes.png)

Close the menu with the **×**, by clicking outside it, or with <kbd>Esc</kbd>.

Your choices are saved and synced through your browser account, so they stay the same across tabs, reloads and devices where you're signed in.

## Changelog

### 1.1.0

- Added an extension icon.
- Restyled the settings menu to match StudyStream's own popups.
### 1.2.0

- Added style picker with 10 build-in themes
### 1.3.0

- Added custom style picker
- Added 5 extra special build-in themes
- fixed certian missing colour overwrites for the themes

## Feature requests

Missing something? DM me on study stream with your idea, or open a pull request if you'd like to add it yourself!

## Disclaimer

This is an unofficial side project with no guarantee of maintenance. It relies on how StudyStream's page is built, so a future StudyStream release can break some toggles or the button without warning.
