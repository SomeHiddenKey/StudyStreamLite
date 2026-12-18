// "Save filter" and "Apply saved filter" buttons in the site's own "Filtering and sorting" modal.
// The modal's selects only show their options in a dropdown panel, so saving and applying both
// open each dropdown, read or click its options, and close it again, like a user would.
const SslSavedFilter = (() => {
  const STORAGE_KEY = 'savedRoomFilter';
  const MARKER = 'data-ssl-saved-filter';
  // Keyed by the `name` of the select's ss-focus-room-select(-long) host; the mat-select ids
  // only serve to find the dropdown panel (`#<id>-panel`).
  const MULTI = ['gender', 'userType', 'country', 'areaOfStudy'];
  const SORT = 'sortOption';

  let saved = null;
  let busy = false;

  chrome.storage.sync.get(STORAGE_KEY).then((res) => {
    saved = res[STORAGE_KEY] || null;
    syncButtons();
  });

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync' || !changes[STORAGE_KEY]) return;
    saved = changes[STORAGE_KEY].newValue || null;
    syncButtons();
  });

  // Live counts follow each label, e.g. ' Virgin Islands (U.S.) (1) ': strip only the last one.
  const optionLabel = (option) =>
    (option.querySelector('.option-label') || option).textContent.replace(/\s*\(\d+\)\s*$/, '').trim();

  const isSelected = (option) => option.getAttribute('aria-selected') === 'true';

  function waitFor(test, timeout = 2000) {
    return new Promise((resolve) => {
      const started = Date.now();
      (function poll() {
        const value = test();
        if (value || Date.now() - started > timeout) resolve(value);
        else setTimeout(poll, 30);
      })();
    });
  }

  const findModal = () => document.querySelector('ss-focus-room-filter-modal');

  const findSelect = (modal, name) => modal.querySelector(`[name="${name}"] mat-select`);

  const findPanel = (select) => document.getElementById(`${select.id}-panel`);

  // A closing panel stays in the DOM during its leave animation, so ask the select itself.
  const isOpen = (select) => select.getAttribute('aria-expanded') === 'true';

  const isDisabled = (select) =>
    select.getAttribute('aria-disabled') === 'true' || select.classList.contains('mat-mdc-select-disabled');

  async function openPanel(select) {
    select.querySelector('.mat-mdc-select-trigger').click();
    const panel = await waitFor(() => isOpen(select) && findPanel(select));
    if (!panel) throw new Error(`the ${select.id} dropdown didn't open`);
    return panel;
  }

  // Escape goes to the topmost overlay, which is the dropdown only while it is open: otherwise it
  // would close the dialog underneath. Angular CDK still reads keyCode, which the KeyboardEvent
  // constructor can't set.
  async function closePanel(select) {
    if (!isOpen(select)) return;
    const panel = findPanel(select);
    const event = new KeyboardEvent('keydown', { key: 'Escape', code: 'Escape', bubbles: true, cancelable: true });
    Object.defineProperty(event, 'keyCode', { get: () => 27 });
    (panel || select).dispatchEvent(event);
    if (await waitFor(() => !isOpen(select), 1000)) return;
    // Fallback: the dropdown's own backdrop, which CDK inserts right before its overlay host.
    const backdrop = panel?.closest('.cdk-overlay-pane')?.parentElement?.previousElementSibling;
    if (isOpen(select) && backdrop?.matches('.cdk-overlay-backdrop')) backdrop.click();
    await waitFor(() => !isOpen(select), 1000);
  }

  const options = (panel) => [...panel.querySelectorAll('mat-option[role="option"]')];

  // The switch's label is the element right after its mat-slide-toggle.
  function toggles(modal) {
    return [...modal.querySelectorAll('.toggle-wrapper')].flatMap((wrapper) => {
      const toggle = wrapper.querySelector('mat-slide-toggle');
      const button = toggle?.querySelector('button[role="switch"]');
      const label = toggle?.nextElementSibling?.textContent.trim();
      return button && label ? [{ label, button }] : [];
    });
  }

  async function read(modal) {
    const filter = { selects: {}, sort: null, toggles: {} };
    for (const name of MULTI) {
      const select = findSelect(modal, name);
      if (!select || isDisabled(select)) continue;
      const panel = await openPanel(select);
      filter.selects[name] = options(panel).filter(isSelected).map(optionLabel);
      await closePanel(select);
    }
    const sort = findSelect(modal, SORT);
    if (sort && !isDisabled(sort)) {
      const panel = await openPanel(sort);
      const selected = options(panel).find(isSelected);
      filter.sort = selected ? optionLabel(selected) : null;
      await closePanel(sort);
    }
    for (const { label, button } of toggles(modal)) filter.toggles[label] = button.getAttribute('aria-checked') === 'true';
    return filter;
  }

  // Clicks one option at a time and re-reads the panel after each click: the grid, and with it
  // the options' counts, update on every click. Each option is clicked at most once, so one that
  // ignores clicks can't stall the run. Returns the saved labels that couldn't be selected.
  async function applyMulti(select, wanted) {
    const panel = await openPanel(select);
    const differs = (o) => wanted.includes(optionLabel(o)) !== isSelected(o);
    const clicked = new Set();
    for (;;) {
      const option = options(panel).find((o) => differs(o) && !clicked.has(optionLabel(o)));
      if (!option) break;
      clicked.add(optionLabel(option));
      const was = isSelected(option);
      option.click();
      await waitFor(() => !option.isConnected || isSelected(option) !== was, 1000);
    }
    const selected = new Set(options(panel).filter(isSelected).map(optionLabel));
    await closePanel(select);
    return wanted.filter((label) => !selected.has(label));
  }

  async function applySort(select, wanted) {
    const panel = await openPanel(select);
    const option = options(panel).find((o) => optionLabel(o) === wanted);
    // The single-select dropdown closes itself after a click.
    if (option && !isSelected(option)) option.click();
    await waitFor(() => !isOpen(select), 1000);
    await closePanel(select);
    return option ? [] : [wanted];
  }

  async function apply(modal, filter) {
    const skipped = [];
    for (const name of MULTI) {
      const wanted = filter.selects[name];
      if (!wanted) continue;
      const select = findSelect(modal, name);
      if (select && !isDisabled(select)) skipped.push(...(await applyMulti(select, wanted)));
      else skipped.push(...wanted);
    }
    if (filter.sort) {
      const select = findSelect(modal, SORT);
      if (select && !isDisabled(select)) skipped.push(...(await applySort(select, filter.sort)));
      else skipped.push(filter.sort);
    }
    // Read the toggles again for each one: flipping a toggle can add or remove a conditional one.
    for (const [label, checked] of Object.entries(filter.toggles)) {
      const toggle = toggles(modal).find((t) => t.label === label);
      if (!toggle) {
        if (checked) skipped.push(label);
        continue;
      }
      if ((toggle.button.getAttribute('aria-checked') === 'true') !== checked) toggle.button.click();
    }
    return skipped;
  }

  function notify(modal, text) {
    const notice = modal.querySelector('.ssl-saved-filter-notice');
    if (notice) notice.textContent = text;
  }

  async function run(modal, action) {
    if (!modal || busy) return;
    busy = true;
    syncButtons();
    try {
      if (action === 'save') {
        const filter = await read(modal);
        await chrome.storage.sync.set({ [STORAGE_KEY]: filter });
        saved = filter;
        notify(modal, 'Filter saved.');
      } else {
        const skipped = await apply(modal, saved);
        notify(modal, skipped.length ? `Saved filter applied. Not in this room: ${skipped.join(', ')}.` : 'Saved filter applied.');
      }
    } catch (err) {
      notify(modal, `Couldn't ${action === 'save' ? 'save' : 'apply'} the filter: ${err.message}.`);
    } finally {
      busy = false;
      syncButtons();
    }
  }

  function syncButtons(root = document) {
    for (const btn of root.querySelectorAll(`[${MARKER}] button`)) {
      btn.disabled = busy || (btn.dataset.action === 'apply' && !saved);
    }
  }

  // A copy of the site's Clear button, so Angular's scoped styles apply to it as well. Its icon is
  // dropped and only the "Clear" text is replaced, so the label keeps the site's font styles.
  function makeButton(clear, label, action) {
    const host = clear.cloneNode(true);
    host.setAttribute(MARKER, action);
    const btn = host.querySelector('button');
    for (const icon of btn.querySelectorAll('ss-icon, i, svg')) icon.remove();
    const walker = document.createTreeWalker(btn, NodeFilter.SHOW_TEXT);
    let text;
    while ((text = walker.nextNode()) && !text.nodeValue.trim());
    if (text) text.nodeValue = label;
    else btn.textContent = label;
    btn.type = 'button';
    btn.dataset.action = action;
    btn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      run(btn.closest('ss-focus-room-filter-modal'), action);
    });
    return host;
  }

  function makeSection(clear) {
    const section = document.createElement('div');
    section.className = 'ssl-saved-filter';
    const buttons = document.createElement('div');
    buttons.className = 'ssl-saved-filter-buttons';
    buttons.append(makeButton(clear, 'Save filter', 'save'), makeButton(clear, 'Apply saved filter', 'apply'));
    const notice = document.createElement('div');
    notice.className = 'ssl-saved-filter-notice';
    notice.setAttribute('role', 'status');
    section.append(buttons, notice);
    return section;
  }

  // Called on every DOM change. The modal is created when it opens and destroyed when it closes.
  // The buttons go right under the last toggle; conditional toggles can appear after them later,
  // so they move along.
  function place() {
    const modal = findModal();
    if (!modal) return;
    const wrappers = modal.querySelectorAll('.toggle-wrapper');
    const last = wrappers[wrappers.length - 1];
    if (!last) return;
    let section = modal.querySelector('.ssl-saved-filter');
    if (!section) {
      const clear = [...modal.querySelectorAll('mat-dialog-actions ss-button')].find((b) => b.querySelector('button.secondary'));
      if (!clear) return;
      section = makeSection(clear);
      syncButtons(section);
    }
    if (last.nextElementSibling !== section) last.after(section);
  }

  return { place };
})();
