// Toggle state: defaults from the config, persisted in chrome.storage.sync, applied as one <style>.
const SslToggles = (() => {
  const STORAGE_KEY = 'toggles';
  const all = Object.values(SSL_CONFIG.toggles).flat();
  const listeners = [];

  let state = Object.fromEntries(all.map((t) => [t.id, !!t.default]));

  const style = document.createElement('style');
  style.id = 'ssl-style';

  function render() {
    const enabled = all.filter((t) => state[t.id]).map((t) => t.css);
    style.textContent = [SSL_CONFIG.alwaysCss, ...enabled].join('\n');
  }

  function apply(saved) {
    state = { ...state, ...saved };
    render();
    for (const listener of listeners) listener();
  }

  render();

  chrome.storage.sync.get(STORAGE_KEY).then((res) => apply(res[STORAGE_KEY]));

  // Keep multiple open tabs in sync.
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes[STORAGE_KEY]) apply(changes[STORAGE_KEY].newValue);
  });

  return {
    get: (id) => !!state[id],

    set(id, value) {
      state[id] = value;
      render();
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
