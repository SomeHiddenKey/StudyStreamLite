// The changelog (changelog.json) and the version whose changelog was last opened, in chrome.storage.sync.
const SslChangelog = (() => {
  const STORAGE_KEY = 'changelogSeen';
  const current = chrome.runtime.getManifest().version;
  const listeners = [];

  // undefined until storage answers, so the badge doesn't flash in on load; null when no
  // changelog was ever opened.
  let seen;

  const parts = (version) => version.split('.').map(Number);

  // Full comparison, patches included, to sort the versions newest first.
  function compare(a, b) {
    const [pa, pb] = [parts(a), parts(b)];
    for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
      const diff = (pa[i] || 0) - (pb[i] || 0);
      if (diff) return diff;
    }
    return 0;
  }

  // Only major and minor count: 1.3.0 -> 1.3.5 brings nothing new to read, 1.3.x -> 1.4.0 does.
  function isNewer(version, than) {
    const [major, minor] = parts(version);
    const [seenMajor, seenMinor] = parts(than);
    return major !== seenMajor ? major > seenMajor : minor > seenMinor;
  }

  // The file ships with the extension (web_accessible_resources), so fetching it is local.
  // Resolves to [[version, { <section>: [entries] }], ...], newest first.
  const versions = fetch(chrome.runtime.getURL('src/changelog.json'))
    .then((res) => res.json())
    .then((log) => Object.entries(log).sort(([a], [b]) => compare(b, a)));

  function apply(value) {
    seen = value || null;
    for (const listener of listeners) listener();
  }

  chrome.storage.sync.get(STORAGE_KEY).then((res) => apply(res[STORAGE_KEY]));

  // Opening the changelog in one tab clears the badge in the others.
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'sync' && changes[STORAGE_KEY]) apply(changes[STORAGE_KEY].newValue);
  });

  return {
    versions: () => versions,

    // A fresh install, with nothing seen yet, counts as unread.
    isUnread: () => seen !== undefined && (seen === null || isNewer(current, seen)),

    // Never lowers it, e.g. when a tab still runs the previous version after an update.
    markSeen() {
      if (seen && compare(seen, current) >= 0) return;
      apply(current);
      chrome.storage.sync.set({ [STORAGE_KEY]: current });
    },

    onChange(listener) {
      listeners.push(listener);
    },
  };
})();
