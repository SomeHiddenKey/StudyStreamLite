// The settings dialog: markup in modal.html, styles in modal.css (injected by the manifest).
const SslModal = (() => {
  const modal = document.createElement('div');
  modal.id = 'ssl-modal';
  // The titles of the collapsed sections, in chrome.storage.local: how the dialog looks is a
  // per-device preference, unlike the toggles themselves.
  const COLLAPSED_KEY = 'collapsedSections';
  let settingsPane, editor, changelog;

  const loaded = Promise.all([
    fetch(chrome.runtime.getURL('src/modal/modal.html')).then((res) => res.text()),
    SslChangelog.versions(),
    chrome.storage.local.get(COLLAPSED_KEY),
  ]).then(([html, versions, stored]) => build(html, versions, stored[COLLAPSED_KEY] || []));

  function build(html, versions, collapsed) {
    const tpl = document.createElement('template');
    tpl.innerHTML = html;
    const sectionTpl = tpl.content.querySelector('.ssl-section-template');
    const toggleTpl = tpl.content.querySelector('.ssl-toggle-template');
    const actionsTpl = tpl.content.querySelector('.ssl-actions-template');
    const fieldTpls = {
      colour: tpl.content.querySelector('.ssl-colour-template'),
      angle: tpl.content.querySelector('.ssl-angle-template'),
      group: tpl.content.querySelector('.ssl-group-template'),
    };
    const changelogTpls = {
      version: tpl.content.querySelector('.ssl-version-template'),
      text: tpl.content.querySelector('.ssl-version-text-template'),
      changes: tpl.content.querySelector('.ssl-changes-template'),
    };
    sectionTpl.remove();
    toggleTpl.remove();
    actionsTpl.remove();
    for (const fieldTpl of Object.values(fieldTpls)) fieldTpl.remove();
    for (const changelogTpl of Object.values(changelogTpls)) changelogTpl.remove();

    const content = tpl.content.querySelector('mat-dialog-content');
    for (const [title, items] of Object.entries(SSL_CONFIG.toggles)) {
      const section = sectionTpl.content.firstElementChild.cloneNode(true);
      section.open = !collapsed.includes(title);
      section.querySelector('h4').textContent = title;
      section.addEventListener('toggle', () => saveCollapsed(title, !section.open));
      for (const t of items) {
        const row = toggleTpl.content.firstElementChild.cloneNode(true);
        row.querySelector('span').textContent = t.label;
        row.querySelector('input').dataset.id = t.id;
        section.append(row);
      }
      content.append(section);
    }
    content.append(actionsTpl.content.firstElementChild.cloneNode(true));

    buildPicker(tpl.content.querySelector('.ssl-theme'));
    settingsPane = tpl.content.querySelector('.ssl-pane');
    editor = tpl.content.querySelector('.ssl-editor');
    buildEditor(fieldTpls);
    changelog = tpl.content.querySelector('.ssl-changelog');
    buildChangelog(changelogTpls, versions);
    tpl.content.querySelector('.ssl-whats-new').addEventListener('click', openChangelog);
    tpl.content.querySelector('.ssl-select-all').addEventListener('click', () => setAll(true));
    tpl.content.querySelector('.ssl-unselect-all').addEventListener('click', () => setAll(false));

    modal.append(tpl.content);
    settingsPane.querySelector('.close-modal').addEventListener('click', close);
    syncSwitches();
  }

  // Changes only this section's entry, so a tab opened earlier doesn't undo another tab's choices.
  async function saveCollapsed(title, isCollapsed) {
    const collapsed = (await chrome.storage.local.get(COLLAPSED_KEY))[COLLAPSED_KEY] || [];
    if (collapsed.includes(title) === isCollapsed) return;
    const next = isCollapsed ? [...collapsed, title] : collapsed.filter((t) => t !== title);
    chrome.storage.local.set({ [COLLAPSED_KEY]: next });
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

    for (const name of ['', ...SslToggles.themes, SslToggles.CUSTOM]) {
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
      // Chrome sends no storage change when the saved theme didn't change, so refresh here.
      syncPicker();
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
    row.querySelector('.ssl-edit-custom').addEventListener('click', openEditor);
  }

  // Colour changes preview live; Save stores them, Cancel, Escape or a click outside the editor
  // goes back to the colours from before it opened, Reset to the site's own colours.
  let coloursBefore = null;

  // A field's value from its input, or null while it isn't a valid one yet.
  function parseField(input) {
    if (input.dataset.type === 'angle') {
      const degrees = Math.round(Number(input.value));
      return input.value !== '' && degrees >= 0 && degrees <= 360 ? degrees : null;
    }
    const colour = '#' + input.value.trim().replace(/^#/, '').toLowerCase();
    return /^#[0-9a-f]{6}$/.test(colour) ? colour : null;
  }

  function buildEditor(fieldTpls) {
    const content = editor.querySelector('.ssl-colours');
    let group;
    for (const { group: title, key, label, type } of SslCustomTheme.fields) {
      if (title !== group) {
        group = title;
        const heading = fieldTpls.group.content.firstElementChild.cloneNode(true);
        heading.textContent = title;
        content.append(heading);
      }
      const row = fieldTpls[type].content.firstElementChild.cloneNode(true);
      row.querySelector('span').textContent = label;
      for (const input of row.querySelectorAll('input')) Object.assign(input.dataset, { field: key, type });
      content.append(row);
    }

    editor.addEventListener('input', (e) => {
      const key = e.target.dataset.field;
      if (!key) return;
      const value = parseField(e.target);
      // Wait until a field holds a full value, e.g. a complete hex colour.
      if (value === null) return;
      SslToggles.previewCustom({ ...SslToggles.getCustom(), [key]: value });
      syncEditor(e.target);
    });
    // Leaving a field with a partial value puts the current one back.
    editor.addEventListener('change', () => syncEditor());
    editor.addEventListener('click', (e) => {
      if (e.target === editor) closeEditor(false);
    });
    editor.querySelector('.ssl-editor-reset').addEventListener('click', () => {
      SslToggles.previewCustom({ ...SslCustomTheme.defaults });
      syncEditor();
    });
    editor.querySelector('.ssl-editor-cancel').addEventListener('click', () => closeEditor(false));
    editor.querySelector('.ssl-editor-save').addEventListener('click', () => closeEditor(true));
  }

  // `except` is the input being typed in, so its text isn't rewritten under the cursor.
  function syncEditor(except) {
    const colours = SslToggles.getCustom();
    for (const input of editor.querySelectorAll('input[data-field]')) {
      if (input !== except) input.value = colours[input.dataset.field];
    }
  }

  function openEditor() {
    closePicker();
    // The saved value, null when no custom theme is set up yet, so Cancel keeps it that way.
    coloursBefore = SslToggles.getSavedCustom();
    syncEditor();
    // Keep the settings behind out of reach: saving there would also store the previewed colours.
    settingsPane.inert = true;
    editor.hidden = false;
    editor.querySelector('input').focus();
  }

  function hideEditor() {
    editor.hidden = true;
    settingsPane.inert = false;
    // The pencil is hidden when another tab switched away from Custom.
    const pencil = modal.querySelector('.ssl-edit-custom');
    (pencil.hidden ? modal.querySelector('.ssl-picker-button') : pencil).focus();
  }

  function closeEditor(save) {
    if (editor.hidden) return;
    hideEditor();
    if (save) SslToggles.setCustom(SslToggles.getCustom());
    else SslToggles.previewCustom(coloursBefore);
  }

  // One block per version: its optional `text`, then its lists. A list's key is its title
  // ('fixes' -> 'Fixes'); empty lists are left out.
  function buildChangelog(templates, versions) {
    const content = changelog.querySelector('.ssl-versions');
    for (const [version, { text, ...lists }] of versions) {
      const block = templates.version.content.firstElementChild.cloneNode(true);
      block.querySelector('h3').textContent = version;
      if (text) {
        const paragraph = templates.text.content.firstElementChild.cloneNode(true);
        paragraph.textContent = text;
        block.append(paragraph);
      }
      for (const [title, entries] of Object.entries(lists)) {
        if (!entries?.length) continue;
        const changes = templates.changes.content.firstElementChild.cloneNode(true);
        changes.querySelector('h4').textContent = title[0].toUpperCase() + title.slice(1);
        for (const entry of entries) {
          const item = document.createElement('li');
          item.textContent = entry;
          changes.querySelector('ul').append(item);
        }
        block.append(changes);
      }
      content.append(block);
    }

    changelog.addEventListener('click', (e) => {
      if (e.target === changelog) closeChangelog();
    });
    changelog.querySelector('.ssl-changelog-close').addEventListener('click', closeChangelog);
  }

  // Opening the changelog, from "What's new" or on its own while unread, marks it as seen.
  function openChangelog() {
    closePicker();
    settingsPane.inert = true;
    changelog.hidden = false;
    changelog.querySelector('.ssl-versions').scrollTop = 0;
    changelog.querySelector('.ssl-changelog-close').focus();
    SslChangelog.markSeen();
  }

  function closeChangelog() {
    if (changelog.hidden) return;
    changelog.hidden = true;
    settingsPane.inert = false;
    modal.querySelector('.ssl-whats-new').focus();
  }

  function syncPicker() {
    const button = modal.querySelector('.ssl-picker-button');
    if (!button) return;
    const theme = SslToggles.getTheme();
    button.textContent = themeLabel(theme);
    modal.querySelector('.ssl-edit-custom').hidden = theme !== SslToggles.CUSTOM;
    for (const option of modal.querySelectorAll('.ssl-picker-list li')) {
      option.setAttribute('aria-selected', option.dataset.theme === theme);
    }
  }

  function setAll(value) {
    SslToggles.setAll(value);
    syncSwitches();
  }

  function syncSwitches() {
    for (const input of modal.querySelectorAll('input[data-id]')) input.checked = SslToggles.get(input.dataset.id);
    syncCounts();
    syncPicker();
  }

  function syncCounts() {
    for (const section of modal.querySelectorAll('.ssl-section')) {
      const inputs = [...section.querySelectorAll('input[data-id]')];
      section.querySelector('.ssl-count').textContent = `${inputs.filter((i) => i.checked).length}/${inputs.length}`;
    }
  }

  async function open() {
    await loaded;
    document.body.appendChild(modal);
    if (SslChangelog.isUnread()) openChangelog();
  }

  function close() {
    closePicker();
    closeEditor(false);
    closeChangelog();
    modal.remove();
  }

  modal.addEventListener('change', (e) => {
    if (!e.target.dataset.id) return;
    SslToggles.set(e.target.dataset.id, e.target.checked);
    syncCounts();
  });
  modal.addEventListener('click', (e) => {
    if (e.target === modal) close();
  });
  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !modal.isConnected) return;
    // Escape closes the editor or the changelog first, then the settings.
    if (!changelog.hidden) closeChangelog();
    else if (!editor.hidden) closeEditor(false);
    else close();
  });
  SslToggles.onChange(syncSwitches);
  // Listeners only hear other tabs' saves (and the first load), not this tab's own. When another
  // tab saves while the editor is open, its settings apply, so drop the edit.
  SslToggles.onChange(() => {
    if (editor && !editor.hidden) hideEditor();
  });

  return {
    toggle() {
      modal.isConnected ? close() : open();
    },
  };
})();
