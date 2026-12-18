// Entry point. The site is an SPA (routes and DOM change without reloads), so re-mount our
// style sheet, button and saved-filter buttons whenever the DOM changes, at most once per frame.
(() => {
  let scheduled = false;

  function refresh() {
    if (scheduled) return;
    scheduled = true;
    requestAnimationFrame(() => {
      scheduled = false;
      SslToggles.mountStyle();
      if (document.body) SslButton.place();
      SslSavedFilter.place();
    });
  }

  SslToggles.mountStyle();
  new MutationObserver(refresh).observe(document.documentElement, { childList: true, subtree: true });
  refresh();
})();
