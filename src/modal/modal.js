// The settings dialog: markup in modal.html, styles in modal.css (injected by the manifest).
const SslModal = (() => {
  const modal = document.createElement('div');
  modal.id = 'ssl-modal';

  const loaded = fetch(chrome.runtime.getURL('src/modal/modal.html'))
    .then((res) => res.text())
    .then(build);

  function build(html) {
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    const sectionTpl = tpl.content.querySelector('.ssl-section-template');
    const toggleTpl = tpl.content.querySelector('.ssl-toggle-template');
    sectionTpl.remove();
    toggleTpl.remove();

    const content = tpl.content.querySelector('mat-dialog-content');
    for (const [title, items] of Object.entries(SSL_CONFIG.toggles)) {
      const section = sectionTpl.content.firstElementChild.cloneNode(true);
      section.querySelector('h4').textContent = title;
      for (const t of items) {
        const row = toggleTpl.content.firstElementChild.cloneNode(true);
        row.querySelector('span').textContent = t.label;
        row.querySelector('input').dataset.id = t.id;
        section.append(row);
      }
      content.append(section);
    }

    const themeRow = tpl.content.querySelector('.ssl-theme');
    if (SslToggles.themes.length) {
      const select = themeRow.querySelector('select');
      for (const name of SslToggles.themes) select.append(new Option(name, name));
      select.addEventListener('change', () => SslToggles.setTheme(select.value));
    } else {
      themeRow.remove();
    }

    modal.append(tpl.content);
    modal.querySelector('.close-modal').addEventListener('click', close);
    syncSwitches();
  }

  function syncSwitches() {
    for (const input of modal.querySelectorAll('input[data-id]')) input.checked = SslToggles.get(input.dataset.id);
    const select = modal.querySelector('.ssl-theme select');
    if (select) select.value = SslToggles.getTheme();
  }

  async function open() {
    await loaded;
    document.body.appendChild(modal);
  }

  function close() {
    modal.remove();
  }

  modal.addEventListener('change', (e) => {
    if (e.target.dataset.id) SslToggles.set(e.target.dataset.id, e.target.checked);
  });
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.isConnected) close();
  });
  SslToggles.onChange(syncSwitches);

  return {
    toggle() {
      modal.isConnected ? close() : open();
    },
  };
})();
