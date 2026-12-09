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
    if (SslToggles.themes.length) buildPicker(themeRow);
    else themeRow.remove();

    modal.append(tpl.content);
    modal.querySelector('.close-modal').addEventListener('click', close);
    syncSwitches();
  }

  // 'catppuccin-mocha' -> 'Catppuccin Mocha'; '' is the site's own look.
  function themeLabel(name) {
    if (!name) return 'Default';
    return name.split('-').map((word) => word[0].toUpperCase() + word.slice(1)).join(' ');
  }

  // Saves the theme of a picker list left open when the dialog closes.
  let closePicker = () => {};

  // Arrow keys preview a theme; Enter, a click or leaving the list saves it,
  // Escape goes back to the theme from before the list opened.
  function buildPicker(row) {
    const button = row.querySelector('.ssl-picker-button');
    const list = row.querySelector('.ssl-picker-list');
    let before = '';

    for (const name of ['', ...SslToggles.themes]) {
      const option = document.createElement('li');
      option.role = 'option';
      option.dataset.theme = name;
      option.textContent = themeLabel(name);
      list.append(option);
    }
    const options = [...list.children];

    function openList() {
      before = SslToggles.getTheme();
      list.hidden = false;
      button.setAttribute('aria-expanded', 'true');
      list.focus();
      highlighted()?.scrollIntoView({ block: 'nearest' });
    }

    function closeList(save) {
      if (list.hidden) return;
      list.hidden = true;
      button.setAttribute('aria-expanded', 'false');
      SslToggles.setTheme(save ? SslToggles.getTheme() : before);
      button.focus();
    }

    function highlighted() {
      return options.find((o) => o.dataset.theme === SslToggles.getTheme());
    }

    function preview(option) {
      if (!option) return;
      SslToggles.previewTheme(option.dataset.theme);
      syncPicker();
      option.scrollIntoView({ block: 'nearest' });
    }

    button.addEventListener('click', () => (list.hidden ? openList() : closeList(true)));
    button.addEventListener('keydown', (e) => {
      if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
      e.preventDefault();
      openList();
    });

    list.addEventListener('keydown', (e) => {
      const index = options.indexOf(highlighted());
      const moves = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: options.length - 1 };
      if (e.key in moves) {
        e.preventDefault();
        preview(options[Math.max(0, Math.min(options.length - 1, moves[e.key]))]);
      } else if (e.key === 'Enter' || e.key === ' ' || e.key === 'Tab') {
        e.preventDefault();
        closeList(true);
      } else if (e.key === 'Escape') {
        // Close only the list, not the whole dialog.
        e.stopPropagation();
        closeList(false);
      }
    });
    list.addEventListener('click', (e) => {
      const option = e.target.closest('li');
      if (!option) return;
      SslToggles.previewTheme(option.dataset.theme);
      closeList(true);
    });
    list.addEventListener('focusout', (e) => {
      if (!row.contains(e.relatedTarget)) closeList(true);
    });
    closePicker = () => closeList(true);
  }

  function syncPicker() {
    const button = modal.querySelector('.ssl-picker-button');
    if (!button) return;
    const theme = SslToggles.getTheme();
    button.textContent = themeLabel(theme);
    for (const option of modal.querySelectorAll('.ssl-picker-list li')) {
      option.setAttribute('aria-selected', option.dataset.theme === theme);
    }
  }

  function syncSwitches() {
    for (const input of modal.querySelectorAll('input[data-id]')) input.checked = SslToggles.get(input.dataset.id);
    syncPicker();
  }

  async function open() {
    await loaded;
    document.body.appendChild(modal);
  }

  function close() {
    closePicker();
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
