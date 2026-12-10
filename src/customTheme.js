// The "Custom" theme: a full theme built from a few base colours, the same way the files in
// src/themes/ were generated. Each shade is the colour mixed a step further into the background.
const SslCustomTheme = (() => {
  // The site's own dark theme, used until a custom theme is saved.
  const defaults = {
    background: '#232630',
    text: '#fcfcff',
    accent: '#5a84fa',
    accent2: '#826ef9',
    positive: '#50c882',
    negative: '#ed4250',
    library: '#d98c3a',
  };

  // Rows in the editor, in this order.
  const fields = [
    { key: 'background', label: 'Background' },
    { key: 'text', label: 'Text' },
    { key: 'accent', label: 'Accent' },
    { key: 'accent2', label: 'Second accent' },
    { key: 'positive', label: 'Positive' },
    { key: 'negative', label: 'Negative' },
    { key: 'library', label: 'Library' },
  ];

  // The site's dark-theme values, repeated like in the theme files so they also apply in light mode.
  const unchanged = [
    '--button-1: rgba(var(--white), .08);',
    '--button-2: rgba(var(--white), .12);',
    '--inner-1: rgba(var(--white), .2);',
    '--inner-2: rgba(var(--white), .5);',
    '--container-1: rgba(var(--black), .15);',
    '--container-2: rgba(var(--black), .24);',
    '--widget-default: rgba(var(--helper-dark), .4);',
    '--widget-default-fallback: rgba(var(--helper-dark), .65);',
    '--widget-active: rgba(var(--helper-dark), .65);',
    '--widget-active-fallback: rgba(var(--helper-dark), .85);',
    '--widget-super-subtle: rgba(var(--helper-dark), .12);',
    '--widget-subtle: rgba(var(--helper-dark), .25);',
    '--widget-emboss: inset 1px 1px 2px rgba(var(--white), .35);',
    ...['s1', 's2', 's3', 'l1', 'l2', 'l3', 's1-bottom-only'].map((level) => `--elevation-${level}: none;`),
    '--elevation-sidebar: 4px 0 24px rgba(var(--black), .4);',
    '--elevation-user-card: 0 3px 9px rgba(var(--black), .2);',
  ];

  const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  const toHex = (channels) => '#' + channels.map((c) => Math.round(c).toString(16).padStart(2, '0')).join('');
  const triplet = (hex) => rgb(hex).join(', ');

  // `color` with `amount` (0-1) of `into` mixed in.
  function mix(color, into, amount) {
    const to = rgb(into);
    return toHex(rgb(color).map((c, i) => c * (1 - amount) + to[i] * amount));
  }

  // e.g. --accent-blue-20 .. --accent-blue-90, each step mixed further into the background.
  function shades(name, color, background, steps) {
    return steps.map((step) => `--${name}-${step}: ${mix(color, background, step / 100)};`);
  }

  function css({ background: bg, text, accent, accent2, positive, negative, library }) {
    const dark = mix(bg, '#000000', .25);
    const overlay = mix(bg, '#000000', .5);
    const [g1, g2, g3, g4] = [.04, .08, .12, .16].map((amount) => mix(bg, text, amount));
    const alt = mix(bg, text, .2);
    const muted = mix(text, bg, .55);
    const fade = triplet(bg);

    const vars = [
      `--nav-bar: ${dark};`,
      `--default: ${text};`,
      `--light-default: ${overlay};`,
      `--default-20: ${mix(text, muted, .33)};`,
      `--default-40: ${mix(text, muted, .66)};`,
      `--default-60: ${muted};`,
      `--default-80: ${mix(muted, bg, .5)};`,
      `--accent-blue: ${accent};`,
      `--accent-blue-rgb: ${triplet(accent)};`,
      `--blue-black-rgb: ${triplet(mix(accent, bg, .75))};`,
      ...shades('accent-blue', accent, bg, [20, 40, 60, 80, 90]),
      '--accent-blue-60-dark: var(--accent-blue-60);',
      '--accent-blue-80-dark: var(--accent-blue-80);',
      '--accent-blue-dark: var(--accent-blue);',
      `--accent-blurple: ${accent2};`,
      `--accent-blurple-rgb: ${triplet(accent2)};`,
      ...shades('accent-blurple', accent2, bg, [20, 40, 60, 80, 90, 95]),
      '--accent-blurple-60-dark: var(--accent-blurple-60);',
      '--accent-gradient: linear-gradient(132deg, var(--accent-blue) 0%, var(--accent-blurple) 100%);',
      ...[20, 40, 60, 80, 90].map((step) =>
        `--accent-gradient-${step}: linear-gradient(132deg, var(--accent-blue-${step}) 0%, var(--accent-blurple-${step}) 100%);`),
      '--accent-gradient-95: linear-gradient(132deg, var(--accent-blue-90) 0%, var(--accent-blurple-95) 100%);',
      '--accent-gradient-60-dark: linear-gradient(132deg, var(--accent-blue-60-dark) 0%, var(--accent-blurple-60-dark) 100%);',
      `--alt: ${alt};`,
      ...shades('alt', alt, bg, [20, 40, 60, 80, 90]),
      `--grayscale: ${bg};`,
      `--grayscale-dark: ${dark};`,
      `--grayscale-g1: ${g1};`,
      `--grayscale-g2: ${g2};`,
      `--grayscale-g3: ${g3};`,
      `--grayscale-g4: ${g4};`,
      `--positive: ${positive};`,
      ...shades('positive', positive, bg, [20, 40, 60, 80]),
      `--library-rgb: ${triplet(library)};`,
      '--library: rgb(var(--library-rgb));',
      `--negative: ${negative};`,
      ...shades('negative', negative, bg, [20, 40, 60, 80, 90]),
      `--fade: linear-gradient(180deg, rgba(${fade}, 0) 0%, rgba(${fade}, .5) 24.4%, rgba(${fade}, .8) 51.49%, ${bg} 100%);`,
      `--card-subtle: linear-gradient(180deg, ${g1} 0%, ${g2} 58.12%);`,
      `--coloured: ${g1};`,
      `--overlay: ${overlay};`,
      `--vibe-slider-fade-left: linear-gradient(270deg, rgba(${fade}, 0), .04%, ${bg} 84%);`,
      `--vibe-slider-fade-right: linear-gradient(90deg, rgba(${fade}, 0), .04%, ${bg} 84%);`,
      `--save-x-paywall-gradient: linear-gradient(93deg, var(--default-40) 50%, ${mix(text, accent2, .2)} 102%);`,
      `--video-poster-background: ${dark};`,
      ...unchanged,
    ];

    // Same selectors and room-box fix as the theme files.
    return `body,\nbody.dark-theme,\nbody.light-theme {\n${vars.map((v) => `    ${v}`).join('\n')}\n}\n\n`
      + 'ss-room-box {\n    background-color: var(--alt-60) !important;\n}\n';
  }

  return { defaults, fields, css };
})();
