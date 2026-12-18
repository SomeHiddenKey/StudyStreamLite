// The settings button: a plain element in the page, styled by the site itself.
const SslButton = (() => {
  const { button } = SSL_CONFIG;

  const tpl = document.createElement('template');
  tpl.innerHTML = button.html.trim();
  const btn = tpl.content.firstElementChild;
  btn.id = 'ssl-button';
  btn.innerHTML = button.label;
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    SslModal.toggle();
  });

  // A plain dot, without a count, while there's a changelog the user hasn't opened yet.
  const badge = document.createElement('span');
  badge.className = 'ssl-badge';
  btn.append(badge);
  const syncBadge = () => (badge.hidden = !SslChangelog.isUnread());
  syncBadge();
  SslChangelog.onChange(syncBadge);

  // Called on every DOM change: the site can re-render the anchor at any time.
  function place() {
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

  return { place };
})();
