(() => {
  const { alwaysCss, toggles, button } = SSL_CONFIG;
  const STORAGE_KEY = 'toggles';

  let state = Object.fromEntries(Object.values(toggles).flat().map((t) => [t.id, !!t.default]));

  // --- CSS injection ---------------------------------------------------------

  const style = document.createElement('style');
  style.id = 'ssl-style';

  function renderCss() {
    const enabled = Object.values(toggles).flat().filter((t) => state[t.id]).map((t) => t.css);
    style.textContent = [alwaysCss, ...enabled].join('\n');
  }

  function mountStyle() {
    // Keep our sheet last in <head> so it wins ties against the site's own styles.
    const parent = document.head || document.documentElement;
    if (style.parentNode !== parent || parent.lastElementChild !== style) parent.appendChild(style);
  }

  renderCss();
  mountStyle();

  chrome.storage.sync.get(STORAGE_KEY).then((res) => {
    state = { ...state, ...res[STORAGE_KEY] };
    renderCss();
    syncSwitches();
  });

  // Keep multiple open tabs in sync.
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== 'sync' || !changes[STORAGE_KEY]) return;
    state = { ...state, ...changes[STORAGE_KEY].newValue };
    renderCss();
    syncSwitches();
  });

  function setToggle(id, value) {
    state[id] = value;
    renderCss();
    chrome.storage.sync.set({ [STORAGE_KEY]: state });
  }

  // --- Button: plain element in the page, styled by the site itself ---------

  const tpl = document.createElement('template');
  tpl.innerHTML = button.html.trim();
  const btn = tpl.content.firstElementChild;
  btn.id = 'ssl-button';
  btn.innerHTML = button.label;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    modal.isConnected ? closeModal() : openModal();
  });

  // --- Modal: centred over the page, in a shadow root so the site's CSS can't touch it ---

  const modal = document.createElement('div');
  modal.id = 'ssl-modal';
  const shadow = modal.attachShadow({ mode: 'open' });

  shadow.innerHTML = `
    <style>
      :host { all: initial; }
      .backdrop {
        position: fixed; inset: 0; z-index: 2147483647;
        display: flex; align-items: center; justify-content: center;
        background: #0007; font: 14px/1.4 system-ui, sans-serif;
      }
      .panel {
        min-width: 260px; max-width: calc(200vw - 32px); max-height: calc(100vh - 32px); overflow: auto;
        padding: 8px 8px; background: var(--blue-black); color: var(--default-40); border-radius: 12px; box-shadow: 0 12px 32px #0004;
      }
      header { display: flex; align-items: center; justify-content: space-between; padding: 4px 8px 8px 4px; }
      h2 { margin: 0;
        font-family: Poppins, sans-serif;
        font-weight: 500;
        color: var(--default); font-size: 20px;
        line-height: 32px; 
      }
      h4 {
        margin-block-start: 1rem;
        margin-block-end: 0.5rem;
        }
      .sections { display: flex; flex-direction: column; gap: 8px; padding-left: 8px; flex-wrap: wrap;}
      .close { border: 0; background: none; font-size: 20px; line-height: 1; color: #888; cursor: pointer; padding: 4px 8px; }
      .close:hover { color: #222; }
      label { display: flex; align-items: center; justify-content: space-between; gap: 16px;
              padding: 8px 16px 8px 8px; cursor: pointer; }
      label:hover { background: #f5f5f5; }
      input { appearance: none; position: relative; flex: none; width: 32px; height: 18px; margin: 0;
              border-radius: 9px; background: #ccc; cursor: pointer; transition: background .15s; }
      input::after { content: ''; position: absolute; top: 2px; left: 2px; width: 14px; height: 14px;
                     border-radius: 50%; background: #fff; transition: transform .15s; }
      input:checked { background: #4f7cff; }
      input:checked::after { transform: translateX(14px); }
    </style>
    <div class="backdrop">
      <div class="panel" role="dialog" aria-modal="true" aria-label="StudyStream Lite">
        <header>
          <h2>StudyStream Lite</h2>
          <button class="close" type="button" aria-label="Close">×</button>
        </header>
        <div class="sections">
          ${Object.entries(toggles).map(([section, items]) => `<div><h4>${section}</h4>` + items.map((t) => `<label>${t.label}<input type="checkbox" data-id="${t.id}"></label>`).join('') + `</div>`).join('')}
        </div>
      </div>
    </div>
  `;

  function syncSwitches() {
    for (const input of shadow.querySelectorAll('input[data-id]')) input.checked = !!state[input.dataset.id];
  }
  syncSwitches();

  shadow.addEventListener('change', (e) => setToggle(e.target.dataset.id, e.target.checked));

  function openModal() {
    document.body.appendChild(modal);
  }
  function closeModal() {
    modal.remove();
  }

  shadow.querySelector('.backdrop').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal();
  });
  shadow.querySelector('.close').addEventListener('click', closeModal);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal.isConnected) closeModal();
  });

  // --- Keep things mounted (the site is an SPA: routes and DOM change without reloads) ---

  function placeButton() {
    if (!button.path.test(location.pathname)) {
      btn.remove();
      return;
    }

    if (!button.anchorSelector) {
      Object.assign(btn.style, { position: 'fixed', right: '16px', bottom: '16px', zIndex: 2147483646 });
      if (btn.parentNode !== document.body) document.body.appendChild(btn);
      return;
    }

    const anchor = document.querySelector(button.anchorSelector);
    if (!anchor) {
      btn.remove();
      return;
    }
    const target = button.position === 'before' || button.position === 'after' ? anchor.parentNode : anchor;
    if (btn.parentNode === target) return;
    if (button.position === 'append') anchor.append(btn);
    else if (button.position === 'prepend') anchor.prepend(btn);
    else if (button.position === 'before') anchor.before(btn);
    else anchor.after(btn);
  }

  let scheduled = false;
  function refresh() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      mountStyle();
      if (document.body) placeButton();
    });
  }

  new MutationObserver(refresh).observe(document.documentElement, { childList: true, subtree: true });
  refresh();
})();
