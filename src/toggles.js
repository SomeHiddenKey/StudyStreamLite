// Toggle and theme state: defaults from the config, persisted in chrome.storage.sync, applied as one <style>.
const SslToggles = (() => {
  const STORAGE_KEY = 'toggles';
  const all = Object.values(SSL_CONFIG.toggles).flat();
  const themes = SSL_CONFIG.themes || [];
  const CUSTOM = 'custom';
  const listeners = [];

  // `theme` is the selected theme's name, '' for the site's default look, 'custom' for the
  // theme built from the base colours in `custom` (null until a custom theme is saved).
  let state = { ...Object.fromEntries(all.map((t) => [t.id, !!t.default])), theme: '', custom: null };
  let themeCss = '';

  const style = document.createElement('style');
  style.id = 'ssl-style';

  function render() {
    const enabled = all.filter((t) => state[t.id]).map((t) => t.css);
    style.textContent = [SSL_CONFIG.alwaysCss, themeCss, ...enabled].join('\n');
  }

  // chrome.storage hands objects back with their keys sorted, so compare with sorted keys.
  const canonical = (value) => JSON.stringify(value, (key, v) =>
    v && typeof v === 'object' && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort()) : v);

  // This tab's saves whose storage echo hasn't arrived yet, so the echo isn't mistaken for another
  // tab's change. `stored` is the last value known to be in storage: Chrome sends no echo when a save
  // doesn't change it.
  const pendingEchoes = [];
  let stored = canonical(undefined);

  function save() {
    const value = canonical(state);
    if (value !== stored) pendingEchoes.push(value);
    stored = value;
    chrome.storage.sync.set({ [STORAGE_KEY]: state });
  }

  const customColours = () => SslCustomTheme.withDefaults(state.custom);

  // Theme files ship with the extension (web_accessible_resources), so fetching them is local.
  async function loadTheme() {
    const name = state.theme;
    let css = '';
    if (name === CUSTOM) css = SslCustomTheme.css(customColours());
    else if (themes.includes(name)) css = await fetch(chrome.runtime.getURL(`src/themes/${name}.css`)).then((res) => res.text());
    // Another theme may have been picked while this one was loading.
    if (state.theme !== name) return;
    themeCss = css;
    render();
  }

  function apply(saved) {
    state = { ...state, ...saved };
    render();
    loadTheme();
    for (const listener of listeners) listener();
  }

  render();

  chrome.storage.sync.get(STORAGE_KEY).then((res) => {
    stored = canonical(res[STORAGE_KEY]);
    apply(res[STORAGE_KEY]);
  });

  // Keep multiple open tabs in sync.
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync' || !changes[STORAGE_KEY]) return;
    const value = canonical(changes[STORAGE_KEY].newValue);
    const own = pendingEchoes.indexOf(value);
    if (own !== -1) {
      pendingEchoes.splice(own, 1);
      return;
    }
    stored = value;
    apply(changes[STORAGE_KEY].newValue);
  });

  return {
    themes,
    CUSTOM,

    get: (id) => !!state[id],

    set(id, value) {
      state[id] = value;
      render();
      save();
    },

    // One save for all switches, rather than a chrome.storage.sync write per switch.
    setAll(value) {
      for (const t of all) state[t.id] = value;
      render();
      save();
    },

    getTheme: () => state.theme,

    // Applies a theme without saving it, so scrolling through the picker doesn't hit
    // chrome.storage.sync's write quota on every key press.
    previewTheme(name) {
      state.theme = name;
      loadTheme();
    },

    setTheme(name) {
      state.theme = name;
      loadTheme();
      save();
    },

    getCustom: customColours,

    getSavedCustom: () => state.custom,

    // Like previewTheme: applies the custom theme's colours without saving them, for the
    // editor's live preview.
    previewCustom(colours) {
      state.custom = colours;
      loadTheme();
    },

    setCustom(colours) {
      state.custom = colours;
      loadTheme();
      save();
    },

    onChange(listener) {
      listeners.push(listener);
    },

    // Keep our sheet last in <head> so it wins ties against the site's own styles.
    mountStyle() {
      const parent = document.head || document.documentElement;
      if (style.parentNode !== parent || parent.lastElementChild !== style) parent.appendChild(style);
    },
  };
})();
