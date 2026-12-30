# StudyStream Lite

A small browser extension for [app.studystream.live](https://app.studystream.live) that lets you hide or highlight parts of the page, such as the chat, status reactions, surveys or the Spotify tile, so you can keep the room as calm as you like.

## Setup

The extension is on the Chrome Web Store, check it out at https://chromewebstore.google.com/detail/tweaks-for-studystream/clipfggpcifojlopcolglfbkglbmlngh

## Usage

Once the extension is loaded, an eye icon appears in StudyStream's top menu bar.

![The StudyStream Lite button in the top menu](docs/button.png)

Click it to open the StudyStream Lite menu. Every item is a switch: turn it on to hide or highlight that part of the page. Changes apply right away, no reload needed.

![The StudyStream Lite menu with its toggles](docs/menu.png)

Choose your favourite theme if you want to give things an extra touch of colour.

![The StudyStream Lite menu with its toggles](docs/themes.png)

Close the menu with the **×**, by clicking outside it, or with <kbd>Esc</kbd>.

Under **Other**, **Select all** and **Unselect all** turn every switch on or off at once, and **Credits** opens the author's StudyStream profile. **What's new** lists the changes in every version. When an update brings new features or fixes (a new major or minor version, not a patch), a dot appears on the eye icon and the changelog opens the next time you click it.

Your choices are saved and synced through your browser account, so they stay the same across tabs, reloads and devices where you're signed in.

### Saved room filter

StudyStream's own **Filtering and sorting** menu in a focus room gets two extra buttons under its toggles:

- **Save filter** remembers what is selected right now: gender, user type, country, subject, the sort order and the toggles. Saving again replaces the previous filter.
- **Apply saved filter** sets the menu back to that saved filter. Values the current room doesn't have, such as a country nobody is from right now, are skipped; hover over the button afterwards to see which.

While a button is working, it shows a spinner and both buttons are disabled. The saved filter syncs through your browser account like your other choices.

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
### 1.4.0

- Added Save filter and Apply saved filter buttons to StudyStream's "Filtering and sorting" menu, to keep one room filter and restore it in a click
- Profile "about me" texts now keep their line breaks
- Added a "What's new" changelog to the menu, with a dot on the eye icon when an update has changes you haven't seen yet
- Added "Select all", "Unselect all" and "Credits" buttons under "Other"
- Added a festive Candy Cane theme

### 1.5.0

- Added switches to hide the Radio tile, the Radio interface, Gold features, the Pomodoro timer and Focus+
- Toggle groups can now be collapsed, and remember whether they're open

## Feature requests

Missing something? DM me on study stream with your idea, or open a pull request if you'd like to add it yourself!

## Disclaimer

This is an unofficial side project with no guarantee of maintenance. It relies on how StudyStream's page is built, so a future StudyStream release can break some toggles or the button without warning.
