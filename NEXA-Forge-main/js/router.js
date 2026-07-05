/* NEXA Forge — SPA Router */

const PAGES = ['my-home', 'dashboard', 'tasks', 'team', 'calendar', 'documents', 'knowledge', 'store', 'notifications', 'activity-log', 'settings', 'command-center'];
const _renderers = {};

function registerPage(name, obj) {
  _renderers[name] = obj;
}

function getPage() {
  const hash = window.location.hash.replace('#', '') || 'dashboard';
  return PAGES.includes(hash) ? hash : 'dashboard';
}

function navigate(page) {
  window.location.hash = page;
  window.scrollTo(0, 0);
}

function renderPage(page) {
  if (window._ccInterval) { clearInterval(window._ccInterval); window._ccInterval = null; }
  PAGES.forEach(p => {
    const el = document.getElementById('page-' + p);
    if (el) el.classList.remove('active');
  });

  const el = document.getElementById('page-' + page);
  if (!el) return;

  if (_renderers[page]) {
    el.innerHTML = _renderers[page].render();
    if (_renderers[page].init) _renderers[page].init();
  }

  el.classList.add('active');

  if (window.updateSidebarActive) window.updateSidebarActive(page);
  if (window.updateHeaderTitle)   window.updateHeaderTitle(page);
}

window.addEventListener('hashchange', () => {
  if (window.nexaState?.isAdmin) {
    navigateAdmin(window.location.hash.replace('#', ''));
    return;
  }
  renderPage(getPage());
});

document.addEventListener('DOMContentLoaded', () => {
  if (!window.location.hash || window.location.hash === '#') {
    window.location.hash = 'dashboard';
  }
});

window.registerPage = registerPage;
window.navigate     = navigate;
window.renderPage   = renderPage;
window.getPage      = getPage;
