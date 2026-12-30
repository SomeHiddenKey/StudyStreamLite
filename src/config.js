// Everything site-specific lives here. Edit, then hit "reload" on chrome://extensions.
// The selectors below are placeholders: find real ones with DevTools (right-click > Inspect).

const SSL_CONFIG = {
  // CSS that is always injected, regardless of toggles.
  alwaysCss: `
    /* Keep the line breaks of a profile's "about me" text instead of running it together. */
    .user-bio > div { white-space: pre-line !important; }
  `,

  // One switch per entry in the popup. `default` is the state before you ever touch it.
  toggles: {
    "Camera tile Top": [
      {
        id: 'hideStreak',
        label: 'Hide streak badge',
        default: false,
        css: `ss-focus-room-tile ss-badge { display: none !important; }`,
      },
      {
        id: 'hideBoosts',
        label: 'Hide boosts',
        default: false,
        css: `ss-focus-room-tile .boost { display: none !important; }`,
      },
      {
        id: 'hideFocusMode',
        label: 'Hide focus mode',
        default: false,
        css: `ss-focus-room-tile .focus-plus { display: none !important; }`,
      },
      {
        id: 'hideRadio',
        label: 'Hide Radio Tile',
        default: false,
        css: `ss-radio-tile-badge { display: none !important; }`,
      },
      {
        id: 'hideSpotify',
        label: 'Hide Spotify Tile',
        default: false,
        css: `ss-spotify-tile-track { display: none !important; }`,
      },
      {
        id: 'hideGoal',
        label: 'Hide goal',
        default: false,
        css: `ss-focus-room-tile .header-selected-task { display: none !important; }`,
      },
    ],
    "Camera tile Middle": [
      {
        id: 'hidePinReason',
        label: 'Hide pin reason',
        default: false,
        css: `ss-focus-room-tile ss-pin-feedback { display: none !important; }`,
      },
      {
        id: 'hidePairing',
        label: 'Hide pairing icon',
        default: false,
        css: `ss-focus-room-tile .focus-pair-wrapper { display: none !important; }`,
      },
      {
        id: 'hidePrivateSpace',
        label: 'Hide private space indicator',
        default: false,
        css: `ss-focus-room-tile .private-space-indicator { display: none !important; }`,
      },
    ],
    "Camera tile Bottom": [
      {
        id: 'hideStatusReactions',
        label: 'Hide status reactions',
        default: false,
        css: `.reaction-status-wrapper:not(:has(> .expanded)) > div.reactions { display: none !important; }`,
      },
      {
        id: 'hideStatus',
        label: 'Hide status',
        default: false,
        css: `ss-focus-room-tile .reaction-status-wrapper { display: none !important; } div.status-wrapper { bottom: 0px !important; }`,
      },
      {
        id: 'hideUserSmallText',
        label: 'Hide user small text',
        default: false,
        css: `ss-user-info-status .user-info > :not(.name-wrapper) { display: none !important; }`,
      },
    ],
    "Notifications": [
      {
        id: 'highlightEncouragement',
        label: 'Highlight encouragement',
        default: false,
        css: `
          ss-encouragement-toast div { background: var(--warning) !important; color: var(--yellow) !important } 
          ss-encouragement-toast i { color: var(--warning) !important}`,
      },
      {
        id: 'highlightUserToast',
        label: 'Highlight toast messages',
        default: false,
        css: `
          ss-toast > div { background: var(--warning) !important; color: var(--yellow) !important } 
          ss-toast span { color: var(--yellow) !important } 
          ss-toast h4 { color: var(--yellow) !important } 
          ss-toast i { color: var(--yellow) !important }`,
      },
      {
        id: 'highlightUnread',
        label: 'Highlight unread badge',
        default: false,
        css: `
          .unread-count { background: var(--warning) !important; }
          .unread-messages { background: var(--warning) !important; }`,
      },
      {
        id: 'hideLeavingUserButtons',
        label: 'Hide buttons for absent users',
        default: false,
        css: `
          ss-encouragement-toast div[cdk-describedby-host="ng-1"] .pin-button { display: none !important; }
          ss-encouragement-toast div[cdk-describedby-host="ng-1"] ss-icon[iconname="eye"] i { color: transparent !important; }`
      }
    ],
    "Other": [
      {
        id: 'hideChat',
        label: 'Hide chat',
        default: false,
        css: `#cw-bubble-holder .woot-widget-bubble { display: none !important; }`,
      },
      {
        id: 'hideForm',
        label: 'Hide homescreen surveys',
        default: false,
        css: `ss-superhuman { display: none !important; }`,
      },
      {
        id: 'hideRadioInterface',
        label: 'Hide Radio Interface',
        default: false,
        css: `ss-radio-pill-button { display: none !important; }`,
      },
      {
        id: 'hideGoldButtons',
        label: 'Hide Gold Features',
        default: false,
        css: `ss-timelapse-button { display: none !important; } .lock-in-entry { display: none !important; } .who-viewed { display: none !important; }`,
      },
      {
        id: 'hidePomodoro',
        label: 'Hide Pomodoro',
        default: false,
        css: `.timer-pill { display: none !important; }`,
      },
      {
        id: 'hideFocusPlus',
        label: 'Hide Focus+',
        default: false,
        css: `.start-working { display: none !important; }`,
      },
    ]
  },

  // Themes offered in the dialog's dropdown: file names (without .css) in src/themes/.
  // "Default" and "Custom" (built from your own colours, see src/customTheme.js) are always offered.
  // Ordered around the colour wheel: the black night themes, then green to blue, purple, pink, red and orange.
  themes: ['midnight', 'obsidian', 'emerald', 'aurora', 'rose-pine', 'deep-sea', 'catppuccin-mocha', 'solarized', 'nord', 'nebula', 'darkcula', 'monokai-pro', 'cyberpunk', 'candy-cane', 'gruvbox', 'lofi-cafe'],

  // Where the settings button goes.
  button: {
    // Pages (pathname) on which the button appears. Use /.*/ for every page.
    path: /.*/,
    // Element to place the button relative to. null = floating button bottom-right.
    anchorSelector: '.top-menu .drawer',
    // 'append' | 'prepend' (inside the anchor), 'before' | 'after' (next to it).
    position: 'append',
    // Button content (HTML). Change width/height to resize the icon.
    label: `<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="var(--accent-blue-20)"
              stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/>
              <circle cx="12" cy="12" r="3"/>
            </svg>`,
  },
};
