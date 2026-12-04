/** After React mounts, scroll to #hash targets (e.g. from games.html links). */
function scrollToId(id) {
  if (!id) return false;
  const el = document.getElementById(id);
  if (!el) return false;
  el.scrollIntoView({ behavior: "smooth", block: "start" });
  return true;
}

let watchOb = null;
let watchTimer = 0;

function stopWatching() {
  if (watchTimer) {
    clearTimeout(watchTimer);
    watchTimer = 0;
  }
  if (watchOb) {
    watchOb.disconnect();
    watchOb = null;
  }
}

function run() {
  const id = decodeURIComponent((location.hash || "").slice(1));
  stopWatching();
  if (!id) return;
  if (scrollToId(id)) return;
  watchOb = new MutationObserver(() => {
    if (scrollToId(id)) stopWatching();
  });
  watchOb.observe(document.body, { childList: true, subtree: true });
  watchTimer = window.setTimeout(stopWatching, 15000);
}

window.addEventListener("DOMContentLoaded", run);
window.addEventListener("load", run);
window.addEventListener("hashchange", run);
