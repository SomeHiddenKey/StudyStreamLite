// Toggle and theme state: defaults from the config, persisted in chrome.storage.sync, applied as one <style>.
const SslToggles = (() => {
  const STORAGE_KEY = 'toggles';
  const all = Object.values(SSL_CONFIG.toggles).flat();
  const themes = SSL_CONFIG.themes || [];
  const listeners = [];

  // `theme` is the selected theme's name, '' for the site's default look.
  let state = { ...Object.fromEntries(all.map((t) => [t.id, !!t.default])), theme: '' };
  let themeCss = '';

  const style = document.createElement('style');
  style.id = 'ssl-style';

  function render() {
    const enabled = all.filter((t) => state[t.id]).map((t) => t.css);
    style.textContent = [SSL_CONFIG.alwaysCss, themeCss, ...enabled].join('\n');
  }

  // Theme files ship with the extension (web_accessible_resources), so fetching them is local.
  async function loadTheme() {
    const name = state.theme;
    const css = themes.includes(name)
      ? await fetch(chrome.runtime.getURL(`src/themes/${name}.css`)).then((res) => res.text())
      : '';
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

  chrome.storage.sync.get(STORAGE_KEY).then((res) => apply(res[STORAGE_KEY]));

  // Keep multiple open tabs in sync.
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes[STORAGE_KEY]) apply(changes[STORAGE_KEY].newValue);
  });

  return {
    themes,

    get: (id) => !!state[id],

    set(id, value) {
      state[id] = value;
      render();
      chrome.storage.sync.set({ [STORAGE_KEY]: state });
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
      chrome.storage.sync.set({ [STORAGE_KEY]: state });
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
