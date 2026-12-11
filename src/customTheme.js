// The "Custom" theme: a full theme built from a few base colours, the same way the files in
// src/themes/ were generated. Surfaces are steps between Base and Surface; every other shade is
// its colour mixed a step further into Base. The page background is separate and can be a gradient.
const SslCustomTheme = (() => {
  // The site's own dark theme, used until a custom theme is saved.
  const defaults = {
    backgroundFrom: '#232630',
    backgroundTo: '#232630',
    backgroundAngle: 135,
    base: '#232630',
    surface: '#373a4e',
    text: '#fcfcff',
    accent: '#5a84fa',
    accent2: '#826ef9',
    positive: '#50c882',
    negative: '#ed4250',
    library: '#d98c3a',
  };

  // Rows in the editor, in this order, under a heading per group.
  const fields = [
    { group: 'Page background', key: 'backgroundFrom', label: 'From', type: 'colour' },
    { group: 'Page background', key: 'backgroundTo', label: 'To', type: 'colour' },
    { group: 'Page background', key: 'backgroundAngle', label: 'Angle', type: 'angle' },
    { group: 'Theme', key: 'base', label: 'Base', type: 'colour' },
    { group: 'Theme', key: 'surface', label: 'Surface', type: 'colour' },
    { group: 'Theme', key: 'text', label: 'Text', type: 'colour' },
    { group: 'Theme', key: 'accent', label: 'Accent', type: 'colour' },
    { group: 'Theme', key: 'accent2', label: 'Second accent', type: 'colour' },
    { group: 'Theme', key: 'positive', label: 'Positive', type: 'colour' },
    { group: 'Theme', key: 'negative', label: 'Negative', type: 'colour' },
    { group: 'Theme', key: 'library', label: 'Library', type: 'colour' },
  ];

  // Fills in what a saved theme lacks. Themes saved before Base and Surface existed have a single
  // `background` that drove all surfaces: it becomes Base, with the Surface it used to produce.
  function withDefaults(saved) {
    const { background, ...rest } = saved || {};
    const legacy = background && !rest.base
      ? { base: background, surface: mix(background, rest.text || defaults.text, .16) }
      : {};
    return { ...defaults, ...legacy, ...rest };
  }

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

  function css(colours) {
    const { base: bg, surface, text, accent, accent2, positive, negative, library } = colours;
    const { backgroundFrom, backgroundTo, backgroundAngle } = colours;
    const dark = mix(bg, '#000000', .25);
    const overlay = mix(bg, '#000000', .5);
    const [g1, g2, g3, g4] = [.25, .5, .75, 1].map((amount) => mix(bg, surface, amount));
    const alt = mix(surface, text, .05);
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
      '--room-dark: var(--grayscale-g4) !important;',
      '--room-light: var(--grayscale-g4) !important;',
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

    // Same selectors, inline room-colour override and room-box fix as the theme files, plus the page background. Its
    // :not(#ssl-none) matches every .body but counts as an id, so it outranks the site's own
    // !important rules on .body.
    return `body,\nbody.dark-theme,\nbody.light-theme {\n${vars.map((v) => `    ${v}`).join('\n')}\n}\n\n`
      + 'body:not(#ssl-none) {\n'
      + `    background-color: ${backgroundFrom} !important;\n`
      + `    background-image: linear-gradient(${backgroundAngle}deg, ${backgroundFrom}, ${backgroundTo}) !important;\n}\n\n`
      + '[style*="--room-dark"],\n[style*="--room-light"] {\n'
      + '    --room-dark: var(--grayscale-g4) !important;\n    --room-light: var(--grayscale-g4) !important;\n}\n\n'
      + 'ss-room-box {\n    background-color: var(--alt-60) !important;\n}\n';
  }

  return { defaults, fields, withDefaults, css };
})();
